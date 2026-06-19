import Link from "next/link";
import type { Lead } from "@/db/schema";
import { scoreColor } from "@/lib/labels";
import { StatusSelect } from "./StatusSelect";

const SOURCE_NAMES: Record<string, string> = {
  zhubajie: "猪八戒",
  boss: "BOSS 直聘",
  xianyu: "闲鱼",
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
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-gray-400">
            <span className="rounded bg-gray-100 px-2 py-0.5 text-gray-600">
              {SOURCE_NAMES[lead.sourceKey] ?? lead.sourceKey}
            </span>
            {lead.customerType && (
              <span className="rounded bg-indigo-50 px-2 py-0.5 text-indigo-600">
                {lead.customerType}
              </span>
            )}
            {lead.category && <span>{lead.category}</span>}
            {lead.location && <span>· {lead.location}</span>}
            <span>· {timeAgo(lead.publishedAt)}</span>
          </div>
          <Link
            href={`/leads/${lead.id}`}
            className="block truncate text-base font-semibold text-gray-900 hover:text-brand"
          >
            {lead.title}
          </Link>
          {lead.description && (
            <p className="mt-1 line-clamp-2 text-sm text-gray-500">
              {lead.description}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-400">
            {typeof lead.budget === "number" && (
              <span className="font-medium text-emerald-600">
                ¥{lead.budget.toLocaleString()}
              </span>
            )}
            {lead.contactName && <span>联系人：{lead.contactName}</span>}
            {lead.contactChannel && <span>· {lead.contactChannel}</span>}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="text-right">
            <div className={`text-xl font-bold ${scoreColor(lead.score)}`}>
              {lead.score}
            </div>
            <div className="text-[10px] text-gray-400">潜客评分</div>
          </div>
          <StatusSelect leadId={lead.id} current={lead.status} />
        </div>
      </div>
    </div>
  );
}
