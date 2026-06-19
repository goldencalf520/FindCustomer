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
  "采购需求",
  "找团队",
];

// 表示低价值、非目标线索（如个人求职、广告推销等）的负向关键词
const NEGATIVE_KEYWORDS = [
  "求职",
  "找工作",
  "应聘",
  "求雇佣",
  "投递简历",
  "个人简历",
  "寻合伙人",
];

export function scoreLead(lead: RawLead): number {
  let score = 40; // 基础分

  const text = `${lead.title} ${lead.description ?? ""}`.toLowerCase();

  // 意向关键词加分
  for (const kw of INTENT_KEYWORDS) {
    if (text.includes(kw.toLowerCase())) {
      score += 6;
      // "急" 和 "长期" 等关键词额外加分
      if (kw === "急" || kw === "长期" || kw === "合作") {
        score += 4;
      }
    }
  }

  // 负向关键词减分（防范个人求职等非采购类线索）
  for (const kw of NEGATIVE_KEYWORDS) {
    if (text.includes(kw.toLowerCase())) {
      score -= 25;
    }
  }

  // 预算越高越有价值（最多 +20）
  if (typeof lead.budget === "number" && lead.budget > 0) {
    score += Math.min(20, Math.floor(lead.budget / 5000) * 4);
  }

  // 发布越新越优先（24 小时内 +15，48 小时内 +10，一周内 +5）
  if (lead.publishedAt) {
    const ageHours = (Date.now() - new Date(lead.publishedAt).getTime()) / (1000 * 60 * 60);
    if (ageHours <= 24) score += 15;
    else if (ageHours <= 48) score += 10;
    else if (ageHours <= 24 * 7) score += 5;
  }

  // 有公开联系人渠道，触达更容易
  if (lead.contactName) score += 5;

  return Math.max(0, Math.min(100, score));
}
