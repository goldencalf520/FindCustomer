import { and, desc, eq, gte, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { leads, sources } from "@/db/schema";

export interface LeadFilter {
  sourceKey?: string;
  customerType?: string;
  status?: string;
  q?: string;
  minScore?: number;
  limit?: number;
}

export async function listLeads(filter: LeadFilter = {}) {
  const conditions = [];
  if (filter.sourceKey) conditions.push(eq(leads.sourceKey, filter.sourceKey));
  if (filter.customerType) conditions.push(eq(leads.customerType, filter.customerType));
  if (filter.status) conditions.push(eq(leads.status, filter.status));
  if (typeof filter.minScore === "number")
    conditions.push(gte(leads.score, filter.minScore));
  if (filter.q) {
    const pattern = `%${filter.q}%`;
    conditions.push(
      or(ilike(leads.title, pattern), ilike(leads.description, pattern))!
    );
  }

  return db
    .select()
    .from(leads)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(leads.score), desc(leads.publishedAt))
    .limit(filter.limit ?? 100);
}

export async function getLead(id: number) {
  const rows = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  return rows[0];
}

export async function listSources() {
  return db.select().from(sources).orderBy(sources.id);
}

export interface DashboardStats {
  total: number;
  byStatus: Record<string, number>;
  bySource: Record<string, number>;
  byCustomerType: Record<string, number>;
  avgScore: number;
  hotCount: number;
}

export async function getStats(): Promise<DashboardStats> {
  const rows = await db
    .select({
      status: leads.status,
      sourceKey: leads.sourceKey,
      customerType: leads.customerType,
      score: leads.score,
    })
    .from(leads);

  const byStatus: Record<string, number> = {};
  const bySource: Record<string, number> = {};
  const byCustomerType: Record<string, number> = {};
  let scoreSum = 0;
  let hotCount = 0;

  for (const r of rows) {
    byStatus[r.status] = (byStatus[r.status] ?? 0) + 1;
    bySource[r.sourceKey] = (bySource[r.sourceKey] ?? 0) + 1;
    const ct = r.customerType ?? "未分类";
    byCustomerType[ct] = (byCustomerType[ct] ?? 0) + 1;
    scoreSum += r.score;
    if (r.score >= 70) hotCount++;
  }

  return {
    total: rows.length,
    byStatus,
    bySource,
    byCustomerType,
    avgScore: rows.length ? Math.round(scoreSum / rows.length) : 0,
    hotCount,
  };
}

export async function updateLeadStatus(id: number, status: string) {
  await db
    .update(leads)
    .set({ status })
    .where(sql`${leads.id} = ${id}`);
}
