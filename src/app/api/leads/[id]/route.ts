import { NextResponse } from "next/server";
import { getLead, updateLeadStatus } from "@/lib/queries";

export const dynamic = "force-dynamic";

const VALID_STATUS = ["new", "contacted", "qualified", "converted", "archived"];

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ ok: false, error: "无效 ID" }, { status: 400 });
  }

  let body: { status?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "无效请求体" }, { status: 400 });
  }

  if (!body.status || !VALID_STATUS.includes(body.status)) {
    return NextResponse.json(
      { ok: false, error: `status 必须是: ${VALID_STATUS.join(", ")}` },
      { status: 400 }
    );
  }

  const lead = await getLead(id);
  if (!lead) {
    return NextResponse.json({ ok: false, error: "线索不存在" }, { status: 404 });
  }

  await updateLeadStatus(id, body.status);
  return NextResponse.json({ ok: true });
}
