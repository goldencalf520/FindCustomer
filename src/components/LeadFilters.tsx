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

  const selectCls =
    "rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        defaultValue={params.get("q") ?? ""}
        placeholder="搜索标题 / 描述…"
        onKeyDown={(e) => {
          if (e.key === "Enter") setParam("q", (e.target as HTMLInputElement).value);
        }}
        className={`${selectCls} w-48`}
      />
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
    </div>
  );
}
