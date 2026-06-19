"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function SyncButton({ secret }: { secret?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const router = useRouter();

  async function handleSync() {
    setLoading(true);
    setMsg(null);
    try {
      const token = secret
        ? window.prompt("请输入 SYNC_SECRET（用于授权同步）") ?? ""
        : "";
      const res = await fetch(
        "/api/sync" + (token ? `?token=${encodeURIComponent(token)}` : ""),
        { method: "POST" }
      );
      const data = await res.json();
      if (data.ok) {
        const total = (data.results ?? []).reduce(
          (s: number, r: { fetched: number }) => s + r.fetched,
          0
        );
        setMsg(`同步完成，共处理 ${total} 条线索`);
        router.refresh();
      } else {
        setMsg(`同步失败：${data.error ?? "未知错误"}`);
      }
    } catch (err) {
      setMsg(`请求出错：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleSync}
        disabled={loading}
        className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-50"
      >
        {loading ? "同步中…" : "↻ 立即同步数据源"}
      </button>
      {msg && <span className="text-sm text-gray-500">{msg}</span>}
    </div>
  );
}
