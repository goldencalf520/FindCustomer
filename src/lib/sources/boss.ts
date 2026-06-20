import type { FetchOptions, RawLead, SourceAdapter } from "./types";

/**
 * BOSS 直聘 适配器
 * 面向客户群体：在平台发布职位的招聘方（企业 HR / 老板）——他们是潜在客户，
 * 例如可向其推销招聘外包、RPO、人力服务等。
 */

const SAMPLE: RawLead[] = [
  {
    externalId: "boss-2001",
    title: "某互联网公司招聘前端工程师（含招聘需求）",
    description:
      "A 轮创业公司急招 3 名前端，团队扩张中，HR 希望尽快补齐技术岗位，存在招聘服务采购机会。",
    category: "招聘-技术岗",
    customerType: "招聘方",
    location: "北京",
    budget: null as unknown as number,
    contactName: "某科技 HR",
    contactChannel: "平台沟通",
    url: "https://www.zhipin.com/job_detail/example2001.html",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
  },
  {
    externalId: "boss-2002",
    title: "连锁餐饮品牌大量招聘门店店长 / 储备干部",
    description: "全国扩张期，单月招聘需求 50+ 岗位，适合提供蓝领招聘 / RPO 服务。",
    category: "招聘-运营岗",
    customerType: "招聘方",
    location: "广州",
    budget: null as unknown as number,
    contactName: "餐饮品牌招聘负责人",
    contactChannel: "平台沟通",
    url: "https://www.zhipin.com/job_detail/example2002.html",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 20),
  },
  {
    externalId: "boss-2003",
    title: "智能制造企业招聘自动化工程师",
    description: "工厂数字化升级，长期有技术岗位招聘需求，可对接技术外包与人才派遣。",
    category: "招聘-技术岗",
    customerType: "招聘方",
    location: "苏州",
    budget: null as unknown as number,
    contactName: "制造企业 HRD",
    contactChannel: "平台沟通",
    url: "https://www.zhipin.com/job_detail/example2003.html",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 60),
  },
  {
    externalId: "boss-2004",
    title: "AI 算法与深度学习工程师招聘",
    description: "天使轮人工智能初创团队，急招 2 名 NLP/CV 算法工程师，自行招聘困难，寻求中高端猎头或 RPO 快速补齐核心团队。",
    category: "招聘-技术岗",
    customerType: "招聘方",
    location: "深圳",
    budget: null as unknown as number,
    contactName: "创始人李博士",
    contactChannel: "平台沟通",
    url: "https://www.zhipin.com/job_detail/example2004.html",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 8),
  },
  {
    externalId: "boss-2005",
    title: "新零售连锁集团全国大量招聘门店导购与促销员",
    description: "新季度计划在华东和华南增开 80 家智慧直营店，单月基础员工流转需求达 200+，亟需引入大型灵活用工或蓝领 RPO 机构代招代管。",
    category: "招聘-销售岗",
    customerType: "招聘方",
    location: "上海",
    budget: null as unknown as number,
    contactName: "零售集团 HRD 张总",
    contactChannel: "平台沟通",
    url: "https://www.zhipin.com/job_detail/example2005.html",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 18),
  },
  {
    externalId: "boss-2006",
    title: "跨境电商运营主管及多语种海外客服招聘",
    description: "面向欧美与东南亚市场，需要招募熟悉 Amazon 规则的运营主管以及英语/泰语熟练的海外客服团队，急需海外人才派遣或客服外包服务。",
    category: "招聘-运营岗",
    customerType: "招聘方",
    location: "杭州",
    budget: null as unknown as number,
    contactName: "跨境电商运营总监",
    contactChannel: "平台沟通",
    url: "https://www.zhipin.com/job_detail/example2006.html",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 32),
  },
  {
    externalId: "boss-2007",
    title: "知名金融科技公司招聘资深 Java 风控架构师",
    description: "主营消费金融业务，因系统架构升级升级，年薪百万级招聘 Java 架构师，要求有高并发与量化风控经验，寻找具备金融背景的猎头服务商合作。",
    category: "招聘-技术岗",
    customerType: "招聘方",
    location: "北京",
    budget: null as unknown as number,
    contactName: "金融科技招聘BP",
    contactChannel: "平台沟通",
    url: "https://www.zhipin.com/job_detail/example2007.html",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 54),
  },
];

export const bossAdapter: SourceAdapter = {
  key: "boss",
  name: "BOSS 直聘",
  type: "recruiting",
  segment: "发布职位的招聘方（企业 HR / 创始人），是招聘服务、RPO、人力外包的潜在客户。",
  description: "招聘平台，企业在此发布职位，可从招聘需求中识别有人力服务采购意向的客户。",

  async fetch(options?: FetchOptions): Promise<RawLead[]> {
    // ── 真实接入扩展点 ───────────────────────────────────────────
    // 在此实现对 BOSS 直聘公开职位列表的合规获取。
    // 仅处理公开的招聘信息，避免抓取求职者个人隐私数据。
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
