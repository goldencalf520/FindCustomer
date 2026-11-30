import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { count, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { leads, playbooks, sources } from "@/db/schema";
import { getLead, listSources } from "@/lib/queries";

export const dynamic = "force-dynamic";

/** 临时诊断接口：仅返回数据库指纹与行数，用于排查读写不一致。 */
export async function GET() {
  const url = process.env.DATABASE_URL ?? "";
  let hostHash = "none";
  let dbNameHash = "none";
  let urlUser = "none";
  let searchKeys: string[] = [];
  try {
    const parsed = new URL(url);
    hostHash = createHash("sha256").update(parsed.host).digest("hex").slice(0, 8);
    dbNameHash = createHash("sha256").update(parsed.pathname).digest("hex").slice(0, 8);
    urlUser = parsed.username;
    searchKeys = [...parsed.searchParams.keys()];
  } catch {
    // ignore
  }

  const [s, l, p] = await Promise.all([
    db.select({ value: count() }).from(sources),
    db.select({ value: count() }).from(leads),
    db.select({ value: count() }).from(playbooks),
  ]);

  let currentSchema = "unknown";
  try {
    const res = await db.execute(
      sql`select current_schema() as schema, current_database() as db`
    );
    const row = (res as any).rows?.[0] ?? (res as any)[0];
    currentSchema = row ? `${row.schema} / ${row.db}` : "unknown";
  } catch (err) {
    currentSchema = `err: ${String(err)}`;
  }

  let lead1: string | null = null;
  try {
    const row = await getLead(1);
    lead1 = row ? row.title.slice(0, 30) : null;
  } catch {
    lead1 = "error";
  }

  let sourceListLen = -1;
  try {
    sourceListLen = (await listSources()).length;
  } catch {
    sourceListLen = -2;
  }

  return NextResponse.json({
    hostHash,
    dbNameHash,
    urlUser,
    searchKeys,
    currentSchema,
    sources: Number(s[0]?.value ?? 0),
    leads: Number(l[0]?.value ?? 0),
    playbooks: Number(p[0]?.value ?? 0),
    lead1,
    sourceListLen,
    vercelEnv: process.env.VERCEL_ENV ?? null,
    targetEnv: process.env.VERCEL_TARGET_ENV ?? null,
    vercelUrl: process.env.VERCEL_URL ?? null,
    deploymentId: process.env.VERCEL_DEPLOYMENT_ID ?? null,
    gitCommit: process.env.VERCEL_GIT_COMMIT_SHA ?? null,
    region: process.env.VERCEL_REGION ?? null,
  });
}
