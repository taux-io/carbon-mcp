#!/usr/bin/env node
/**
 * 比對官方 MCP Registry 上的條目與 repo 的 server.json：名稱、連線位址與版本必須一致。
 * 連線位址若被改掉，所有從 registry 安裝的人都會連到別的地方，所以發布後應定期比對。
 * 版本不同多半是推了 tag 但發布 workflow 還停在等待核准（2026-12-02 的 v0.3.2、v0.3.3 都是）。
 * 用法：npm run check-registry   （尚未發布時會回報讀不到條目並以非零結束）
 */
import { readFile } from "node:fs/promises";

const REGISTRY = "https://registry.modelcontextprotocol.io";

export function registryProblems(entry, expected) {
  if (entry?.name !== expected.name) return [`registry 回的條目名稱是 ${JSON.stringify(entry?.name)}，預期 ${JSON.stringify(expected.name)}`];
  const problems = [];
  const got = Array.isArray(entry.remotes) ? entry.remotes : [];
  const same = got.length === expected.remotes.length && expected.remotes.every((r, i) => got[i]?.type === r.type && got[i]?.url === r.url);
  if (!same) {
    const show = (rs) => (rs.length ? rs.map((r) => `${r?.type} ${r?.url}`).join("、") : "（沒有）");
    problems.push(`registry 條目的連線位址與 repo 不一致。registry（版本 ${entry.version}）：${show(got)}；server.json：${show(expected.remotes)}。若不是你自己發布的，視為條目被竄改。`);
  }
  if (entry.version !== expected.version) {
    problems.push(`registry 的最新版本是 ${entry.version}，server.json 是 ${expected.version}。剛推 v${expected.version} tag 的話，到 Actions 核准 publish to mcp registry 的 mcp-registry environment；網頁核准沒生效時可用 gh api 對該 run 的 pending_deployments 送 state=approved。`);
  }
  return problems;
}

if (import.meta.url === new URL(process.argv[1], "file://").href) {
  const expected = JSON.parse(await readFile(new URL("../server.json", import.meta.url), "utf8"));
  const url = `${REGISTRY}/v0/servers/${encodeURIComponent(expected.name)}/versions/latest`;
  let problems;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    problems = registryProblems((await res.json()).server, expected);
  } catch (e) {
    problems = [`讀不到官方 MCP Registry 的條目（${e?.message ?? e}）。尚未發布時這是預期的結果。`];
  }
  console.log(`官方 MCP Registry 條目：${url}\n${problems.length ? problems.map((p) => `- ${p}`).join("\n") : "與 server.json 一致"}`);
  process.exit(problems.length ? 1 : 0);
}
