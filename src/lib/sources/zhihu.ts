import type { FetchOptions, RawLead, SourceAdapter } from "./types";

/**
 * 知乎 适配器
 * 面向客户群体：在知乎提问 / 回答评论中表达采购或合作需求的潜在客户。
 * 线上内容获客渠道，偏 B 端与专业服务决策，可结合转化率衡量效果。
 */

const SAMPLE: RawLead[] = [
  {
    externalId: "zh-6001",
    title: "提问：中小企业 SaaS 选型，求推荐 CRM 系统",
    description:
      "公司销售团队 30 人，在知乎提问求推荐适合中小企业的 CRM，明确预算采购意向，是 B 端软件潜在客户。",
    category: "企业软件",
    customerType: "需求方-内容咨询",
    location: "深圳",
    budget: 50000,
    contactName: "运营负责人",
    contactChannel: "知乎私信",
    url: "https://www.zhihu.com/question/example6001",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 8),
  },
  {
    externalId: "zh-6002",
    title: "回答评论：寻找数据分析外包团队长期合作",
    description:
      "在数据分析话题下评论，公司缺数据团队，希望找外包长期合作搭建报表与看板，决策周期适中。",
    category: "软件开发",
    customerType: "需求方-内容咨询",
    location: "北京",
    budget: 40000,
    contactName: "增长团队Leader",
    contactChannel: "知乎私信",
    url: "https://www.zhihu.com/question/example6002",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 36),
  },
  {
    externalId: "zh-6003",
    title: "提问：品牌出海，找海外营销代运营服务商",
    description:
      "跨境电商品牌在知乎提问求推荐海外社媒代运营服务商，预算充足，是采购合作的高意向客户。",
    category: "营销推广",
    customerType: "需求方-内容咨询",
    location: "广州",
    budget: 80000,
    contactName: "出海品牌负责人",
    contactChannel: "知乎私信",
    url: "https://www.zhihu.com/question/example6003",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 60),
  },
  {
    externalId: "zh-6004",
    title: "提问：医疗器械公司要做数字化合规质量管理系统系统开发",
    description: "用户在『医疗器械 QMS 系统』话题下提问：公司处于发展期，急需过质量合规体系审计，计划定制开发一套内部合规质量管理系统，预算 10 万左右，求有相关合规开发案例的团队推荐。",
    category: "软件开发",
    customerType: "需求方-内容咨询",
    location: "苏州",
    budget: 100000,
    contactName: "医疗企业质量负责人",
    contactChannel: "知乎私信",
    url: "https://www.zhihu.com/question/example6004",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
  },
  {
    externalId: "zh-6005",
    title: "评论咨询：多渠道广告投放，如何搭建全链路归因数据看板看板？",
    description: "用户在『全渠道数据分析归因』专业回答下评论：目前公司在抖音、小红书、微信等渠道同时做投放，数据零散。希望能找到专业团队，协助把各渠道 API 打通，在 QuickBI 或自建系统中搭建一套实时的链路归因看板。",
    category: "专业服务",
    customerType: "需求方-内容咨询",
    location: "上海",
    budget: 45000,
    contactName: "市场投放负责人",
    contactChannel: "知乎私信",
    url: "https://www.zhihu.com/question/example6005",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
  },
  {
    externalId: "zh-6006",
    title: "提问：初创公司寻找靠谱的人力资源外包（HRO）服务",
    description: "公司刚完成 Pre-A 轮融资，业务快速扩张，但目前没有全职 HR 团队。希望能寻找一家提供五险一金代缴、基础人事代办及劳动合同合规咨询的 HRO 服务商，要求在深圳本地有成熟服务经验。",
    category: "企业软件",
    customerType: "需求方-内容咨询",
    location: "深圳",
    budget: 25000,
    contactName: "初创合伙人林总",
    contactChannel: "知乎私信",
    url: "https://www.zhihu.com/question/example6006",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
  },
  {
    externalId: "zh-6007",
    title: "提问：传统机械加工厂数字化升级，求 MES 车间看板看板服务商",
    description: "我们在宁波经营一家中型精密零件加工厂。希望能引入简易的 MES 系统以及车间大屏看板，展示设备实时稼动率、订单排产进度。求做过传统制造数字化方案、支持现场考察的服务商详谈。",
    category: "软件开发",
    customerType: "需求方-内容咨询",
    location: "宁波",
    budget: 85000,
    contactName: "精密制造车间主任",
    contactChannel: "知乎私信",
    url: "https://www.zhihu.com/question/example6007",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 72),
  },
];

export const zhihuAdapter: SourceAdapter = {
  key: "zhihu",
  name: "知乎",
  type: "social",
  segment:
    "在知乎提问 / 评论中表达采购或合作需求的潜在客户，偏 B 端与专业服务决策。",
  description:
    "知乎问答社区，通过专业内容与问答触达 B 端决策型客户，可用转化率衡量内容获客效果。",

  async fetch(options?: FetchOptions): Promise<RawLead[]> {
    // ── 真实接入扩展点 ───────────────────────────────────────────
    // 在此实现对知乎公开问答/评论的合规获取（官方开放接口 / 授权数据），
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
