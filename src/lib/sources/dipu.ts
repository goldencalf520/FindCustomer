import type { FetchOptions, RawLead, SourceAdapter } from "./types";

/**
 * 地推 / 线下活动 适配器
 * 面向客户群体：在行业活动、展会、沙龙等线下场景现场沟通、互加联系方式后建立联系的潜在客户。
 *
 * 与线上抓取类适配器不同，地推线索通常来自**人工录入**或活动名单导入，
 * 因此这里的 fetch 返回的是「现场登记线索」的示例数据。真实使用时建议：
 *   - 提供表单 / CSV 导入活动现场收集到的联系人（需取得对方同意，遵守 PIPL）；
 *   - externalId 用「活动标识 + 现场编号」保证去重，例如 "expo2026-018"。
 */

const SAMPLE: RawLead[] = [
  {
    externalId: "dipu-7001",
    title: "AI 创业沙龙 · 现场沟通：餐饮 SaaS 老板",
    description:
      "在 AI 创业沙龙现场交流，对方经营连锁餐饮，想做会员小程序与数据看板，已互加微信，意向明确，约定下周详谈。",
    category: "软件开发",
    customerType: "线下活动-现场对接",
    location: "上海",
    budget: 60000,
    contactName: "餐饮连锁王总",
    contactChannel: "现场互加微信",
    url: undefined,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
    raw: { event: "AI 创业沙龙 2026", booth: "现场交流", followUp: "下周详谈" },
  },
  {
    externalId: "dipu-7002",
    title: "行业展会 · 展位咨询：制造业数字化转型",
    description:
      "展会展位前主动咨询的制造业客户，想做生产管理系统与数据采集，留了名片，是长期合作型潜在客户。",
    category: "企业软件",
    customerType: "线下活动-现场对接",
    location: "苏州",
    budget: 120000,
    contactName: "制造企业刘经理",
    contactChannel: "现场名片交换",
    url: undefined,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 28),
    raw: { event: "智能制造展 2026", booth: "B12", followUp: "寄送方案" },
  },
  {
    externalId: "dipu-7003",
    title: "高校路演 · 现场沟通：校园品牌推广合作",
    description:
      "校园路演活动中与社团负责人沟通，对方希望为新消费品牌做校园地推与活动合作，预算有限但可批量复制。",
    category: "营销推广",
    customerType: "线下活动-现场对接",
    location: "武汉",
    budget: 8000,
    contactName: "校园社团负责人",
    contactChannel: "现场互加微信",
    url: undefined,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 70),
    raw: { event: "高校品牌路演", booth: "现场交流", followUp: "发合作方案" },
  },
];

export const dipuAdapter: SourceAdapter = {
  key: "dipu",
  name: "地推/线下活动",
  type: "offline",
  segment:
    "在展会、沙龙、路演等线下活动现场沟通、互加联系方式建立联系的潜在客户。",
  description:
    "地推渠道，记录参加活动现场沟通、交换名片/互加微信后建立联系的线索，支持后续跟进与转化统计。",

  async fetch(options?: FetchOptions): Promise<RawLead[]> {
    // ── 真实接入扩展点 ───────────────────────────────────────────
    // 地推线索一般来自人工录入或活动名单导入，可在此读取现场收集的联系人
    // （务必取得对方同意，遵守《个人信息保护法》，不要存储未授权的隐私信息）。
    // ─────────────────────────────────────────────────────────────
    return applyFilter(SAMPLE, options);
  },
};

function applyFilter(leads: RawLead[], options?: FetchOptions): RawLead[] {
  let result = leads;
  if (options?.keyword) {
    const kw = options.keyword.toLowerCase();
    result = result.filter(
      (l) =>
        l.title.toLowerCase().includes(kw) ||
        (l.description ?? "").toLowerCase().includes(kw)
    );
  }
  if (options?.limit) result = result.slice(0, options.limit);
  return result;
}
