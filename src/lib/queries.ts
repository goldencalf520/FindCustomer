import { and, desc, eq, gte, ilike, or, sql, count, avg } from "drizzle-orm";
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
  const [
    totalRes,
    hotRes,
    avgRes,
    statusRes,
    sourceRes,
    customerTypeRes,
  ] = await Promise.all([
    db.select({ value: count() }).from(leads),
    db.select({ value: count() }).from(leads).where(gte(leads.score, 70)),
    db.select({ value: avg(leads.score) }).from(leads),
    db.select({ status: leads.status, count: count() }).from(leads).groupBy(leads.status),
    db.select({ sourceKey: leads.sourceKey, count: count() }).from(leads).groupBy(leads.sourceKey),
    db.select({ customerType: leads.customerType, count: count() }).from(leads).groupBy(leads.customerType),
  ]);

  const total = totalRes[0]?.value ?? 0;
  const hotCount = hotRes[0]?.value ?? 0;
  const avgScore = avgRes[0]?.value ? Math.round(Number(avgRes[0].value)) : 0;

  const byStatus: Record<string, number> = {};
  for (const r of statusRes) {
    byStatus[r.status] = r.count;
  }

  const bySource: Record<string, number> = {};
  for (const r of sourceRes) {
    bySource[r.sourceKey] = r.count;
  }

  const byCustomerType: Record<string, number> = {};
  for (const r of customerTypeRes) {
    const ct = r.customerType ?? "未分类";
    byCustomerType[ct] = (byCustomerType[ct] ?? 0) + r.count;
  }

  return {
    total,
    byStatus,
    bySource,
    byCustomerType,
    avgScore,
    hotCount,
  };
}

export async function updateLeadStatus(id: number, status: string) {
  const lead = await getLead(id);
  if (!lead) return;

  const history = Array.isArray(lead.statusHistory)
    ? (lead.statusHistory as any[])
    : [];

  const updatedHistory = [
    ...history,
    { status, timestamp: new Date().toISOString() },
  ];

  await db
    .update(leads)
    .set({
      status,
      statusHistory: updatedHistory,
    })
    .where(eq(leads.id, id));
}

export async function updateLeadNotes(id: number, notes: string) {
  await db
    .update(leads)
    .set({ notes })
    .where(eq(leads.id, id));
}
