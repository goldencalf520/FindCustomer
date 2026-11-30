import { NextResponse } from "next/server";
import { initializeDatabase } from "@/db/init";
import { requireAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * 一键初始化（兜底入口）：建表 + 数据源元信息 + 内置话术库。
 * 正常部署时构建步骤已自动执行同样的初始化，此接口仅用于手动重建。
 * 用法：POST /api/setup，Header: Authorization: Bearer <SYNC_SECRET>
 */
export async function POST(req: Request) {
  const denied = requireAuth(req);
  if (denied) return denied;

  try {
    await initializeDatabase();
    return NextResponse.json({ ok: true, message: "数据库初始化完成" });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
