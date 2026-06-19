import { NextResponse } from "next/server";
import { ensureSchema } from "@/db/migrate";
import { syncSourcesMeta } from "@/lib/ingest";
import { syncPlaybooksMeta } from "@/lib/queries";
import { requireAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * 一键初始化：建表 + 写入数据源元信息。
 * 部署到 Vercel 后调用一次即可，无需在服务器运行 CLI。
 * 用法：POST /api/setup，Header: Authorization: Bearer <SYNC_SECRET>
 */
export async function POST(req: Request) {
  const denied = requireAuth(req);
  if (denied) return denied;

  try {
    await ensureSchema();
    await syncSourcesMeta();
    await syncPlaybooksMeta();
    return NextResponse.json({ ok: true, message: "数据库初始化完成" });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
