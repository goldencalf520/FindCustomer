import type { FetchOptions, RawLead, SourceAdapter } from "./types";

/**
 * 闲鱼 适配器
 * 面向客户群体：发布二手 / 闲置商品的卖家，以及求购信息的买家。
 * 可用于按商品类别挖掘特定品类的供需双方客户。
 */

const SAMPLE: RawLead[] = [
  {
    externalId: "xy-3001",
    title: "全新未拆封 iPhone 出售（多台）",
    description: "渠道货源，长期出二手及全新数码，疑似商家卖家，可对接批量供货合作。",
    category: "二手数码",
    customerType: "卖家",
    location: "深圳",
    budget: 4500,
    contactName: "数码闲置小铺",
    contactChannel: "闲鱼私信",
    url: "https://www.goofish.com/item/example3001",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
  },
  {
    externalId: "xy-3002",
    title: "求购二手办公家具（工位 + 会议桌）",
    description: "新办公室装修，求购一批二手工位与会议桌，预算有限，是办公采购潜在客户。",
    category: "二手家具",
    customerType: "买家",
    location: "杭州",
    budget: 6000,
    contactName: "创业小李",
    contactChannel: "闲鱼私信",
    url: "https://www.goofish.com/item/example3002",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
  },
  {
    externalId: "xy-3003",
    title: "出售自有品牌服装库存（一手货源）",
    description: "服装厂尾货清仓，长期供货，适合二级分销 / 直播带货客户对接。",
    category: "二手服饰",
    customerType: "卖家",
    location: "广州",
    budget: 20,
    contactName: "广州服装批发",
    contactChannel: "闲鱼私信",
    url: "https://www.goofish.com/item/example3003",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 40),
  },
  {
    externalId: "xy-3004",
    title: "求购二手单反 / 微单相机一台",
    description: "学生学习摄影，求购入门级二手相机，预算 3000 以内。",
    category: "二手数码",
    customerType: "买家",
    location: "武汉",
    budget: 3000,
    contactName: "摄影入门生",
    contactChannel: "闲鱼私信",
    url: "https://www.goofish.com/item/example3004",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 70),
  },
  {
    externalId: "xy-3005",
    title: "某破产网吧整体清仓 50 台高配吃鸡电脑主机",
    description: "因网吧停业，现整体低价打包转让 50 台电竞主机加显示器，配置均为 i7+RTX3060 级别，暂不零售。寻求能整体打包吃下的数码渠道商合作，支持现场验货。",
    category: "二手数码",
    customerType: "卖家",
    location: "成都",
    budget: 110000,
    contactName: "网吧刘老板",
    contactChannel: "闲鱼私信",
    url: "https://www.goofish.com/item/example3005",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 10),
  },
  {
    externalId: "xy-3006",
    title: "急求购大量企业年会伴手礼与员工福利定制礼品",
    description: "公司筹备年会活动，需要采购一批精美伴手礼与定制化员工福利（暖手宝、保温杯等套装），数量约 120 套。预算每套在 100-150 元左右，急需资质齐全的礼品商或批发商接单，能开专票优先。",
    category: "二手百货",
    customerType: "买家",
    location: "上海",
    budget: 15000,
    contactName: "行政采购小王",
    contactChannel: "闲鱼私信",
    url: "https://www.goofish.com/item/example3006",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 22),
  },
  {
    externalId: "xy-3007",
    title: "长期低价处理跨境电商爆款滞销尾货库存",
    description: "跨境电商海外仓退回及国内多余库存，包括智能家居、车载配件、时尚小百货等，种类多、质量好，因资金周转低价按吨或按箱清仓，寻求专业的尾货回收渠道、直播带货货源方长期合作。",
    category: "二手百货",
    customerType: "卖家",
    location: "义乌",
    budget: 20000,
    contactName: "跨境电商尾货清仓",
    contactChannel: "闲鱼私信",
    url: "https://www.goofish.com/item/example3007",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 45),
  },
  {
    externalId: "xy-3008",
    title: "滨江创意办公场地转租，带全套二手办公家具",
    description: "因业务调整搬迁，急转租一处位于滨江的 350㎡ 精装写字楼房间。内含可供 40 人使用的办公桌椅、会议桌、投影仪等家具，可折价打包打包留下，租期还有 10 个月，适合初创团队即入即开工。",
    category: "二手家具",
    customerType: "卖家",
    location: "杭州",
    budget: 8000,
    contactName: "某科技行政总监",
    contactChannel: "闲鱼私信",
    url: "https://www.goofish.com/item/example3008",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 72),
  },
];

export const xianyuAdapter: SourceAdapter = {
  key: "xianyu",
  name: "闲鱼",
  type: "secondhand",
  segment: "二手/闲置商品的卖家与求购买家，可按品类挖掘供需双方客户。",
  description: "二手交易平台，按商品类别获取供需信息，识别商家卖家与采购买家。",

  async fetch(options?: FetchOptions): Promise<RawLead[]> {
    // ── 真实接入扩展点 ───────────────────────────────────────────
    // 在此实现对闲鱼公开商品列表的合规获取（按类别 / 关键词）。
    // 仅处理公开商品信息，避免抓取用户隐私数据。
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
