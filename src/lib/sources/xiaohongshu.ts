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
  {
    externalId: "xhs-5004",
    title: "评论区咨询：求推荐大理靠谱的户外婚礼策划工作室",
    description: "用户在『大理草坪目的地婚礼』笔记下评论，计划今年 10 月在大理举办 50 人规模的草坪婚礼，求推荐性价比高、懂审美的本地工作室，预算 5 万以内，急需方案对比。",
    category: "活动策划",
    customerType: "需求方-内容咨询",
    location: "大理",
    budget: 50000,
    contactName: "备婚新娘晴子",
    contactChannel: "小红书私信",
    url: "https://www.xiaohongshu.com/explore/example5004",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
  },
  {
    externalId: "xhs-5005",
    title: "私信咨询：儿童摄影工作室加盟加盟与选址指导服务",
    description: "用户私信咨询摄影品牌主理人，表示自己准备在二线城市商场内开一家儿童摄影加盟店，寻求总部的完整合作模式、招商手册以及开店选址的专业指导服务，意向度较高。",
    category: "专业服务",
    customerType: "需求方-内容咨询",
    location: "南京",
    budget: 80000,
    contactName: "创业宝妈林女士",
    contactChannel: "小红书私信",
    url: "https://www.xiaohongshu.com/explore/example5005",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 16),
  },
  {
    externalId: "xhs-5006",
    title: "评论咨询：想做个人 IP 陪跑与短视频账号定位",
    description: "用户在自媒体干货笔记下留言并私信，个人为某大厂产品经理，想打造职场成长类的个人 IP 账号。目前遇到了选题枯竭和涨粉瓶颈，想找专业陪跑老师做一对一定位与脚本梳理。",
    category: "营销推广",
    customerType: "需求方-内容咨询",
    location: "深圳",
    budget: 15000,
    contactName: "大厂PM小杨",
    contactChannel: "小红书私信",
    url: "https://www.xiaohongshu.com/explore/example5006",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 30),
  },
  {
    externalId: "xhs-5007",
    title: "笔记求推荐：实体咖啡馆线上引流与本地生活代运营",
    description: "发布求助笔记，在成都经营一家独立咖啡馆加烘焙店。希望能通过大众点评和小红书等平台做本地生活代运营、KOL/KOC 探店探店推广，以提升线下到店客流量与外卖单量。",
    category: "营销推广",
    customerType: "需求方-内容咨询",
    location: "成都",
    budget: 25000,
    contactName: "咖啡馆主理人",
    contactChannel: "小红书私信",
    url: "https://www.xiaohongshu.com/explore/example5007",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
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
