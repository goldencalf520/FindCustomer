import {
  pgTable,
  serial,
  text,
  varchar,
  timestamp,
  integer,
  jsonb,
  boolean,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

/**
 * 数据源（渠道）：每个外部平台对应一条记录。
 * type 描述平台性质，segment 描述其主要面向的客户群体。
 */
export const sources = pgTable("sources", {
  id: serial("id").primaryKey(),
  // 适配器唯一 key，例如 zhubajie / boss / xianyu
  key: varchar("key", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 128 }).notNull(),
  // recruiting（招聘） | outsourcing（外包众包） | secondhand（二手交易） | other
  type: varchar("type", { length: 32 }).notNull(),
  // 该平台主要面向的客户群体描述
  segment: text("segment").notNull(),
  description: text("description"),
  enabled: boolean("enabled").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * 潜在客源（线索）。来自各数据源适配器抓取/导入的统一标准化结果。
 */
export const leads = pgTable(
  "leads",
  {
    id: serial("id").primaryKey(),
    sourceKey: varchar("source_key", { length: 64 }).notNull(),
    // 外部平台上的原始 ID，用于去重
    externalId: varchar("external_id", { length: 191 }).notNull(),
    title: text("title").notNull(),
    description: text("description"),
    // 商品/职位/需求所属类别，例如 "软件开发" "设计" "二手数码"
    category: varchar("category", { length: 128 }),
    // 客户群体类型，例如 "需求方-寻找外包" "招聘方" "卖家" "买家"
    customerType: varchar("customer_type", { length: 64 }),
    location: varchar("location", { length: 128 }),
    // 预算 / 价格（单位：元），统一存为整数便于排序，可为空
    budget: integer("budget"),
    // 公开可见的联系人昵称（不存储隐私敏感信息）
    contactName: varchar("contact_name", { length: 128 }),
    // 联系方式渠道说明，例如 "站内私信" "平台联系按钮"，避免硬编码个人隐私
    contactChannel: varchar("contact_channel", { length: 128 }),
    url: text("url"),
    // 适配器返回的原始数据，便于后续扩展
    raw: jsonb("raw"),
    // 线索评分 0-100，用于潜在客源排序
    score: integer("score").notNull().default(0),
    // new | contacted | qualified | converted | archived
    status: varchar("status", { length: 32 }).notNull().default("new"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    notes: text("notes"),
    statusHistory: jsonb("status_history"),
    // 首次响应时间：第一次联系/跟进该线索的时刻，用于「首响计时」考核
    firstRespondedAt: timestamp("first_responded_at", { withTimezone: true }),
    // 下次计划跟进时间：跟进节奏 (cadence) 提醒，到期/逾期会在看板高亮
    nextActionAt: timestamp("next_action_at", { withTimezone: true }),
  },
  (table) => ({
    sourceExternalUnique: uniqueIndex("leads_source_external_unique").on(
      table.sourceKey,
      table.externalId
    ),
    sourceKeyIdx: index("leads_source_key_idx").on(table.sourceKey),
    statusIdx: index("leads_status_idx").on(table.status),
    scoreIdx: index("leads_score_idx").on(table.score),
  })
);

/**
 * 同步运行记录：每次触发数据源抓取的结果统计。
 */
export const syncRuns = pgTable("sync_runs", {
  id: serial("id").primaryKey(),
  sourceKey: varchar("source_key", { length: 64 }).notNull(),
  // success | error
  status: varchar("status", { length: 32 }).notNull(),
  fetched: integer("fetched").notNull().default(0),
  inserted: integer("inserted").notNull().default(0),
  updated: integer("updated").notNull().default(0),
  message: text("message"),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
});

/**
 * 话术 / 素材库 (Playbook)：沉淀各渠道的破冰话术、客户案例、引流钩子，
 * 在线索详情页一键取用，帮助把陌生人更快转化为客户。
 */
export const playbooks = pgTable(
  "playbooks",
  {
    id: serial("id").primaryKey(),
    // 稳定标识，用于幂等写入内置默认素材
    slug: varchar("slug", { length: 128 }).notNull().unique(),
    // 关联渠道 key（zhubajie / xiaohongshu ...）；为空表示通用素材
    sourceKey: varchar("source_key", { length: 64 }),
    // script（话术） | case（案例） | hook（引流钩子）
    type: varchar("type", { length: 32 }).notNull(),
    title: varchar("title", { length: 256 }).notNull(),
    content: text("content").notNull(),
    enabled: boolean("enabled").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    playbookSourceKeyIdx: index("playbooks_source_key_idx").on(table.sourceKey),
  })
);

export type Source = typeof sources.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type NewLead = typeof leads.$inferInsert;
export type SyncRun = typeof syncRuns.$inferSelect;
export type Playbook = typeof playbooks.$inferSelect;
export type NewPlaybook = typeof playbooks.$inferInsert;
