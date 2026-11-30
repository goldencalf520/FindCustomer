import { config } from "dotenv";

// 加载环境变量（本地开发使用 .env.local，部署环境使用系统环境变量）
config({ path: ".env.local" });
config();

async function main() {
  if (!process.env.DATABASE_URL) {
    console.warn("⚠️ 警告: 未检测到 DATABASE_URL 环境变量，跳过数据库自动初始化。");
    return;
  }

  console.log("🚀 构建期自动初始化数据库（表结构 + 数据源元信息 + 内置话术库）...");
  // 动态导入以防在没有 DATABASE_URL 时，导入 client.ts 抛出异常导致构建失败
  const { initializeDatabase } = await import("./init");
  await initializeDatabase();
  console.log("✅ 数据库自动初始化已完成！");
}

main().catch((err) => {
  console.error("❌ 数据库自动初始化失败:", err);
  process.exit(1);
});
