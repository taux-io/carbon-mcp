import { beforeEach, describe, expect, it } from "vitest";

import { FACTORS } from "../src/data/reviewed";
import { CFP_UNIT_REVIEW } from "../src/data/cfp-unit-review";
import { getFactor, latestJobs, listSources, listVersions, searchFactors, upsertFactors } from "../src/store";
import { calculateOne, updateStatus } from "../src/service";
import { cfpToFactor, crossCheckElectricity, importReviewed, parseElectricityCsv, syncCarbonFootprint } from "../src/sync";
import { createTestDb } from "./d1";

const NOW = () => new Date("2026-11-13T00:00:00Z");

let db: D1Database;
beforeEach(async () => {
  db = createTestDb();
  await importReviewed(db, NOW);
});

const respond = (body: string, status = 200) => (async () => new Response(body, { status })) as unknown as typeof fetch;
const source = async (id: string) => (await listSources(db)).find((s) => s.id === id)!;
const cfpCount = async () => (await searchFactors(db, { category: "product_footprint", limit: 50, offset: 0 })).total;

/** 以已審核的數值組出能源署 CSV；overrides 用來模擬官方更新。 */
function electricityCsv(overrides: Record<number, string> = {}): string {
  const rows = new Map<number, string>();
  for (const f of FACTORS) {
    if (f.category === "electricity" && (f.variant === "single" || f.variant === "utility_average")) rows.set(f.reference_year!, f.value!);
  }
  for (const [y, v] of Object.entries(overrides)) rows.set(Number(y), v);
  return "﻿西元年,能源密集度,電力排碳係數(公斤CO2e/度)\r\n" + [...rows].map(([y, v]) => `${y},1.23,${v}`).join("\r\n");
}

describe("reviewed import", () => {
  it("loads every reviewed factor and records a job per source", async () => {
    expect((await getFactor(db, "tw-electricity-2025-industry-inventory"))!.value).toBe("0.466");
    const jobs = await latestJobs(db);
    expect(jobs.filter((j) => j.kind === "reviewed_import").map((j) => j.status)).toEqual(["success", "success", "success", "success"]);
    expect((await source("moea-electricity")).last_success_at).toBe(NOW().toISOString());
  });

  it("records no import job for a source that has parameters but no factors", async () => {
    expect(Object.keys(await importReviewed(db, NOW))).not.toContain("moenv-carbon-fee");
    expect((await source("moenv-carbon-fee")).factor_count).toBe(0);
  });

  it("changes nothing when run again", async () => {
    const again = await importReviewed(db, () => new Date("2027-01-01T00:00:00Z"));
    expect(Object.values(again).map((o) => o.records_changed)).toEqual([0, 0, 0, 0]);
  });
});

