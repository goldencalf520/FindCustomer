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

export const SOURCE_TYPE_LABELS: Record<string, string> = {
  recruiting: "招聘",
  outsourcing: "外包众包",
  secondhand: "二手交易",
  other: "其他",
};

export function scoreColor(score: number): string {
  if (score >= 70) return "text-red-600";
  if (score >= 55) return "text-amber-600";
  return "text-gray-500";
}
