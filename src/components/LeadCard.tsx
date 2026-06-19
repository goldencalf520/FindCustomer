import Link from "next/link";
import type { Lead } from "@/db/schema";
import { scoreColor, SOURCE_NAMES } from "@/lib/labels";
import { getFirstResponseState, getNextActionState, formatDateTime } from "@/lib/followup";
import { StatusSelect } from "./StatusSelect";

const SOURCE_STYLES: Record<string, string> = {
  zhubajie: "bg-orange-50 text-orange-700 border-orange-200/60 border",
  boss: "bg-teal-50 text-teal-700 border-teal-200/60 border",
  xianyu: "bg-rose-50 text-rose-700 border-rose-200/60 border",
  xiaohongshu: "bg-red-50 text-red-700 border-red-200/60 border",
  zhihu: "bg-blue-50 text-blue-700 border-blue-200/60 border",
  dipu: "bg-emerald-50 text-emerald-700 border-emerald-200/60 border",
};

function timeAgo(date: Date | null): string {
  if (!date) return "";
  const diff = Date.now() - new Date(date).getTime();
  const h = Math.floor(diff / (1000 * 60 * 60));
  if (h < 1) return "刚刚";
  if (h < 24) return `${h} 小时前`;
  return `${Math.floor(h / 24)} 天前`;
}

export function LeadCard({ lead }: { lead: Lead }) {
  // 评分等级判定
  const getScoreLevel = (score: number) => {
    if (score >= 70) return { label: "高潜客", bg: "bg-red-50 text-red-700 border-red-100", dot: "bg-red-500" };
    if (score >= 55) return { label: "中潜客", bg: "bg-amber-50 text-amber-700 border-amber-100", dot: "bg-amber-500" };
    return { label: "普通", bg: "bg-slate-50 text-slate-600 border-slate-100", dot: "bg-slate-400" };
  };

  const level = getScoreLevel(lead.score);
  const fr = getFirstResponseState(lead);
  const na = getNextActionState(lead);

  // 首响徽标样式：超时红、临近黄、正常蓝、已完成绿
  const frStyle =
    fr.urgency === "overdue"
      ? "bg-red-50 text-red-700 border-red-100"
      : fr.urgency === "soon"
      ? "bg-amber-50 text-amber-700 border-amber-100"
      : fr.urgency === "done"
      ? "bg-emerald-50 text-emerald-700 border-emerald-100"
      : "bg-sky-50 text-sky-700 border-sky-100";

  return (
    <div className="glow-card rounded-xl bg-white p-5 shadow-sm transition hover:shadow-md animate-fade-in">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-md px-2 py-0.5 font-medium ${SOURCE_STYLES[lead.sourceKey] ?? "bg-gray-100 text-gray-700"}`}>
              {SOURCE_NAMES[lead.sourceKey] ?? lead.sourceKey}
            </span>
            {lead.customerType && (
              <span className="rounded-md border border-indigo-100 bg-indigo-50/50 px-2 py-0.5 font-medium text-indigo-700">
                {lead.customerType}
              </span>
            )}
            <span className={`flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-medium ${level.bg}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${level.dot}`} />
              {level.label}
            </span>
            {lead.category && <span className="text-gray-400">{lead.category}</span>}
            {lead.location && <span className="text-gray-400">· {lead.location}</span>}
            <span className="text-gray-400">· {timeAgo(lead.publishedAt)}</span>
          </div>
          <Link
            href={`/leads/${lead.id}`}
            className="block text-base font-semibold leading-snug text-gray-900 hover:text-brand transition-colors duration-150"
          >
            {lead.title}
          </Link>
          {lead.description && (
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-gray-500">
              {lead.description}
            </p>
          )}
          <div className="mt-3.5 flex flex-wrap items-center gap-4 text-xs text-gray-400">
            <span className="flex items-center font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
              {typeof lead.budget === "number" && lead.budget > 0 ? (
                <>¥ {lead.budget.toLocaleString()}</>
              ) : (
                <>面议 / 暂无预算</>
              )}
            </span>
            {lead.contactName && (
              <span className="flex items-center gap-1">
                <svg className="h-3.5 w-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                {lead.contactName}
              </span>
            )}
            {lead.contactChannel && (
              <span>渠道：<span className="text-gray-600 font-medium">{lead.contactChannel}</span></span>
            )}
            {lead.notes && (
              <span className="flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-amber-700 border border-amber-100/50">
                💬 已备注跟进
              </span>
            )}
            {/* 首响计时徽标 */}
            {fr.urgency !== "done" && (
              <span className={`flex items-center gap-1 rounded border px-1.5 py-0.5 font-semibold ${frStyle}`}>
                ⏱ {fr.label}
              </span>
            )}
            {fr.responded && (
              <span className={`flex items-center gap-1 rounded border px-1.5 py-0.5 font-semibold ${frStyle}`}>
                ✓ 已首响
              </span>
            )}
            {/* 下次跟进徽标 */}
            {na.has && (
              <span
                className={`flex items-center gap-1 rounded border px-1.5 py-0.5 font-semibold ${
                  na.overdue
                    ? "bg-red-50 text-red-700 border-red-100"
                    : "bg-indigo-50 text-indigo-700 border-indigo-100"
                }`}
              >
                {na.overdue ? "⚠ 跟进逾期" : "📅 跟进"} {formatDateTime(na.at!)}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end justify-between self-stretch">
          <div className="text-right">
            <div className={`text-2xl font-black tracking-tight ${scoreColor(lead.score)}`}>
              {lead.score}
            </div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-gray-400">评分</div>
          </div>
          <div className="mt-4">
            <StatusSelect leadId={lead.id} current={lead.status} />
          </div>
        </div>
      </div>
    </div>
  );
}
