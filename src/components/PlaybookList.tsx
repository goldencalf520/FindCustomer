"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Playbook } from "@/db/schema";
import {
  PLAYBOOK_TYPE_LABELS,
  PLAYBOOK_TYPE_STYLES,
  SOURCE_NAMES,
} from "@/lib/labels";

interface Props {
  items: Playbook[];
  /** 是否显示所属渠道标签（管理页用） */
  showSource?: boolean;
  /** 是否允许删除（管理页用） */
  manageable?: boolean;
}

export function PlaybookList({ items, showSource, manageable }: Props) {
  const router = useRouter();
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function handleCopy(p: Playbook) {
    try {
      await navigator.clipboard.writeText(p.content);
      setCopiedId(p.id);
      setTimeout(() => setCopiedId((c) => (c === p.id ? null : c)), 1800);
    } catch {
      // 忽略剪贴板权限异常
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("确定删除这条素材吗？")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/playbooks/${id}`, { method: "DELETE" });
      if (res.ok) router.refresh();
    } finally {
      setDeletingId(null);
    }
  }

  if (items.length === 0) {
    return (
      <p className="text-xs text-slate-400">暂无可用素材，可在「话术库」页面新增。</p>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((p) => (
        <div
          key={p.id}
          className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                PLAYBOOK_TYPE_STYLES[p.type] ?? "bg-slate-50 text-slate-600 border-slate-100"
              }`}
            >
              {PLAYBOOK_TYPE_LABELS[p.type] ?? p.type}
            </span>
            {showSource && (
              <span className="rounded-md bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-500 border border-slate-100">
                {p.sourceKey ? SOURCE_NAMES[p.sourceKey] ?? p.sourceKey : "通用"}
              </span>
            )}
            <span className="text-sm font-semibold text-slate-800">{p.title}</span>
            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={() => handleCopy(p)}
                className="rounded-lg bg-brand/10 px-2.5 py-1 text-[11px] font-semibold text-brand hover:bg-brand/20 transition"
              >
                {copiedId === p.id ? "✓ 已复制" : "复制"}
              </button>
              {manageable && (
                <button
                  onClick={() => handleDelete(p.id)}
                  disabled={deletingId === p.id}
                  className="rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-400 hover:text-red-600 transition disabled:opacity-50"
                >
                  删除
                </button>
              )}
            </div>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
            {p.content}
          </p>
        </div>
      ))}
    </div>
  );
}
