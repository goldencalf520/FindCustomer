/**
 * 数据源适配器接口
 * ------------------------------------------------------------------
 * 每个外部平台（猪八戒、BOSS 直聘、闲鱼 ...）实现一个 SourceAdapter。
 * 平台核心只依赖该接口，新增渠道 = 新增一个 adapter 并在 registry 注册。
 *
 * fetch() 返回标准化后的线索数组（RawLead），由 ingest 服务统一入库去重。
 *
 * 合规说明：示例适配器返回的是内置 Mock 数据。接入真实数据时请在
 * fetch() 内实现，并务必遵守各平台的用户协议、robots 规则以及
 * 《个人信息保护法》等法律法规——不要抓取或存储用户的隐私敏感信息。
 */

export type SourceType =
  | "recruiting"
  | "outsourcing"
  | "secondhand"
  // 线上内容/社交平台（小红书、知乎等），通过内容获客并衡量转化率
  | "social"
  // 地推/线下活动，参加活动现场沟通、建立联系后录入的线索
  | "offline"
  | "other";

/** 适配器抓取/导入后产出的标准化线索 */
export interface RawLead {
  /** 外部平台上的原始 ID，用于去重（同一 source 下唯一） */
  externalId: string;
  title: string;
  description?: string;
  category?: string;
  /** 客户群体类型，例如 "需求方-寻找外包" / "招聘方" / "卖家" */
  customerType?: string;
  location?: string;
  /** 预算 / 价格（单位：元） */
  budget?: number;
  /** 公开可见的联系人昵称 */
  contactName?: string;
  /** 联系方式渠道说明（非隐私数据），例如 "站内私信" */
  contactChannel?: string;
  url?: string;
  publishedAt?: Date;
  /** 原始数据，便于扩展 */
  raw?: Record<string, unknown>;
}

export interface FetchOptions {
  /** 关键词过滤（真实适配器可用于搜索） */
  keyword?: string;
  /** 期望返回的最大条数 */
  limit?: number;
}

export interface SourceAdapter {
  /** 唯一标识，例如 "zhubajie" */
  key: string;
  /** 展示名称，例如 "猪八戒" */
  name: string;
  type: SourceType;
  /** 该平台主要面向的客户群体描述 */
  segment: string;
  description: string;
  /** 拉取标准化线索 */
  fetch(options?: FetchOptions): Promise<RawLead[]>;
}
