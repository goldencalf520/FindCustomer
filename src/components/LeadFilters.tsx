"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { STATUS_LABELS, STATUS_ORDER } from "@/lib/labels";

interface Props {
  sources: { key: string; name: string }[];
  customerTypes: string[];
}

export function LeadFilters({ sources, customerTypes }: Props) {
  const router = useRouter();
  const params = useSearchParams();

  const setParam = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(params.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      router.push(`/?${next.toString()}`);
    },
    [params, router]
  );

  const resetFilters = useCallback(() => {
    router.push("/");
  }, [router]);

  const hasActiveFilters = params.get("q") || params.get("source") || params.get("customerType") || params.get("status") || params.get("minScore");

  const selectCls =
    "rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition-all duration-200 hover:border-slate-300 focus:border-brand focus:ring-2 focus:ring-brand/10 shadow-sm cursor-pointer";

  return (
    <div className="flex flex-wrap items-center gap-3 bg-white/60 backdrop-blur-md p-4 rounded-2xl border border-slate-100/80 shadow-sm">
      <div className="relative">
        <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </span>
        <input
          defaultValue={params.get("q") ?? ""}
          placeholder="搜索标题、关键词..."
          onKeyDown={(e) => {
            if (e.key === "Enter") setParam("q", (e.target as HTMLInputElement).value);
          }}
          onBlur={(e) => setParam("q", e.target.value)}
          className="rounded-xl border border-slate-200/80 bg-white pl-9 pr-4 py-2.5 text-sm text-slate-700 placeholder-slate-400 outline-none transition-all duration-200 hover:border-slate-300 focus:border-brand focus:ring-2 focus:ring-brand/10 shadow-sm w-56"
        />
      </div>

      <select
        value={params.get("source") ?? ""}
        onChange={(e) => setParam("source", e.target.value)}
        className={selectCls}
      >
        <option value="">全部数据源</option>
        {sources.map((s) => (
          <option key={s.key} value={s.key}>
            {s.name}
          </option>
        ))}
      </select>

      <select
        value={params.get("customerType") ?? ""}
        onChange={(e) => setParam("customerType", e.target.value)}
        className={selectCls}
      >
        <option value="">全部客户群体</option>
        {customerTypes.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <select
        value={params.get("status") ?? ""}
        onChange={(e) => setParam("status", e.target.value)}
        className={selectCls}
      >
        <option value="">全部状态</option>
        {STATUS_ORDER.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABELS[s]}
          </option>
        ))}
      </select>

      <select
        value={params.get("minScore") ?? ""}
        onChange={(e) => setParam("minScore", e.target.value)}
        className={selectCls}
      >
        <option value="">不限评分</option>
        <option value="70">≥ 70（高潜）</option>
        <option value="55">≥ 55（中潜）</option>
      </select>

      {hasActiveFilters && (
        <button
          onClick={resetFilters}
          className="flex items-center gap-1.5 rounded-xl border border-rose-100 bg-rose-50/50 px-3.5 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 active:scale-95"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          重置筛选
        </button>
      )}
    </div>
  );
}