describe("electricity cross-check", () => {
  it("passes when the official CSV agrees, including trailing-zero differences", async () => {
    const r = await crossCheckElectricity(db, respond(electricityCsv({ 2016: "0.53" })), NOW);
    expect(r.status).toBe("success");
    expect((await source("moea-electricity")).health).toBe("ok");
  });

  it("flags a new year for review without writing a factor", async () => {
    const r = await crossCheckElectricity(db, respond(electricityCsv({ 2026: "0.45" })), NOW);
    expect(r.status).toBe("review_needed");
    expect(r.error).toContain("2026");
    expect((await source("moea-electricity")).health).toBe("review_needed");
    expect(await getFactor(db, "tw-electricity-2026")).toBeNull();
  });

  it("flags a changed value and leaves the stored factor alone", async () => {
    const r = await crossCheckElectricity(db, respond(electricityCsv({ 2024: "0.480" })), NOW);
    expect(r.status).toBe("review_needed");
    expect((await getFactor(db, "tw-electricity-2024"))!.value).toBe("0.474");
  });

  it("keeps the source healthy when the cross-check cannot reach the CSV, and warns instead", async () => {
    // 係數來自審核後匯入，交叉檢查只是輔助；抓不到 CSV 不代表係數過期。
    const r = await crossCheckElectricity(db, respond("Forbidden", 403), NOW);
    expect(r.status).toBe("failed");
    const s = await source("moea-electricity");
    expect([s.health, s.health_note, s.factor_count]).toEqual(["ok", null, 23]);
    const status = (await updateStatus(db)).sources.find((x) => x.id === "moea-electricity")!;
    expect(status.warnings).toEqual([{ code: "cross_check_unavailable", message: expect.stringContaining("HTTP 403"), at: NOW().toISOString() }]);
  });

  it("drops the warning once the cross-check succeeds again", async () => {
    await crossCheckElectricity(db, respond("Forbidden", 403), NOW);
    await crossCheckElectricity(db, respond(electricityCsv()), () => new Date("2026-11-14T00:00:00Z"));
    const status = (await updateStatus(db)).sources.find((x) => x.id === "moea-electricity")!;
    expect(status.warnings).toEqual([]);
  });

  it("names who answered a non-2xx response: Cloudflare headers and the start of the body", async () => {
    const body = "<!DOCTYPE html>\n<title>Attention Required! | Cloudflare</title>\n" + "x".repeat(300);
    const blocked = (async () =>
      new Response(body, { status: 403, headers: { server: "cloudflare", "cf-ray": "a637419aebd81414-TPE", "cf-mitigated": "challenge" } })) as unknown as typeof fetch;
    const r = await crossCheckElectricity(db, blocked, NOW);
    expect(r.error).toContain("HTTP 403");
    expect(r.error).toContain("server=cloudflare");
    expect(r.error).toContain("cf-ray=a637419aebd81414-TPE");
    expect(r.error).toContain("cf-mitigated=challenge");
    const snippet = body.replace(/\s+/g, " ").slice(0, 200);
    expect(r.error).toContain(snippet);
    expect(r.error).not.toContain(body.replace(/\s+/g, " ").slice(0, 201));
  });

  // 仿 Cloudflare 1xxx 錯誤頁的兩種寫法；錯誤代碼都落在前 200 字之後，與 2026-12-02 正式環境看到的情況相同。
  const cfPage = (title: string, codeHtml: string) =>
    `<!DOCTYPE html>\n<!--[if lt IE 7]> <html class="no-js ie6 oldie" lang="en-US"> <![endif]-->\n<head>\n<title>${title}</title>\n` +
    `<meta charset="UTF-8" />${"<!-- padding -->".repeat(20)}\n</head><body><div id="cf-wrapper"><h1>${codeHtml}</h1><p>Ray ID: a6376d9f894db67f</p></div></body></html>`;
  const blockedWith = (page: string) => (async () => new Response(page, { status: 403, headers: { server: "cloudflare" } })) as unknown as typeof fetch;

  it("pulls the title and the error code out of a Cloudflare error page split across spans", async () => {
    const page = cfPage("Access denied | www.moeaea.gov.tw used Cloudflare to restrict access", '<span class="inline-block">Error</span>\n<span class="code-label">1020</span>');
    expect(page.indexOf("1020")).toBeGreaterThan(200);
    const r = await crossCheckElectricity(db, blockedWith(page), NOW);
    expect(r.error).toContain("標題：Access denied | www.moeaea.gov.tw used Cloudflare to restrict access");
    expect(r.error).toContain("錯誤代碼：Error 1020");
  });

  it("reads the 'Error code: 1009' wording and decodes entities in the title", async () => {
    const r = await crossCheckElectricity(db, blockedWith(cfPage("Country blocked &#124; Cloudflare", "Error code: 1009")), NOW);
    expect(r.error).toContain("標題：Country blocked | Cloudflare");
    expect(r.error).toContain("錯誤代碼：Error code: 1009");
  });

  it("keeps the description when the page carries an out-of-range character reference", async () => {
    const r = await crossCheckElectricity(db, blockedWith(cfPage("Bad &#99999999; ref", "Error code: 1020")), NOW);
    expect(r.error).toContain("標題：Bad &#99999999; ref");
    expect(r.error).toContain("錯誤代碼：Error code: 1020");
  });

  it("says the title and error code were not found when the page has neither", async () => {
    const r = await crossCheckElectricity(db, respond("Forbidden", 403), NOW);
    expect(r.error).toContain("標題：（無）");
    expect(r.error).toContain("錯誤代碼：（無）");
    expect(r.error).toContain("內容：Forbidden");
  });

  it("says which headers were absent rather than leaving them out", async () => {
    const r = await crossCheckElectricity(db, respond("", 503), NOW);
    expect(r.error).toContain("HTTP 503");
    expect(r.error).toContain("server=（無）");
    expect(r.error).toContain("cf-mitigated=（無）");
    expect(r.error).toContain("內容：（空白）");
  });

  it("fails on a changed column layout instead of reading the wrong column", () => {
    expect(() => parseElectricityCsv("年,係數\n2024,0.474")).toThrow();
    expect(() => parseElectricityCsv("<html>error</html>")).toThrow();
  });
});

