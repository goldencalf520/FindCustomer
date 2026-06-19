import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL 未配置。请在 .env.local 或 Vercel 环境变量中设置 Neon 连接串。"
  );
}

const sql = neon(databaseUrl);

export const db = drizzle(sql, { schema });
export { schema };
