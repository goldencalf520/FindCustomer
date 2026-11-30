import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { count, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { leads, playbooks, sources } from "@/db/schema";
import { getLead, listAllPlaybooks, listSources } from "@/lib/queries";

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

  const tests: Record<string, unknown> = {};
  try {
    const a = await db.select({ id: leads.id }).from(leads).limit(3);
    tests.leadsPlain = a.length;
    const b = await db
      .select({ id: leads.id })
      .from(leads)
      .orderBy(leads.id)
      .limit(3);
    tests.leadsOrdered = b.length;
    const c = await db.select({ id: sources.id }).from(sources).limit(6);
    tests.sourcesPlain = c.length;
    const d = await db
      .select({ id: sources.id })
      .from(sources)
      .orderBy(sources.id)
      .limit(6);
    tests.sourcesOrdered = d.length;
    const e = await db.execute(sql`select count(*) as c from leads`);
    tests.rawLeadCount = (e as any).rows?.[0]?.c ?? (e as any)[0]?.c;
    const f = await db.execute(sql`select count(*) as c from sources`);
    tests.rawSourceCount = (f as any).rows?.[0]?.c ?? (f as any)[0]?.c;
    tests.sourcesAll = (await db.select().from(sources)).length;
    tests.sourcesAllOrdered = (
      await db.select().from(sources).orderBy(sources.id)
    ).length;
    tests.listAllPlaybooks = (await listAllPlaybooks()).length;
    tests.countLeadsRow = JSON.stringify(l);
    tests.countSourcesRow = JSON.stringify(s);
    tests.countPlaybooksRow = JSON.stringify(p);

    // 检查是否存在同名表分布在多个 schema，以及各 schema 的行数
    const tableRows = await db.execute(
      sql`select table_schema, table_name from information_schema.tables
          where table_name in ('leads','sources','playbooks')
          order by table_schema, table_name`
    );
    const tableList = ((tableRows as any).rows ?? tableRows) as Array<{
      table_schema: string;
      table_name: string;
    }>;
    tests.tableList = tableList;

    const schemaCounts: Record<string, unknown> = {};
    for (const schema of [...new Set(tableList.map((r) => r.table_schema))]) {
      const counts: Record<string, unknown> = {};
      for (const table of ["leads", "sources", "playbooks"]) {
        try {
          const res = await db.execute(
            sql.raw(
              `select count(*) as c from "${schema}"."${table}"`
            )
          );
          const row = ((res as any).rows ?? res) as any[];
          counts[table] = row?.[0]?.c ?? null;
        } catch (err) {
          counts[table] = `err: ${String(err).slice(0, 80)}`;
        }
      }
      schemaCounts[schema] = counts;
    }
    tests.schemaCounts = schemaCounts;

    const schemaSamples: string[] = [];
    for (let i = 0; i < 4; i++) {
      const res = await db.execute(sql`select current_schema() as s`);
      const row = ((res as any).rows ?? res) as any[];
      schemaSamples.push(String(row?.[0]?.s ?? "null"));
    }
    tests.schemaSamples = schemaSamples;
  } catch (err) {
    tests.error = String(err);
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
    tests,
    vercelEnv: process.env.VERCEL_ENV ?? null,
    targetEnv: process.env.VERCEL_TARGET_ENV ?? null,
    vercelUrl: process.env.VERCEL_URL ?? null,
    deploymentId: process.env.VERCEL_DEPLOYMENT_ID ?? null,
    gitCommit: process.env.VERCEL_GIT_COMMIT_SHA ?? null,
    region: process.env.VERCEL_REGION ?? null,
  });
}