const record = (name: string, coe: string, unit = "公斤") => ({ name, coe, unit, departmentname: "某公司", announcementyear: "2023", scpoe3_iso: "類別4", scpoe3_ghg: "類別1" });

describe("carbon footprint sync", () => {
  it("is skipped without an API key", async () => {
    const r = await syncCarbonFootprint(db, undefined, respond("[]"), NOW);
    expect(r.status).toBe("skipped");
    expect((await source("moenv-cfp")).status).toBe("pending_key");
  });

  it("treats the 200-status missing-key message as a failure", async () => {
    const r = await syncCarbonFootprint(db, "k", respond("api_key 不存在。"), NOW);
    expect(r.status).toBe("failed");
    expect(await cfpCount()).toBe(0);
  });

  it("never stores or serves the API key when a fetch fails", async () => {
    const key = "SECRET-KEY-123";
    const throwing = (async (url: string) => {
      throw new Error(`fetch failed: ${url}`);
    }) as unknown as typeof fetch;
    const r = await syncCarbonFootprint(db, key, throwing, NOW);
    expect(r.status).toBe("failed");
    expect(r.error).toContain("api_key=[已遮蔽]");
    const stored = JSON.stringify([await listSources(db), await latestJobs(db)]);
    expect(stored).not.toContain(key);
  });

  it("imports valid records and activates the source", async () => {
    const page = JSON.stringify({ records: [record("聚乙烯塑膠粒", "1.87"), record("衛生紙", "0.52", "包")] });
    const r = await syncCarbonFootprint(db, "k", respond(page), NOW);
    expect(r).toMatchObject({ status: "success", records_ok: 2 });
    expect((await source("moenv-cfp")).status).toBe("active");
    const { items } = await searchFactors(db, { query: "塑膠", limit: 10, offset: 0 });
    expect(items.map((f) => [f.value, f.denominator_unit, f.calculability, f.reference_year, f.announcement_year])).toEqual([["1.87", "kg", "direct", null, 2023]]);
    const tissue = (await searchFactors(db, { query: "衛生紙", limit: 10, offset: 0 })).items[0];
    expect([tissue.denominator_unit, tissue.calculability]).toEqual([null, "lookup_only"]);
  });

  it("reads the value from coe_value, the field name the API returns as of 2026-12-02", async () => {
    // 2026-12-02 實際抓到的第一筆紀錄，欄位原樣。
    const live = { name: "醋酸乙烯酯共聚物", coe_value: "2.1258", unit: "公斤(kg)", departmentname: "經濟部工業局", announcementyear: "2013", scpoe3_iso: "類別4.1", scpoe3_ghg: "類別1" };
    const r = await syncCarbonFootprint(db, "k", respond(JSON.stringify([live])), NOW);
    expect(r).toMatchObject({ status: "success", records_ok: 1 });
    const f = (await searchFactors(db, { query: "醋酸乙烯酯共聚物", limit: 10, offset: 0 })).items[0];
    expect([f.value, f.denominator_unit]).toEqual(["2.1258", "kg"]);
  });

  it("gives the same factor ID whichever field name carries the value", async () => {
    const { coe, ...rest } = record("聚乙烯塑膠粒", "1.87");
    expect((await cfpToFactor({ ...rest, coe_value: coe })).id).toBe((await cfpToFactor(record("聚乙烯塑膠粒", "1.87"))).id);
  });

  it("says the value field is missing, not blank, when neither field name is present", async () => {
    const { coe: _, ...noValue } = record("A", "1");
    await expect(cfpToFactor(noValue)).rejects.toThrow(/缺少數值欄位.*coe_value.*coe/);
    await expect(cfpToFactor(record("A", ""))).rejects.toThrow("（空白）");
  });

  it("stays active after the next reviewed import", async () => {
    await syncCarbonFootprint(db, "k", respond(JSON.stringify([record("聚乙烯塑膠粒", "1.87")])), NOW);
    await importReviewed(db, NOW);
    expect((await source("moenv-cfp")).status).toBe("active");
  });

  it.each([
    ["an empty result", "[]"],
    ["a non-numeric value", JSON.stringify([record("A", "N/A")])],
    ["a record without a unit", JSON.stringify([record("A", "1", "")])],
    ["fully identical duplicate rows", JSON.stringify([record("A", "1"), record("A", "1")])],
    ["an unexpected envelope", JSON.stringify({ result: "ok" })],
  ])("writes nothing on %s", async (_name, body) => {
    await syncCarbonFootprint(db, "k", respond(JSON.stringify([record("既有係數", "3")])), NOW);
    const r = await syncCarbonFootprint(db, "k", respond(body), NOW);
    expect(r.status).toBe("failed");
    expect(await cfpCount()).toBe(1);
    expect((await source("moenv-cfp")).health).toBe("stale");
  });

  it("writes nothing when the record count collapses", async () => {
    const many = Array.from({ length: 10 }, (_, i) => record(`係數${i}`, "1"));
    await syncCarbonFootprint(db, "k", respond(JSON.stringify(many)), NOW);
    const r = await syncCarbonFootprint(db, "k", respond(JSON.stringify(many.slice(0, 3))), NOW);
    expect(r.status).toBe("failed");
    expect(await cfpCount()).toBe(10);
  });

  it("gives the same record the same ID every time, and a different value a different ID", async () => {
    const a = await cfpToFactor(record("聚乙烯塑膠粒", "1.87"));
    expect((await cfpToFactor(record("聚乙烯塑膠粒", "1.87"))).id).toBe(a.id);
    expect((await cfpToFactor(record("聚乙烯塑膠粒", "1.90"))).id).not.toBe(a.id);
    expect(a.id).toMatch(/^cfp-[0-9a-f]{16}$/);
  });

  // 實測：乙烯在同一發布單位、同一公告年份有 1.75 與 1.88 兩筆，來源沒有區分依據。
  it("imports same-name records with different values as separate lookup-only factors", async () => {
    const r = await syncCarbonFootprint(db, "k", respond(JSON.stringify([record("乙烯", "1.75"), record("乙烯", "1.88"), record("丙烯", "1.75")])), NOW);
    expect(r).toMatchObject({ status: "success", records_ok: 3 });
    const { items } = await searchFactors(db, { query: "烯", category: "product_footprint", limit: 10, offset: 0 });
    expect(items.map((f) => [f.name, f.value, f.calculability]).sort()).toEqual([["丙烯", "1.75", "direct"], ["乙烯", "1.75", "lookup_only"], ["乙烯", "1.88", "lookup_only"]]);
  });

  it("reads the unit abbreviation MOENV writes in parentheses and keeps per-item units lookup-only", async () => {
    const units = { "公斤(kg)": "kg", "度(kwh)": "kWh", "立方公尺(m3)": "m3", "公噸(mt)": "t", "延噸公里(tkm)": "tkm", "毫升(ml)": "mL", "包": null, "個": null, "每房-每天": null };
    for (const [declared, expected] of Object.entries(units)) {
      expect((await cfpToFactor(record("X", "1", declared))).denominator_unit, declared).toBe(expected);
    }
  });

  it("withdraws a record the source dropped, keeps it readable, and restores it if it returns", async () => {
    const many = Array.from({ length: 10 }, (_, i) => record(`係數${i}`, "1"));
    await syncCarbonFootprint(db, "k", respond(JSON.stringify(many)), NOW);
    const dropped = await cfpToFactor(many[9]);
    await syncCarbonFootprint(db, "k", respond(JSON.stringify(many.slice(0, 9))), NOW);
    expect(await cfpCount()).toBe(9);
    expect((await getFactor(db, dropped.id))!.status).toBe("withdrawn");
    await syncCarbonFootprint(db, "k", respond(JSON.stringify(many)), NOW);
    expect((await getFactor(db, dropped.id))!.status).toBe("current");
  });
});

