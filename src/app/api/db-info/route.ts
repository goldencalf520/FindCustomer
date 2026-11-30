import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { count } from "drizzle-orm";
import { db } from "@/db/client";
import { leads, playbooks, sources } from "@/db/schema";

export const dynamic = "force-dynamic";

/** 临时诊断接口：仅返回数据库指纹与行数，用于排查读写不一致。 */
export async function GET() {
  const url = process.env.DATABASE_URL ?? "";
  let hostHash = "none";
  let dbNameHash = "none";
  try {
    const parsed = new URL(url);
    hostHash = createHash("sha256").update(parsed.host).digest("hex").slice(0, 8);
    dbNameHash = createHash("sha256").update(parsed.pathname).digest("hex").slice(0, 8);
  } catch {
    // ignore
  }

  const [s, l, p] = await Promise.all([
    db.select({ value: count() }).from(sources),
    db.select({ value: count() }).from(leads),
    db.select({ value: count() }).from(playbooks),
  ]);

  return NextResponse.json({
    hostHash,
    dbNameHash,
    sources: Number(s[0]?.value ?? 0),
    leads: Number(l[0]?.value ?? 0),
    playbooks: Number(p[0]?.value ?? 0),
    vercelEnv: process.env.VERCEL_ENV ?? null,
    region: process.env.VERCEL_REGION ?? null,
  });
}
