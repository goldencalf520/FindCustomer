import { config } from "dotenv";
import { ensureSchema } from "./migrate";
import { ingestAll } from "../lib/ingest";
import { syncPlaybooksMeta } from "../lib/queries";

// 加载 .env.local（本地开发用）
config({ path: ".env.local" });
config();

async function main() {
  console.log("→ 初始化数据库表结构 ...");
  await ensureSchema();
  console.log("→ 写入内置话术/素材库 ...");
  await syncPlaybooksMeta();
  console.log("→ 写入数据源元信息并抓取示例线索 ...");
  const results = await ingestAll();
  for (const r of results) {
    console.log(
      `  [${r.status}] ${r.sourceKey}: 抓取 ${r.fetched}，新增 ${r.inserted}，更新 ${r.updated}` +
        (r.message ? ` (${r.message})` : "")
    );
  }
  console.log("✓ 完成");
  process.exit(0);
}

main().catch((err) => {
  console.error("✗ seed 失败:", err);
  process.exit(1);
});
