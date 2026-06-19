/**
 * 首响计时 + 跟进节奏 (Speed-to-Lead & Cadence)
 * ------------------------------------------------------------------
 * 「陌生人 → 客户」最大的转化乘数是首次响应速度：线索进来后越快触达，
 * 成交概率越高。这里定义分层 SLA 与节奏状态计算，供看板/卡片高亮使用。
 *
 * 纯函数，服务端与客户端组件均可调用。
 */

/** 已成交/已归档的线索不再需要跟进提醒。 */
const CLOSED_STATUSES = ["converted", "archived"];

/**
 * 按潜客评分分层的首响 SLA（小时）：分越高越值钱，要求越快响应。
 *  高潜（≥70）：1 小时内；中潜（≥55）：4 小时内；其余：24 小时内。
 */
export function firstResponseSlaHours(score: number): number {
  if (score >= 70) return 1;
  if (score >= 55) return 4;
  return 24;
}

function hoursBetween(a: Date | string | number, b: Date | string | number): number {
  return (Number(new Date(b)) - Number(new Date(a))) / (1000 * 60 * 60);
}

export type Urgency = "ok" | "soon" | "overdue" | "done";

export interface FirstResponseState {
  /** 是否已完成首次响应 */
  responded: boolean;
  /** 距 SLA 截止还剩多少小时（负数表示已超时） */
  hoursLeft: number;
  slaHours: number;
  urgency: Urgency;
  label: string;
}

/** 计算某条线索的首响状态（基于收录时间 createdAt 与评分 SLA）。 */
export function getFirstResponseState(lead: {
  score: number;
  status: string;
  createdAt: Date | string;
  firstRespondedAt: Date | string | null;
}): FirstResponseState {
  const slaHours = firstResponseSlaHours(lead.score);

  if (lead.firstRespondedAt) {
    const used = hoursBetween(lead.createdAt, lead.firstRespondedAt);
    return {
      responded: true,
      hoursLeft: slaHours - used,
      slaHours,
      urgency: "done",
      label: "已首响",
    };
  }

  // 已成交/归档但从未标记首响：视为无需提醒
  if (CLOSED_STATUSES.includes(lead.status)) {
    return { responded: false, hoursLeft: 0, slaHours, urgency: "done", label: "已闭环" };
  }

  const elapsed = hoursBetween(lead.createdAt, Date.now());
  const hoursLeft = slaHours - elapsed;
  let urgency: Urgency;
  if (hoursLeft < 0) urgency = "overdue";
  else if (hoursLeft <= slaHours / 2) urgency = "soon";
  else urgency = "ok";

  const label =
    urgency === "overdue"
      ? `首响超时 ${Math.floor(-hoursLeft)}h`
      : `待首响 · 剩 ${Math.max(0, Math.ceil(hoursLeft))}h`;

  return { responded: false, hoursLeft, slaHours, urgency, label };
}

export interface NextActionState {
  has: boolean;
  overdue: boolean;
  at: Date | null;
  label: string;
}

/** 计算下次跟进（cadence）状态。 */
export function getNextActionState(lead: {
  status: string;
  nextActionAt: Date | string | null;
}): NextActionState {
  if (!lead.nextActionAt || CLOSED_STATUSES.includes(lead.status)) {
    return { has: false, overdue: false, at: null, label: "" };
  }
  const at = new Date(lead.nextActionAt);
  const overdue = Number(at) < Date.now();
  return {
    has: true,
    overdue,
    at,
    label: overdue ? "跟进已逾期" : "已排期跟进",
  };
}

export function formatDateTime(d: Date | string): string {
  return new Date(d).toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
