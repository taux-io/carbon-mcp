#!/usr/bin/env node
/**
 * 檢查 src/data/cfp-unit-review.ts 清單裡的係數，在跑著的服務上仍是現行資料而且只供查詢。
 * - 找不到：多半是官方已經更正數值或單位（舊紀錄撤回、新紀錄出現），請重新檢查並更新清單。
 * - 可以直接計算：清單沒有套用到（例如比對欄位與官方寫法不符），使用者會拿到單位疑似錯誤的計算結果。
 * 清單在部署後的下一次排程同步才生效，部署當下跑會失敗。
 * 用法：node scripts/check-unit-review.mjs [baseUrl]   （需要 Node 24 以上，直接讀 TypeScript 原始檔）
 */
import { CFP_UNIT_REVIEW } from "../src/data/cfp-unit-review.ts";

const base = (process.argv[2] ?? "http://127.0.0.1:8787").replace(/\/$/, "");
let failed = 0;

// 每日檢查在 check-concepts 之後跑，可能已碰到限流（同一 IP 每 60 秒 120 次）：429 照 Retry-After 等完再問，不當成失敗。
async function get(url) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url);
    if (res.status === 429 && attempt < 3) {
      const wait = Number(res.headers.get("retry-after")) || 60;
      console.log(`rate limited, waiting ${wait}s`);
      await new Promise((r) => setTimeout(r, wait * 1000));
      continue;
    }
    if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
    return res.json();
  }
}

for (const e of CFP_UNIT_REVIEW) {
  const url = new URL(`${base}/api/v1/factors`);
  url.searchParams.set("query", e.name);
  url.searchParams.set("category", "product_footprint");
  url.searchParams.set("limit", "50");
  const f = (await get(url)).factors.find((x) => x.id === e.id);
  if (!f) {
    failed++;
    console.log(`FAIL  ${e.id} ${e.name}: not in current data (corrected by MOENV?), review the list`);
  } else if (f.calculability !== "lookup_only") {
    failed++;
    console.log(`FAIL  ${e.id} ${e.name}: calculability is ${f.calculability}, expected lookup_only`);
  } else {
    console.log(`ok    ${e.id} ${e.name}`);
  }
}

console.log(failed ? `\n${failed} reviewed record(s) need attention` : `all ${CFP_UNIT_REVIEW.length} reviewed records are lookup-only`);
process.exit(failed ? 1 : 0);
