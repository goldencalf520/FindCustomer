/** 状态、类型等的中文展示标签与样式。 */

export const STATUS_LABELS: Record<string, string> = {
  new: "新线索",
  contacted: "已联系",
  qualified: "已确认意向",
  converted: "已成交",
  archived: "已归档",
};

export const STATUS_ORDER = [
  "new",
  "contacted",
  "qualified",
  "converted",
  "archived",
];

export const STATUS_STYLES: Record<string, string> = {
  new: "bg-blue-100 text-blue-700",
  contacted: "bg-amber-100 text-amber-700",
  qualified: "bg-purple-100 text-purple-700",
  converted: "bg-green-100 text-green-700",
  archived: "bg-gray-100 text-gray-500",
};

/** 渠道 key → 中文名（看板、卡片、详情页、素材库统一引用）。 */
export const SOURCE_NAMES: Record<string, string> = {
  zhubajie: "猪八戒",
  boss: "BOSS 直聘",
  xianyu: "闲鱼",
  xiaohongshu: "小红书",
  zhihu: "知乎",
  dipu: "地推/线下",
};

export const SOURCE_TYPE_LABELS: Record<string, string> = {
  recruiting: "招聘",
  outsourcing: "外包众包",
  secondhand: "二手交易",
  social: "线上平台",
  offline: "地推/线下",
  other: "其他",
};

/** 话术/素材库类型标签与样式。 */
export const PLAYBOOK_TYPE_LABELS: Record<string, string> = {
  script: "话术",
  case: "客户案例",
  hook: "引流钩子",
};

export const PLAYBOOK_TYPE_STYLES: Record<string, string> = {
  script: "bg-blue-50 text-blue-700 border-blue-100",
  case: "bg-purple-50 text-purple-700 border-purple-100",
  hook: "bg-amber-50 text-amber-700 border-amber-100",
};

export const PLAYBOOK_TYPE_ORDER = ["script", "hook", "case"];

export function scoreColor(score: number): string {
  if (score >= 70) return "text-red-600";
  if (score >= 55) return "text-amber-600";
  return "text-gray-500";
}
