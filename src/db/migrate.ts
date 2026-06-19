import { sql } from "drizzle-orm";
import { db } from "./client";

/**
 * 幂等建表 SQL。便于在 Vercel 上通过 /api/setup 一键初始化，
 * 无需在部署环境运行 drizzle-kit CLI。
 * 本地开发也可使用 `npm run db:push`。
 */
const STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS sources (
    id SERIAL PRIMARY KEY,
    key VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    type VARCHAR(32) NOT NULL,
    segment TEXT NOT NULL,
    description TEXT,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS leads (
    id SERIAL PRIMARY KEY,
    source_key VARCHAR(64) NOT NULL,
    external_id VARCHAR(191) NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    category VARCHAR(128),
    customer_type VARCHAR(64),
    location VARCHAR(128),
    budget INTEGER,
    contact_name VARCHAR(128),
    contact_channel VARCHAR(128),
    url TEXT,
    raw JSONB,
    score INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL DEFAULT 'new',
    published_at TIMESTAMPTZ,
    fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    notes TEXT,
    status_history JSONB
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS leads_source_external_unique
    ON leads (source_key, external_id)`,
  `CREATE INDEX IF NOT EXISTS leads_source_key_idx ON leads (source_key)`,
  `CREATE INDEX IF NOT EXISTS leads_status_idx ON leads (status)`,
  `CREATE INDEX IF NOT EXISTS leads_score_idx ON leads (score)`,
  `CREATE TABLE IF NOT EXISTS sync_runs (
    id SERIAL PRIMARY KEY,
    source_key VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL,
    fetched INTEGER NOT NULL DEFAULT 0,
    inserted INTEGER NOT NULL DEFAULT 0,
    updated INTEGER NOT NULL DEFAULT 0,
    message TEXT,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    finished_at TIMESTAMPTZ
  )`,
  `ALTER TABLE leads ADD COLUMN IF NOT EXISTS notes TEXT`,
  `ALTER TABLE leads ADD COLUMN IF NOT EXISTS status_history JSONB`,
  // 杠杆 1：首响计时 + 跟进节奏
  `ALTER TABLE leads ADD COLUMN IF NOT EXISTS first_responded_at TIMESTAMPTZ`,
  `ALTER TABLE leads ADD COLUMN IF NOT EXISTS next_action_at TIMESTAMPTZ`,
  `CREATE INDEX IF NOT EXISTS leads_next_action_idx ON leads (next_action_at)`,
  // 杠杆 2：话术 / 素材库 (Playbook)
  `CREATE TABLE IF NOT EXISTS playbooks (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(128) NOT NULL UNIQUE,
    source_key VARCHAR(64),
    type VARCHAR(32) NOT NULL,
    title VARCHAR(256) NOT NULL,
    content TEXT NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS playbooks_source_key_idx ON playbooks (source_key)`,
];

export async function ensureSchema(): Promise<void> {
  for (const stmt of STATEMENTS) {
    await db.execute(sql.raw(stmt));
  }
}
