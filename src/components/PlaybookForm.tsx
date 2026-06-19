"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PLAYBOOK_TYPE_LABELS, PLAYBOOK_TYPE_ORDER } from "@/lib/labels";

interface Props {
  /** 可选的渠道列表（key + 名称） */
  sources: { key: string; name: string }[];
}

export function PlaybookForm({ sources }: Props) {
  const router = useRouter();
  const [sourceKey, setSourceKey] = useState("");
  const [type, setType] = useState("script");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (!title.trim() || !content.trim()) {
      setError("标题与内容不能为空");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/playbooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceKey: sourceKey || null,
          type,
          title: title.trim(),
          content: content.trim(),
        }),
      });
      if (res.ok) {
        setTitle("");
        setContent("");
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "保存失败");
      }
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-brand focus:ring-2 focus:ring-brand/10";

  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-5 space-y-3">
      <h3 className="text-sm font-bold text-slate-800">新增话术 / 素材</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        <select value={sourceKey} onChange={(e) => setSourceKey(e.target.value)} className={inputCls}>
          <option value="">通用（所有渠道）</option>
          {sources.map((s) => (
            <option key={s.key} value={s.key}>
              {s.name}
            </option>
          ))}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)} className={inputCls}>
          {PLAYBOOK_TYPE_ORDER.map((t) => (
            <option key={t} value={t}>
              {PLAYBOOK_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="标题，如：首次破冰话术"
          className={inputCls}
        />
      </div>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="素材正文，可用 {占位符} 标注需替换的内容..."
        className={`${inputCls} min-h-[100px]`}
      />
      <div className="flex items-center gap-3">
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark transition disabled:opacity-50 shadow-sm"
        >
          {saving ? "保存中..." : "添加素材"}
        </button>
        {error && <span className="text-xs font-semibold text-red-600">{error}</span>}
      </div>
    </div>
  );
}
