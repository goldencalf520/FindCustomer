import { NextResponse } from "next/server";
import { getLead, updateLeadNotes } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ ok: false, error: "无效 ID" }, { status: 400 });
  }

  let body: { notes?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "无效请求体" }, { status: 400 });
  }

  if (typeof body.notes !== "string") {
    return NextResponse.json(
      { ok: false, error: "notes 必须是字符串" },
      { status: 400 }
    );
  }

  const lead = await getLead(id);
  if (!lead) {
    return NextResponse.json({ ok: false, error: "线索不存在" }, { status: 404 });
  }

  await updateLeadNotes(id, body.notes);
  return NextResponse.json({ ok: true });
}
