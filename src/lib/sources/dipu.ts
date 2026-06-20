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
  {
    externalId: "dipu-7004",
    title: "大湾区科创投融资对接会 · 现场沟通：智能硬件 ERP 系统系统集成",
    description: "大湾区科创对接会现场与一家智能芯片研发初创企业创始人深度沟通。对方希望近期上线一套能够打通物料仓储与财务结算的 ERP 系统，预算 20 万左右，支持定制开发。",
    category: "企业软件",
    customerType: "线下活动-现场对接",
    location: "深圳",
    budget: 200000,
    contactName: "芯片研发陈博士",
    contactChannel: "现场名片交换",
    url: undefined,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
    raw: { event: "大湾区科创对接会 2026", booth: "D08展台", followUp: "定制系统架构设计并报价" },
  },
  {
    externalId: "dipu-7005",
    title: "跨境电商博览会 · 展位咨询：海外仓系统与物流接口对接",
    description: "跨境博览会我司展位前主动咨询的物流货代公司负责人。对方计划在欧美自建海外仓，需要一套支持多平台订单同步的仓储管理系统，并打通主流物流服务商 API，预算约 5 万。",
    category: "软件开发",
    customerType: "线下活动-现场对接",
    location: "广州",
    budget: 50000,
    contactName: "国际物流张总",
    contactChannel: "现场名片交换",
    url: undefined,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
    raw: { event: "跨境电商博览会 2026", booth: "C24展位", followUp: "周一发送系统Demo及基础报价单" },
  },
  {
    externalId: "dipu-7006",
    title: "科技园孵化器开放日 · 现场交流：财税筹划与高新企业申报",
    description: "在科技园入驻企业交流沙龙上，与一家刚入驻的智能芯片设计企业负责人交谈。对方需要全套的代理记账、劳动合同合规指导，以及明年的高新企业税收筹划与政府补贴申报指导服务。",
    category: "专业服务",
    customerType: "线下活动-现场对接",
    location: "杭州",
    budget: 15000,
    contactName: "芯片公司联合创始人",
    contactChannel: "现场互加微信",
    url: undefined,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 36),
    raw: { event: "滨江科技园开放日", booth: "交流沙龙", followUp: "发财务代理及筹划申报的组合报价方案" },
  },
  {
    externalId: "dipu-7007",
    title: "餐饮加盟博览会 · 现场沟通：多门店收银与会员结算一体化",
    description: "餐饮博览会现场咨询的连锁茶饮品牌老板，目前在华南有 5 家直营店，计划下半年放开加盟。需要一套支持加盟商进销存、总部结算分配的收银与会员营销一体化系统，预算 3 万左右。",
    category: "企业软件",
    customerType: "线下活动-现场对接",
    location: "东莞",
    budget: 30000,
    contactName: "茶饮品牌主理人",
    contactChannel: "现场互加微信",
    url: undefined,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
    raw: { event: "餐饮加盟博览会", booth: "现场交流", followUp: "发送连锁收银软硬件方案及演示链接" },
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
