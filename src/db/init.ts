import { ensureSchema } from "./migrate";
import { syncSourcesMeta } from "@/lib/ingest";
import { syncPlaybooksMeta } from "@/lib/queries";

/**
 * 幂等的一键初始化：
 * 1. 建表 / 补齐表结构
 * 2. 写入数据源元信息（来自 sources/registry）
 * 3. 写入内置话术库
 *
 * 部署构建期（src/db/run-migrations.ts）与 POST /api/setup 共用同一逻辑，
 * 重复执行不会产生重复数据。
 */
export async function initializeDatabase(): Promise<void> {
  await ensureSchema();
  await syncSourcesMeta();
  await syncPlaybooksMeta();
}
