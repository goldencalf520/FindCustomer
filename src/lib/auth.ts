import { NextResponse } from "next/server";

/**
 * 简单的 Bearer Token 校验，保护 setup / sync 等写操作接口。
 * 令牌通过环境变量 SYNC_SECRET 配置。
 * 若未配置 SYNC_SECRET，则放行（便于本地开发），但生产环境务必配置。
 */
export function requireAuth(req: Request): NextResponse | null {
  const secret = process.env.SYNC_SECRET;
  if (!secret) return null;

  const header = req.headers.get("authorization") ?? "";
  const token = header.replace(/^Bearer\s+/i, "").trim();
  const url = new URL(req.url);
  const queryToken = url.searchParams.get("token");

  if (token === secret || queryToken === secret) return null;

  return NextResponse.json({ ok: false, error: "未授权" }, { status: 401 });
}
