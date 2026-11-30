import Link from "next/link";
import { notFound } from "next/navigation";
import { getLead, listPlaybooks } from "@/lib/queries";
import { StatusSelect } from "@/components/StatusSelect";
import { scoreColor, SOURCE_NAMES } from "@/lib/labels";
import { LeadFollowUp } from "@/components/LeadFollowUp";
import { PlaybookList } from "@/components/PlaybookList";
import { ensureBaseData } from "@/db/init";

export const dynamic = "force-dynamic";

export default async function LeadDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();

  let lead;
  let playbooks: Awaited<ReturnType<typeof listPlaybooks>> = [];
  try {
    await ensureBaseData();
    lead = await getLead(id);
    if (lead) playbooks = await listPlaybooks(lead.sourceKey);
  } catch {
    notFound();
  }
  if (!lead) notFound();

  const rows: [string, string | number | null][] = [
    ["数据源", SOURCE_NAMES[lead.sourceKey] ?? lead.sourceKey],
    ["客户群体", lead.customerType],
    ["类别", lead.category],
    ["地区", lead.location],
    ["预算/价格", typeof lead.budget === "number" && lead.budget > 0 ? `¥${lead.budget.toLocaleString()}` : "面议 / 暂无预算"],
    ["联系人", lead.contactName],
    ["联系渠道", lead.contactChannel],
    ["发布时间", lead.publishedAt ? new Date(lead.publishedAt).toLocaleString("zh-CN") : null],
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-2 animate-fade-in">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand transition-colors"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        返回线索看板
      </Link>

      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-6">
        {/* 头部摘要 */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-2 min-w-0 flex-1">
            <span className="inline-flex items-center rounded-md bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand">
              ID: {lead.id}
            </span>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 leading-snug">{lead.title}</h1>
          </div>
          <div className="flex items-center gap-4 bg-slate-50 border border-slate-100 p-3 rounded-xl">
            <div className="text-right">
              <div className={`text-3xl font-black tracking-tight ${scoreColor(lead.score)}`}>
                {lead.score}
              </div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">潜客评分</div>
            </div>
          </div>
        </div>

        {/* 状态控制 */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-slate-500">跟进状态：</span>
          <StatusSelect leadId={lead.id} current={lead.status} />
        </div>

        {/* 线索描述 */}
        {lead.description && (
          <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-100/50">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">需求描述</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
              {lead.description}
            </p>
          </div>
        )}

        {/* 核心元信息网格 */}
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">线索元数据</h3>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
            {rows
              .filter(([, v]) => v != null && v !== "")
              .map(([label, value]) => (
                <div key={label} className="flex justify-between border-b border-slate-100/50 py-2.5 text-sm">
                  <dt className="font-semibold text-slate-400">{label}</dt>
                  <dd className="font-semibold text-slate-700">{value}</dd>
                </div>
              ))}
          </dl>
        </div>

        {/* 外部链接 */}
        {lead.url && (
          <div className="pt-2">
            <a
              href={lead.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition duration-150 btn-premium shadow-sm"
            >
              查看原始页面 ↗
            </a>
          </div>
        )}
      </div>

      {/* CRM 跟进记录与时间线 */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <LeadFollowUp
          leadId={lead.id}
          initialNotes={lead.notes}
          statusHistory={lead.statusHistory}
          createdAt={lead.createdAt}
          score={lead.score}
          status={lead.status}
          firstRespondedAt={lead.firstRespondedAt}
          nextActionAt={lead.nextActionAt}
        />
      </div>

      {/* 话术 / 素材库：按该线索所属渠道推荐可直接取用的话术、钩子与案例 */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              💬 话术 / 素材库
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              针对「{SOURCE_NAMES[lead.sourceKey] ?? lead.sourceKey}」渠道推荐的破冰话术、引流钩子与成交案例，可一键复制。
            </p>
          </div>
          <Link href="/playbooks" className="text-xs font-semibold text-brand hover:underline shrink-0">
            管理素材库 →
          </Link>
        </div>
        <div className="mt-4">
          <PlaybookList items={playbooks} showSource />
        </div>
      </div>
    </div>
  );
}
