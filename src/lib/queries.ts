import {
  and,
  asc,
  desc,
  eq,
  gte,
  ilike,
  isNull,
  lt,
  notInArray,
  or,
  sql,
  count,
  avg,
} from "drizzle-orm";
import { db } from "@/db/client";
import { leads, sources, playbooks, type NewPlaybook } from "@/db/schema";
import { DEFAULT_PLAYBOOKS } from "@/lib/playbooks/defaults";

/** 已闭环（无需再跟进）的状态。 */
const CLOSED_STATUSES = ["converted", "archived"];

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

/** 单个渠道的转化情况：线索总数、已成交数、转化率（百分比）。 */
export interface SourceConversion {
  total: number;
  converted: number;
  rate: number;
}

export interface DashboardStats {
  total: number;
  byStatus: Record<string, number>;
  bySource: Record<string, number>;
  byCustomerType: Record<string, number>;
  avgScore: number;
  hotCount: number;
  // 已成交线索数（status = converted）
  convertedCount: number;
  // 整体转化率（已成交 / 总线索 * 100，保留一位小数）
  conversionRate: number;
  // 各渠道转化率，用于衡量小红书/知乎等线上平台及地推的获客成交效果
  conversionBySource: Record<string, SourceConversion>;
  // 待首响线索数（status=new 且尚未首次响应）
  awaitingFirstResponse: number;
  // 跟进已逾期线索数（next_action_at 已过期且未闭环）
  overdueFollowUp: number;
}

export async function getStats(): Promise<DashboardStats> {
  const [
    totalRes,
    hotRes,
    avgRes,
    statusRes,
    sourceRes,
    customerTypeRes,
    convertedSourceRes,
    awaitingRes,
    overdueRes,
  ] = await Promise.all([
    db.select({ value: count() }).from(leads),
    db.select({ value: count() }).from(leads).where(gte(leads.score, 70)),
    db.select({ value: avg(leads.score) }).from(leads),
    db.select({ status: leads.status, count: count() }).from(leads).groupBy(leads.status),
    db.select({ sourceKey: leads.sourceKey, count: count() }).from(leads).groupBy(leads.sourceKey),
    db.select({ customerType: leads.customerType, count: count() }).from(leads).groupBy(leads.customerType),
    db
      .select({ sourceKey: leads.sourceKey, count: count() })
      .from(leads)
      .where(eq(leads.status, "converted"))
      .groupBy(leads.sourceKey),
    db
      .select({ value: count() })
      .from(leads)
      .where(and(eq(leads.status, "new"), isNull(leads.firstRespondedAt))),
    db
      .select({ value: count() })
      .from(leads)
      .where(
        and(
          lt(leads.nextActionAt, new Date()),
          notInArray(leads.status, CLOSED_STATUSES)
        )
      ),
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

  // 各渠道转化率：已成交数 / 该渠道线索总数
  const convertedBySourceMap: Record<string, number> = {};
  for (const r of convertedSourceRes) {
    convertedBySourceMap[r.sourceKey] = r.count;
  }
  const conversionBySource: Record<string, SourceConversion> = {};
  for (const [key, sourceTotal] of Object.entries(bySource)) {
    const converted = convertedBySourceMap[key] ?? 0;
    conversionBySource[key] = {
      total: sourceTotal,
      converted,
      rate: sourceTotal ? Math.round((converted / sourceTotal) * 1000) / 10 : 0,
    };
  }

  const convertedCount = byStatus["converted"] ?? 0;
  const conversionRate = total
    ? Math.round((convertedCount / total) * 1000) / 10
    : 0;

  return {
    total,
    byStatus,
    bySource,
    byCustomerType,
    avgScore,
    hotCount,
    convertedCount,
    conversionRate,
    conversionBySource,
    awaitingFirstResponse: awaitingRes[0]?.value ?? 0,
    overdueFollowUp: overdueRes[0]?.value ?? 0,
  };
}

/**
 * 跟进队列：看板「今日跟进提醒」用。
 *  - awaiting：待首响（status=new 且未首响），按评分降序（越高潜越优先触达）
 *  - overdue：跟进已逾期（next_action_at 已过期且未闭环），按逾期时间升序
 */
export async function getFollowUpQueue(limit = 6) {
  const [awaiting, overdue] = await Promise.all([
    db
      .select()
      .from(leads)
      .where(and(eq(leads.status, "new"), isNull(leads.firstRespondedAt)))
      .orderBy(desc(leads.score), asc(leads.createdAt))
      .limit(limit),
    db
      .select()
      .from(leads)
      .where(
        and(
          lt(leads.nextActionAt, new Date()),
          notInArray(leads.status, CLOSED_STATUSES)
        )
      )
      .orderBy(asc(leads.nextActionAt))
      .limit(limit),
  ]);
  return { awaiting, overdue };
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

  // 状态首次推进出「新线索」即视为完成首次响应，自动记录首响时间
  const firstResponded =
    !lead.firstRespondedAt && status !== "new"
      ? { firstRespondedAt: new Date() }
      : {};

  await db
    .update(leads)
    .set({
      status,
      statusHistory: updatedHistory,
      ...firstResponded,
    })
    .where(eq(leads.id, id));
}

export async function updateLeadNotes(id: number, notes: string) {
  await db
    .update(leads)
    .set({ notes })
    .where(eq(leads.id, id));
}

/** 手动标记「已首次响应」（首响计时考核）。 */
export async function markFirstResponse(id: number) {
  await db
    .update(leads)
    .set({ firstRespondedAt: new Date() })
    .where(and(eq(leads.id, id), isNull(leads.firstRespondedAt)));
}

/** 设置/清除下次跟进时间（跟进节奏 cadence）。 */
export async function setNextAction(id: number, at: Date | null) {
  await db.update(leads).set({ nextActionAt: at }).where(eq(leads.id, id));
}

// ── 话术 / 素材库 (Playbook) ────────────────────────────────────

/** 幂等写入内置默认话术素材（按 slug upsert）。 */
export async function syncPlaybooksMeta(): Promise<void> {
  for (const p of DEFAULT_PLAYBOOKS) {
    await db
      .insert(playbooks)
      .values(p)
      .onConflictDoUpdate({
        target: playbooks.slug,
        set: {
          sourceKey: p.sourceKey,
          type: p.type,
          title: p.title,
          content: p.content,
        },
      });
  }
}

/** 取某渠道可用的素材：通用素材 + 该渠道专属素材。 */
export async function listPlaybooks(sourceKey?: string) {
  const channelCond = sourceKey
    ? or(isNull(playbooks.sourceKey), eq(playbooks.sourceKey, sourceKey))
    : undefined;
  return db
    .select()
    .from(playbooks)
    .where(and(eq(playbooks.enabled, true), channelCond))
    .orderBy(asc(playbooks.sourceKey), asc(playbooks.type), desc(playbooks.id));
}

/** 列出全部素材（管理页用）。 */
export async function listAllPlaybooks() {
  return db
    .select()
    .from(playbooks)
    .where(eq(playbooks.enabled, true))
    .orderBy(asc(playbooks.sourceKey), asc(playbooks.type), desc(playbooks.id));
}

export async function createPlaybook(
  data: Pick<NewPlaybook, "sourceKey" | "type" | "title" | "content">
) {
  const slug = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const [row] = await db
    .insert(playbooks)
    .values({ ...data, slug })
    .returning();
  return row;
}

export async function deletePlaybook(id: number) {
  await db.delete(playbooks).where(eq(playbooks.id, id));
}