describe("records with a suspected unit error", () => {
  const raw = (e: (typeof CFP_UNIT_REVIEW)[number], value = e.value) => ({
    name: e.name, coe_value: value, unit: e.unit, departmentname: e.department, announcementyear: e.year, scpoe3_iso: "類別4.1", scpoe3_ghg: "類別1",
  });
  const twoBag = CFP_UNIT_REVIEW.find((e) => e.name === "精製二砂(25公斤)")!;

  it("lists the six 2022 Taiwan Sugar records and the two 2015 FDA records, each keyed to the ID its fields hash to", async () => {
    expect(CFP_UNIT_REVIEW.map((e) => e.name)).toEqual([
      "精製二砂(25公斤)", "精製細砂(25公斤)", "精製特砂(25公斤)", "精製特砂(50公斤)", "特製液糖(20公噸)", "轉化液糖(20公噸)",
      "芝麻油", "醬油(高蛋白豆片釀造)",
    ]);
    expect(CFP_UNIT_REVIEW.filter((e) => e.department === "衛生福利部食品藥物管理署").map((e) => [e.id, e.value, e.unit, e.year])).toEqual([
      ["cfp-234c7be35d39ffeb", "614.64", "公斤(kg)", "2015"],
      ["cfp-837451284fbad1a5", "849.88", "公斤(kg)", "2015"],
    ]);
    for (const e of CFP_UNIT_REVIEW) expect((await cfpToFactor(raw(e))).id, e.name).toBe(e.id);
  });

  it("imports them lookup-only with the explanation, keeping the official value and unit", async () => {
    const control = { name: "精製特砂(1公噸，太空袋裝)", coe_value: "606.55", unit: "公噸(mt)", departmentname: "台灣糖業公司", announcementyear: "2014" };
    const FDA = "衛生福利部食品藥物管理署";
    const soy = { name: "醬油(黃豆釀造)", coe_value: "1.68", unit: "公斤(kg)", departmentname: FDA, announcementyear: "2015" };
    const sesame = { name: "芝麻油", coe_value: "1.4", unit: "公斤(kg)", departmentname: "環境部、福壽實業股份有限公司", announcementyear: "2017" };
    const r = await syncCarbonFootprint(db, "k", respond(JSON.stringify([...CFP_UNIT_REVIEW.map((e) => raw(e)), control, soy, sesame])), NOW);
    expect(r).toMatchObject({ status: "success", records_ok: CFP_UNIT_REVIEW.length + 3 });
    for (const e of CFP_UNIT_REVIEW) {
      const f = (await getFactor(db, e.id))!;
      expect([f.value, f.original_unit, f.calculability], e.name).toEqual([e.value, e.unit, "lookup_only"]);
      expect(f.usage_notes, e.name).toContain(e.note);
    }
    const kept = (await searchFactors(db, { query: "太空袋裝", limit: 10, offset: 0 })).items[0];
    expect([kept.value, kept.calculability]).toEqual(["606.55", "direct"]);
    // 同名或同一發布單位、但數值正常的係數照舊可以計算。
    const oils = (await searchFactors(db, { query: "芝麻油", limit: 10, offset: 0 })).items.map((f) => [f.value, f.calculability]).sort();
    expect(oils).toEqual([["1.4", "direct"], ["614.64", "lookup_only"]]);
    const sauces = (await searchFactors(db, { query: "醬油", limit: 10, offset: 0 })).items.map((f) => [f.value, f.calculability]).sort();
    expect(sauces).toEqual([["1.68", "direct"], ["849.88", "lookup_only"]]);
  });

  it("refuses to calculate with them, adds a version, and still reproduces the earlier directly calculable version", async () => {
    const f = await cfpToFactor(raw(twoBag));
    await upsertFactors(db, [{ ...f, calculability: "direct", usage_notes: f.usage_notes.filter((n) => n !== twoBag.note) }], "環境部 CFP_P_02 同步", NOW());
    await syncCarbonFootprint(db, "k", respond(JSON.stringify([raw(twoBag)])), NOW);
    expect((await listVersions(db, twoBag.id)).map((v) => [v.version, v.value])).toEqual([[2, "28.9"], [1, "28.9"]]);
    const now = await calculateOne(db, { factor_id: twoBag.id, quantity: 1000, quantity_unit: "kg" }, NOW());
    expect(now).toMatchObject({ ok: false, error: { code: "not_calculable" } });
    const before = await calculateOne(db, { factor_id: twoBag.id, factor_version: 1, quantity: 1000, quantity_unit: "kg" }, NOW());
    expect(before.ok).toBe(true);
  });

  it("stops applying once the official value changes", async () => {
    await syncCarbonFootprint(db, "k", respond(JSON.stringify([raw(twoBag, "1.16")])), NOW);
    const f = (await searchFactors(db, { query: "精製二砂", limit: 10, offset: 0 })).items[0];
    expect([f.value, f.calculability]).toEqual(["1.16", "direct"]);
  });
});
