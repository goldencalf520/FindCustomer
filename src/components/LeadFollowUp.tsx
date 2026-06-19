"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { STATUS_LABELS, STATUS_STYLES } from "@/lib/labels";

interface HistoryItem {
  status: string;
  timestamp: string;
}

interface Props {
  leadId: number;
  initialNotes: string | null;
  statusHistory: any;
  createdAt: Date;
}

export function LeadFollowUp({ leadId, initialNotes, statusHistory, createdAt }: Props) {
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  // 解析历史记录
  const history: HistoryItem[] = Array.isArray(statusHistory) ? statusHistory : [];

  // 合并最初的“线索创建”事件
  const allEvents = [
    { status: "ingested", timestamp: new Date(createdAt).toISOString() },
    ...history,
  ].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  async function handleSaveNotes() {
    setSaving(true);
    setSuccess(false);
    try {
      const res = await fetch(`/api/leads/${leadId}/notes`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 2000);
        router.refresh();
      }
    } catch (err) {
      console.error("保存备注失败:", err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {/* 备注记录区 */}
      <div className="md:col-span-2 space-y-4">
        <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-5">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <svg className="h-4 w-4 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            线索跟进备忘录 (CRM Notes)
          </h3>
          <p className="text-xs text-slate-400 mt-1">记录与客户沟通的细节、核心需求及下一步推进计划。</p>
          
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={saving}
            placeholder="在此输入跟进纪要...（如：已电话联系，对方需要提供开发方案和报价单，约下周二面谈）"
            className="mt-3 min-h-[140px] w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700 placeholder-slate-400 outline-none transition duration-200 hover:border-slate-300 focus:border-brand focus:ring-2 focus:ring-brand/10 shadow-sm"
          />

          <div className="mt-3 flex items-center justify-between">
            <button
              onClick={handleSaveNotes}
              disabled={saving}
              className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark transition duration-150 disabled:opacity-50 btn-premium shadow-sm"
            >
              {saving ? "保存中..." : "保存跟进记录"}
            </button>
            {success && (
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1 animate-fade-in">
                ✓ 备注保存成功
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 状态流转历史时间线 */}
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-5 h-full">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <svg className="h-4 w-4 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            跟进时间线
          </h3>
          
          <div className="mt-4 relative pl-4 border-l border-slate-200 ml-1.5 space-y-5">
            {allEvents.map((event, idx) => {
              const label = event.status === "ingested" ? "线索收录" : STATUS_LABELS[event.status] ?? event.status;
              const isIngested = event.status === "ingested";
              const dotColor = isIngested ? "bg-slate-400" : "bg-brand";

              return (
                <div key={idx} className="relative text-xs">
                  {/* 点 */}
                  <span className={`absolute -left-[21px] top-1.5 h-2 w-2 rounded-full ring-4 ring-white ${dotColor}`} />
                  
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-700">{label}</span>
                    <span className="text-[10px] text-slate-400 mt-0.5">
                      {new Date(event.timestamp).toLocaleString("zh-CN", {
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
