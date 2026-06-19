"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { STATUS_LABELS } from "@/lib/labels";
import {
  getFirstResponseState,
  getNextActionState,
  firstResponseSlaHours,
  formatDateTime,
} from "@/lib/followup";

interface HistoryItem {
  status: string;
  timestamp: string;
}

interface Props {
  leadId: number;
  initialNotes: string | null;
  statusHistory: any;
  createdAt: Date;
  score: number;
  status: string;
  firstRespondedAt: Date | string | null;
  nextActionAt: Date | string | null;
}

/** 把 Date 转为 <input type="datetime-local"> 需要的本地时间字符串。 */
function toLocalInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function LeadFollowUp({
  leadId,
  initialNotes,
  statusHistory,
  createdAt,
  score,
  status,
  firstRespondedAt,
  nextActionAt,
}: Props) {
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [actionAt, setActionAt] = useState(
    nextActionAt ? toLocalInput(new Date(nextActionAt)) : ""
  );
  const [fuSaving, setFuSaving] = useState(false);
  const router = useRouter();

  const fr = getFirstResponseState({ score, status, createdAt, firstRespondedAt });
  const na = getNextActionState({ status, nextActionAt });

  async function markResponded() {
    setFuSaving(true);
    try {
      const res = await fetch(`/api/leads/${leadId}/followup`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstResponded: true }),
      });
      if (res.ok) router.refresh();
    } finally {
      setFuSaving(false);
    }
  }

  async function saveNextAction(clear = false) {
    setFuSaving(true);
    try {
      const res = await fetch(`/api/leads/${leadId}/followup`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nextActionAt: clear ? null : new Date(actionAt).toISOString(),
        }),
      });
      if (res.ok) {
        if (clear) setActionAt("");
        router.refresh();
      }
    } finally {
      setFuSaving(false);
    }
  }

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
        {/* 首响计时 + 跟进节奏 */}
        <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-5">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            ⏱ 首响计时 & 跟进节奏
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            该评分线索的首响时限为 {firstResponseSlaHours(score)} 小时内——越快触达，转化概率越高。
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            {fr.responded ? (
              <span className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                ✓ 已首响 · {firstRespondedAt ? formatDateTime(firstRespondedAt) : ""}
              </span>
            ) : (
              <>
                <span
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    fr.urgency === "overdue"
                      ? "bg-red-50 text-red-700 border-red-100"
                      : fr.urgency === "soon"
                      ? "bg-amber-50 text-amber-700 border-amber-100"
                      : "bg-sky-50 text-sky-700 border-sky-100"
                  }`}
                >
                  {fr.label}
                </span>
                <button
                  onClick={markResponded}
                  disabled={fuSaving}
                  className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark transition disabled:opacity-50 shadow-sm"
                >
                  标记已首响
                </button>
              </>
            )}
          </div>

          <div className="mt-4 border-t border-slate-200/60 pt-3">
            <label className="text-xs font-semibold text-slate-500">下次跟进时间</label>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input
                type="datetime-local"
                value={actionAt}
                onChange={(e) => setActionAt(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
              />
              <button
                onClick={() => saveNextAction(false)}
                disabled={fuSaving || !actionAt}
                className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition disabled:opacity-50"
              >
                设置提醒
              </button>
              {na.has && (
                <button
                  onClick={() => saveNextAction(true)}
                  disabled={fuSaving}
                  className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-red-600 transition"
                >
                  清除
                </button>
              )}
            </div>
            {na.has && (
              <p
                className={`mt-2 text-xs font-semibold ${
                  na.overdue ? "text-red-600" : "text-indigo-600"
                }`}
              >
                {na.overdue ? "⚠ 已逾期：" : "📅 已排期："}
                {formatDateTime(na.at!)}
              </p>
            )}
          </div>
        </div>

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
