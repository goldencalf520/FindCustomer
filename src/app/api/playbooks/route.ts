import { NextResponse } from "next/server";
import { createPlaybook } from "@/lib/queries";
import { PLAYBOOK_TYPE_LABELS } from "@/lib/labels";

export const dynamic = "force-dynamic";

/** 新增一条话术/素材。 body: { sourceKey?: string|null, type, title, content } */
export async function POST(req: Request) {
  let body: {
    sourceKey?: string | null;
    type?: string;
    title?: string;
    content?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "无效请求体" }, { status: 400 });
  }

  const title = (body.title ?? "").trim();
  const content = (body.content ?? "").trim();
  const type = body.type ?? "";

  if (!title || !content) {
    return NextResponse.json(
      { ok: false, error: "标题与内容不能为空" },
      { status: 400 }
    );
  }
  if (!(type in PLAYBOOK_TYPE_LABELS)) {
    return NextResponse.json(
      { ok: false, error: `type 必须是: ${Object.keys(PLAYBOOK_TYPE_LABELS).join(", ")}` },
      { status: 400 }
    );
  }

  const sourceKey = body.sourceKey ? body.sourceKey : null;
  const row = await createPlaybook({ sourceKey, type, title, content });
  return NextResponse.json({ ok: true, playbook: row });
}
