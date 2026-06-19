import { sql } from "drizzle-orm";
import { db } from "@/db/client";
import { leads, sources, syncRuns } from "@/db/schema";
import { adapters, getAdapter } from "./sources/registry";
import { scoreLead } from "./score";
import type { FetchOptions } from "./sources/types";

export interface IngestResult {
  sourceKey: string;
  fetched: number;
  inserted: number;
  updated: number;
  status: "success" | "error";
  message?: string;
}

/** 确保数据源元信息已写入 sources 表（基于注册表 upsert）。 */
export async function syncSourcesMeta(): Promise<void> {
  for (const a of adapters) {
    await db
      .insert(sources)
      .values({
        key: a.key,
        name: a.name,
        type: a.type,
        segment: a.segment,
        description: a.description,
      })
      .onConflictDoUpdate({
        target: sources.key,
        set: {
          name: a.name,
          type: a.type,
          segment: a.segment,
          description: a.description,
        },
      });
  }
}

/** 运行单个数据源适配器并入库（去重 upsert + 评分）。 */
export async function ingestSource(
  key: string,
  options?: FetchOptions
): Promise<IngestResult> {
  const adapter = getAdapter(key);
  if (!adapter) {
    return {
      sourceKey: key,
      fetched: 0,
      inserted: 0,
      updated: 0,
      status: "error",
      message: `未找到数据源适配器: ${key}`,
    };
  }

  const [run] = await db
    .insert(syncRuns)
    .values({ sourceKey: key, status: "success" })
    .returning();

  try {
    const rawLeads = await adapter.fetch(options);
    let inserted = 0;
    let updated = 0;

    for (const raw of rawLeads) {
      const score = scoreLead(raw);
      const result = await db
        .insert(leads)
        .values({
          sourceKey: adapter.key,
          externalId: raw.externalId,
          title: raw.title,
          description: raw.description,
          category: raw.category,
          customerType: raw.customerType,
          location: raw.location,
          budget: typeof raw.budget === "number" ? raw.budget : null,
          contactName: raw.contactName,
          contactChannel: raw.contactChannel,
          url: raw.url,
          raw: raw.raw ?? null,
          score,
          publishedAt: raw.publishedAt,
        })
        .onConflictDoUpdate({
          target: [leads.sourceKey, leads.externalId],
          set: {
            title: raw.title,
            description: raw.description,
            category: raw.category,
            customerType: raw.customerType,
            location: raw.location,
            budget: typeof raw.budget === "number" ? raw.budget : null,
            contactName: raw.contactName,
            contactChannel: raw.contactChannel,
            url: raw.url,
            raw: raw.raw ?? null,
            score,
            publishedAt: raw.publishedAt,
            fetchedAt: new Date(),
          },
        })
        .returning({ insertedAt: leads.createdAt, fetchedAt: leads.fetchedAt });

      // createdAt === fetchedAt 近似认为是新插入
      const row = result[0];
      if (row && row.insertedAt.getTime() === row.fetchedAt.getTime()) inserted++;
      else updated++;
    }

    await db
      .update(syncRuns)
      .set({
        status: "success",
        fetched: rawLeads.length,
        inserted,
        updated,
        finishedAt: new Date(),
      })
      .where(sql`${syncRuns.id} = ${run.id}`);

    return {
      sourceKey: key,
      fetched: rawLeads.length,
      inserted,
      updated,
      status: "success",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await db
      .update(syncRuns)
      .set({ status: "error", message, finishedAt: new Date() })
      .where(sql`${syncRuns.id} = ${run.id}`);
    return {
      sourceKey: key,
      fetched: 0,
      inserted: 0,
      updated: 0,
      status: "error",
      message,
    };
  }
}

/** 运行全部已启用数据源。 */
export async function ingestAll(options?: FetchOptions): Promise<IngestResult[]> {
  await syncSourcesMeta();
  const results: IngestResult[] = [];
  for (const a of adapters) {
    results.push(await ingestSource(a.key, options));
  }
  return results;
}
