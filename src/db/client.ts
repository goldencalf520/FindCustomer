import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

// 创建底层的 baseDb 实例用于类型推导，如果未定义 databaseUrl，则使用 dummy 函数，防止 neon() 校验连接串格式报错
// 注意：Next.js 会接管全局 fetch 并默认缓存响应。Neon 的 HTTP 驱动底层走 fetch，
// 若不显式禁用缓存，同样的 SQL 会返回首次执行时的旧结果（写入成功后页面仍读不到）。
const sql = databaseUrl
  ? neon(databaseUrl, { fetchOptions: { cache: "no-store" } })
  : (() => {
      throw new Error(
        "DATABASE_URL 未配置。请在 .env.local 或 Vercel 环境变量中设置 Neon 连接串。"
      );
    }) as any;

const baseDb = drizzle(sql, { schema });

export const db: typeof baseDb = (() => {
  if (!databaseUrl) {
    // 返回一个 Proxy，仅在尝试访问数据库操作属性时抛出异常，防止在 `next build` 期间静态导入此文件时崩溃
    return new Proxy({} as any, {
      get(target, prop) {
        if (prop === "then" || prop === "toJSON") return undefined; // 兼容 Promise/JSON 序列化等机制的隐式读取
        throw new Error(
          "DATABASE_URL 未配置。请在 .env.local 或 Vercel 环境变量中设置 Neon 连接串。无法执行数据库操作: " + String(prop)
        );
      }
    }) as any;
  }
  return baseDb;
})();

export { schema };
