import { NextResponse } from "next/server";
import { deletePlaybook } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ ok: false, error: "无效 ID" }, { status: 400 });
  }
  await deletePlaybook(id);
  return NextResponse.json({ ok: true });
}
