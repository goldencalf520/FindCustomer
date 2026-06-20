import type { FetchOptions, RawLead, SourceAdapter } from "./types";

/**
 * 猪八戒（众包服务网）适配器
 * 面向客户群体：发布外包需求的需求方（企业/个人）——他们是潜在客户。
 */

const SAMPLE: RawLead[] = [
  {
    externalId: "zbj-1001",
    title: "招聘小程序开发外包：餐饮门店点单系统",
    description:
      "需要开发一款餐饮点单微信小程序，含扫码点单、会员、优惠券模块，预算可谈，希望两周内启动。",
    category: "软件开发",
    customerType: "需求方-寻找外包",
    location: "上海",
    budget: 30000,
    contactName: "王先生",
    contactChannel: "站内私信",
    url: "https://task.zbj.com/example/1001",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
  },
  {
    externalId: "zbj-1002",
    title: "企业品牌 LOGO 及 VI 设计需求",
    description: "新成立科技公司，需要 LOGO + 基础 VI 一套，要求科技感，有意向长期合作。",
    category: "设计",
    customerType: "需求方-寻找外包",
    location: "深圳",
    budget: 8000,
    contactName: "李女士",
    contactChannel: "站内私信",
    url: "https://task.zbj.com/example/1002",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 30),
  },
  {
    externalId: "zbj-1003",
    title: "公司官网开发 + 一年运维",
    description: "需要响应式企业官网，含 CMS 后台，并希望承接方提供一年运维服务。长期项目。",
    category: "软件开发",
    customerType: "需求方-寻找外包",
    location: "杭州",
    budget: 45000,
    contactName: "赵经理",
    contactChannel: "平台联系按钮",
    url: "https://task.zbj.com/example/1003",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 50),
  },
  {
    externalId: "zbj-1004",
    title: "短视频代运营（抖音 + 视频号）",
    description: "本地连锁美业品牌，寻找长期短视频代运营团队，月度结算。",
    category: "营销推广",
    customerType: "需求方-寻找外包",
    location: "成都",
    budget: 12000,
    contactName: "周店长",
    contactChannel: "站内私信",
    url: "https://task.zbj.com/example/1004",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 80),
  },
  {
    externalId: "zbj-1005",
    title: "外贸独立站全套搭建与海外 SEO 推广",
    description:
      "主营电子配件出口，急需搭建多语言外贸独立站，并做 Google 搜索引擎优化与基础排名提升，要求有外贸建站经验。",
    category: "软件开发",
    customerType: "需求方-寻找外包",
    location: "宁波",
    budget: 35000,
    contactName: "林经理",
    contactChannel: "平台联系按钮",
    url: "https://task.zbj.com/example/1005",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
  },
  {
    externalId: "zbj-1006",
    title: "中小企业信息系统等保二级咨询与安全整改",
    description:
      "公司自研的 B2B 贸易平台需要过等保二级，目前缺少安全合规专业人员，寻找服务商协助编写文档、安全配置并配合测评机构整改。",
    category: "专业服务",
    customerType: "需求方-寻找外包",
    location: "北京",
    budget: 18000,
    contactName: "安全部李工",
    contactChannel: "站内私信",
    url: "https://task.zbj.com/example/1006",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
  },
  {
    externalId: "zbj-1007",
    title: "连锁餐饮品牌全国招商加盟营销方案与代运营",
    description:
      "旗下有 30 家直营门店，计划今年放开招商加盟，急需一套线上引流与品牌招商方案，包括自媒体矩阵运营与线索收集。",
    category: "营销推广",
    customerType: "需求方-寻找外包",
    location: "长沙",
    budget: 60000,
    contactName: "陈总",
    contactChannel: "站内私信",
    url: "https://task.zbj.com/example/1007",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 36),
  },
  {
    externalId: "zbj-1008",
    title: "企业内部知识库 AI 智能助手系统定制",
    description:
      "传统制造企业拥有大量技术手册与规章，希望定制搭建一套本地部署的私有大模型知识库检索系统，支持内部员工问答，保障数据安全。",
    category: "软件开发",
    customerType: "需求方-寻找外包",
    location: "苏州",
    budget: 95000,
    contactName: "刘总监",
    contactChannel: "平台联系按钮",
    url: "https://task.zbj.com/example/1008",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
  },
];

export const zhubajieAdapter: SourceAdapter = {
  key: "zhubajie",
  name: "猪八戒",
  type: "outsourcing",
  segment: "发布外包/众包需求的需求方（企业与个人），是采购服务的潜在客户。",
  description: "众包服务网，企业在此发布外包需求，是寻找 B 端/项目型客户的渠道。",

  async fetch(options?: FetchOptions): Promise<RawLead[]> {
    // ── 真实接入扩展点 ───────────────────────────────────────────
    // 在此实现对猪八戒公开需求列表的合规获取（官方开放接口 / 授权数据）。
    // 请遵守平台协议与法律法规，不要抓取用户隐私信息。
    // 例如：
    //   const res = await fetch("https://api.example/zbj/tasks?kw=" + keyword);
    //   return normalize(await res.json());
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
