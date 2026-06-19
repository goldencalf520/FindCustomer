import type { FetchOptions, RawLead, SourceAdapter } from "./types";

/**
 * 小红书 适配器
 * 面向客户群体：在小红书通过笔记/评论表达需求或咨询的潜在客户。
 * 线上内容获客渠道，可结合转化率衡量内容带来的成交效果。
 */

const SAMPLE: RawLead[] = [
  {
    externalId: "xhs-5001",
    title: "评论区咨询：装修设计找哪家靠谱？",
    description:
      "在家装笔记下评论，新房 110㎡ 想找设计 + 施工一体，预算 15 万左右，问哪家性价比高，是明确装修采购意向客户。",
    category: "家装设计",
    customerType: "需求方-内容咨询",
    location: "北京",
    budget: 150000,
    contactName: "小满要装修",
    contactChannel: "小红书私信",
    url: "https://www.xiaohongshu.com/explore/example5001",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
  },
  {
    externalId: "xhs-5002",
    title: "私信咨询：企业团建 / 活动策划报价",
    description:
      "公司 50 人团建，看到活动策划笔记后私信咨询报价与流程，希望本月内成行，决策较快。",
    category: "活动策划",
    customerType: "需求方-内容咨询",
    location: "上海",
    budget: 30000,
    contactName: "HR小林",
    contactChannel: "小红书私信",
    url: "https://www.xiaohongshu.com/explore/example5002",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 20),
  },
  {
    externalId: "xhs-5003",
    title: "笔记求推荐：小品牌找代运营做小红书种草",
    description:
      "新消费品牌创始人发笔记求推荐靠谱的小红书代运营团队，希望长期合作做内容种草投放。",
    category: "营销推广",
    customerType: "需求方-内容咨询",
    location: "杭州",
    budget: 20000,
    contactName: "新锐品牌主理人",
    contactChannel: "小红书私信",
    url: "https://www.xiaohongshu.com/explore/example5003",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 55),
  },
];

export const xiaohongshuAdapter: SourceAdapter = {
  key: "xiaohongshu",
  name: "小红书",
  type: "social",
  segment:
    "在小红书通过笔记评论 / 私信表达需求或主动咨询的潜在客户，线上内容获客渠道。",
  description:
    "小红书内容社区，通过笔记种草与评论私信触达有意向的咨询客户，可用转化率衡量内容获客效果。",

  async fetch(options?: FetchOptions): Promise<RawLead[]> {
    // ── 真实接入扩展点 ───────────────────────────────────────────
    // 在此实现对小红书公开内容/评论的合规获取（官方开放接口 / 授权数据），
    // 或对接私信后台导出的咨询线索。仅处理用户主动公开/授权的信息，
    // 遵守平台协议与《个人信息保护法》，不要抓取隐私敏感数据。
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
