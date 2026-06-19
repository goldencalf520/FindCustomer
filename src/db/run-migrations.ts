import { config } from "dotenv";

// 加载环境变量（本地开发使用 .env.local，部署环境使用系统环境变量）
config({ path: ".env.local" });
config();

async function main() {
  if (!process.env.DATABASE_URL) {
    console.warn("⚠️ 警告: 未检测到 DATABASE_URL 环境变量，跳过数据库自动迁移与建表。");
    return;
  }

  console.log("🚀 开始自动执行数据库建表与迁移...");
  // 动态导入以防在没有 DATABASE_URL 时，导入 client.ts 抛出异常导致构建失败
  const { ensureSchema } = await import("./migrate");
  await ensureSchema();
  console.log("✅ 数据库表结构自动创建与迁移已完成！");
}

main().catch((err) => {
  console.error("❌ 数据库迁移失败:", err);
  process.exit(1);
});
