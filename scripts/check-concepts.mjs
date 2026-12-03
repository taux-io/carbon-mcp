#!/usr/bin/env node
/**
 * 檢查用詞對照表（src/concepts.ts）裡的每個 keyword，在跑著的服務上都找得到係數。
 * 產品碳足跡的名稱來自環境部的即時資料，官方改名後對照會悄悄失效，這支腳本就是抓這個。
 * 用法：node scripts/check-concepts.mjs [baseUrl]   （需要 Node 24 以上，直接讀 TypeScript 原始檔）
 */
import { CONCEPTS } from "../src/concepts.ts";

const base = (process.argv[2] ?? "http://127.0.0.1:8787").replace(/\/$/, "");
let failed = 0;

// selector 超過 120 個後會碰到 Worker 的限流（同一 IP 每 60 秒 120 次）。429 不是「找不到係數」：
// 照 Retry-After 等完再問；其他錯誤狀態照實報出來，不當成 0 筆。
async function total(url) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url);
    if (res.status === 429 && attempt < 3) {
      const wait = Number(res.headers.get("retry-after")) || 60;
      console.log(`rate limited, waiting ${wait}s`);
      await new Promise((r) => setTimeout(r, wait * 1000));
      continue;
    }
    if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
    return (await res.json()).total ?? 0;
  }
}

for (const concept of CONCEPTS) {
  for (const s of concept.selectors) {
    const url = new URL(`${base}/api/v1/factors`);
    url.searchParams.set("category", s.category);
    url.searchParams.set("limit", "1");
    if (s.keyword) url.searchParams.set("query", s.keyword);
    if ((await total(url)) === 0) {
      failed++;
      console.log(`FAIL  ${concept.id}: ${s.category} ${s.keyword ?? "(all)"} matches no factor`);
    }
  }
}

console.log(failed ? `\n${failed} selector(s) match nothing` : `all ${CONCEPTS.reduce((n, c) => n + c.selectors.length, 0)} selectors match at least one factor`);
process.exit(failed ? 1 : 0);
