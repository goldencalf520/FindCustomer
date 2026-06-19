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
