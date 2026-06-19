import type { RawLead } from "./sources/types";

/**
 * 潜在客源评分（0-100）。
 * 用于在 Dashboard 中对线索排序，识别更有价值的潜在客户。
 * 规则是启发式的，可按业务持续调整。
 */

// 体现采购 / 合作意向的高价值关键词
const INTENT_KEYWORDS = [
  "外包",
  "招聘",
  "长期",
  "合作",
  "代运营",
  "运维",
  "采购",
  "求购",
  "批量",
  "供货",
  "急",
];

export function scoreLead(lead: RawLead): number {
  let score = 40; // 基础分

  const text = `${lead.title} ${lead.description ?? ""}`;

  // 意向关键词加分
  for (const kw of INTENT_KEYWORDS) {
    if (text.includes(kw)) score += 6;
  }

  // 预算越高越有价值（最多 +20）
  if (typeof lead.budget === "number" && lead.budget > 0) {
    score += Math.min(20, Math.floor(lead.budget / 5000) * 4);
  }

  // 发布越新越优先（48 小时内 +12，一周内 +6）
  if (lead.publishedAt) {
    const ageHours = (Date.now() - lead.publishedAt.getTime()) / (1000 * 60 * 60);
    if (ageHours <= 48) score += 12;
    else if (ageHours <= 24 * 7) score += 6;
  }

  // 有公开联系人渠道，触达更容易
  if (lead.contactName) score += 4;

  return Math.max(0, Math.min(100, score));
}
