import { count } from "drizzle-orm";
import { db } from "./client";
import { playbooks, sources } from "./schema";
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

/** 单进程内只自动补齐一次，成功后直接短路。 */
let bootstrapped = false;
let bootstrapping: Promise<void> | null = null;

async function runBootstrap(): Promise<void> {
  // 1) 表可能尚未创建：计数失败说明缺表，先执行幂等 DDL
  let tablesReady = true;
  try {
    await db.select({ value: count() }).from(sources);
  } catch {
    tablesReady = false;
  }
  try {
    await db.select({ value: count() }).from(playbooks);
  } catch {
    tablesReady = false;
  }
  if (!tablesReady) {
    await ensureSchema();
  }

  // 2) 仅在空表时写入，避免每次请求都做 upsert
  const sourceRows = await db.select({ value: count() }).from(sources);
  if (Number(sourceRows[0]?.value ?? 0) === 0) {
    await syncSourcesMeta();
  }

  const playbookRows = await db.select({ value: count() }).from(playbooks);
  if (Number(playbookRows[0]?.value ?? 0) === 0) {
    await syncPlaybooksMeta();
  }
}

/**
 * 运行时兜底初始化：首次访问时若表缺失或数据为空，自动补齐
 * 数据源元信息与内置话术库，无需手动调用 /api/setup。
 * 供各页面在查询前调用；同一进程内只会真正执行一次，失败后可重试。
 */
export async function ensureBaseData(): Promise<void> {
  if (bootstrapped) return;
  if (!bootstrapping) {
    bootstrapping = runBootstrap()
      .then(() => {
        bootstrapped = true;
      })
      .catch((err) => {
        bootstrapping = null;
        throw err;
      });
  }
  return bootstrapping;
}
