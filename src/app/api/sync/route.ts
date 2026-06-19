import { NextResponse } from "next/server";
import { ingestAll, ingestSource } from "@/lib/ingest";
import { requireAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * 触发数据源同步。
 * 用法：
 *   POST /api/sync                  同步全部数据源
 *   POST /api/sync?source=zhubajie  仅同步指定数据源
 *   可选 ?keyword=xxx 传入搜索关键词
 * Header: Authorization: Bearer <SYNC_SECRET>
 */
export async function POST(req: Request) {
  const denied = requireAuth(req);
  if (denied) return denied;

  const url = new URL(req.url);
  const source = url.searchParams.get("source") ?? undefined;
  const keyword = url.searchParams.get("keyword") ?? undefined;

  try {
    const results = source
      ? [await ingestSource(source, { keyword })]
      : await ingestAll({ keyword });
    return NextResponse.json({ ok: true, results });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

// 允许通过 GET 触发（方便 Vercel Cron 调用）
export async function GET(req: Request) {
  return POST(req);
}
