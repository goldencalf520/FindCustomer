import { NextResponse } from "next/server";
import { getLead, markFirstResponse, setNextAction } from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * 更新线索的跟进信息（首响计时 + 跟进节奏）。
 * body: { firstResponded?: true, nextActionAt?: string | null }
 *   - firstResponded=true：标记已首次响应（仅在尚未首响时生效）
 *   - nextActionAt：ISO 时间字符串设置下次跟进时间；null 清除
 */
export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ ok: false, error: "无效 ID" }, { status: 400 });
  }

  let body: { firstResponded?: boolean; nextActionAt?: string | null };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "无效请求体" }, { status: 400 });
  }

  const lead = await getLead(id);
  if (!lead) {
    return NextResponse.json({ ok: false, error: "线索不存在" }, { status: 404 });
  }

  if (body.firstResponded === true) {
    await markFirstResponse(id);
  }

  if ("nextActionAt" in body) {
    if (body.nextActionAt === null || body.nextActionAt === "") {
      await setNextAction(id, null);
    } else {
      const at = new Date(body.nextActionAt as string);
      if (Number.isNaN(at.getTime())) {
        return NextResponse.json(
          { ok: false, error: "nextActionAt 时间格式无效" },
          { status: 400 }
        );
      }
      await setNextAction(id, at);
    }
  }

  return NextResponse.json({ ok: true });
}
