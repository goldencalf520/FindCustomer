import { listLeads, listSources, getStats } from "@/lib/queries";
import { LeadCard } from "@/components/LeadCard";
import { LeadFilters } from "@/components/LeadFilters";
import { SyncButton } from "@/components/SyncButton";
import { SetupNotice } from "@/components/SetupNotice";

export const dynamic = "force-dynamic";

interface SearchParams {
  source?: string;
  customerType?: string;
  status?: string;
  q?: string;
  minScore?: string;
}

const SOURCE_NAMES: Record<string, string> = {
  zhubajie: "猪八戒",
  boss: "BOSS 直聘",
  xianyu: "闲鱼",
};

const SOURCE_COLORS: Record<string, string> = {
  zhubajie: "bg-orange-500",
  boss: "bg-teal-500",
  xianyu: "bg-rose-500",
};

const SOURCE_TEXT_COLORS: Record<string, string> = {
  zhubajie: "text-orange-600",
  boss: "text-teal-600",
  xianyu: "text-rose-600",
};

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ReactNode;
  gradient: string;
}

function StatCard({ label, value, hint, icon, gradient }: StatCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5">
      <div className={`absolute top-0 left-0 h-1.5 w-full bg-gradient-to-r ${gradient}`} />
      <div className="flex items-center justify-between">
        <div>
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight">{value}</div>
          <div className="mt-1 text-sm font-semibold text-slate-500">{label}</div>
          {hint && <div className="mt-1.5 text-xs text-slate-400 font-medium">{hint}</div>}
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-600 border border-slate-100/50">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  let leads: Awaited<ReturnType<typeof listLeads>>;
  let sources: Awaited<ReturnType<typeof listSources>>;
  let stats: Awaited<ReturnType<typeof getStats>>;
  try {
    [leads, sources, stats] = await Promise.all([
      listLeads({
        sourceKey: searchParams.source,
        customerType: searchParams.customerType,
        status: searchParams.status,
        q: searchParams.q,
        minScore: searchParams.minScore ? Number(searchParams.minScore) : undefined,
      }),
      listSources(),
      getStats(),
    ]);
  } catch (err) {
    return <SetupNotice error={err instanceof Error ? err.message : String(err)} />;
  }

  const customerTypes = Object.keys(stats.byCustomerType).filter(
    (c) => c !== "未分类"
  );

  // 计算数据源分布比例
  const sourceShares = Object.entries(stats.bySource).map(([key, count]) => {
    const percentage = stats.total ? (count / stats.total) * 100 : 0;
    return {
      key,
      name: SOURCE_NAMES[key] ?? key,
      count,
      percentage,
      color: SOURCE_COLORS[key] ?? "bg-slate-400",
      textColor: SOURCE_TEXT_COLORS[key] ?? "text-slate-600",
    };
  });

  return (
    <div className="space-y-8 max-w-6xl mx-auto py-2">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">潜在客源看板</h1>
          <p className="mt-1 text-sm text-slate-500 font-medium">
            全渠道潜客线索智能归集、意向度评级及跟进管理系统
          </p>
        </div>
        <div className="flex items-center gap-3">
          <SyncButton secret />
        </div>
      </div>

      {/* 核心指标统计卡片 */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          label="线索总数"
          value={stats.total}
          gradient="from-blue-500 to-indigo-500"
          icon={
            <svg className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          }
        />
        <StatCard
          label="高潜客户"
          value={stats.hotCount}
          hint="评分 ≥ 70"
          gradient="from-rose-500 to-orange-500"
          icon={
            <svg className="h-6 w-6 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.586A8 8 0 013 12V7a4 4 0 014-4h10a4 4 0 014 4v5a8 8 0 01-4.343 7.142z" />
            </svg>
          }
        />
        <StatCard
          label="平均评分"
          value={`${stats.avgScore} 分`}
          gradient="from-violet-500 to-purple-500"
          icon={
            <svg className="h-6 w-6 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />
        <StatCard
          label="待跟进线索"
          value={stats.byStatus["new"] ?? 0}
          hint="状态为 [新线索]"
          gradient="from-amber-500 to-yellow-500"
          icon={
            <svg className="h-6 w-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      {/* 数据源与占比可视化 */}
      {stats.total > 0 && (
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h3 className="text-base font-bold text-slate-800">数据源渠道分布比例</h3>
          <p className="text-xs text-slate-400 mt-1">展示系统中各获取渠道线索的相对占比关系</p>
          <div className="mt-4">
            <div className="h-4 w-full rounded-full bg-slate-100 overflow-hidden flex">
              {sourceShares.map((s) => (
                <div
                  key={s.key}
                  style={{ width: `${s.percentage}%` }}
                  className={`${s.color} transition-all duration-500`}
                  title={`${s.name}: ${s.count} 条 (${Math.round(s.percentage)}%)`}
                />
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
              {sourceShares.map((s) => (
                <div key={s.key} className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${s.color}`} />
                  <span className="font-semibold text-slate-700">{s.name}</span>
                  <span className={`font-mono ${s.textColor}`}>{s.count} 条</span>
                  <span className="text-slate-400">({Math.round(s.percentage)}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 过滤器 */}
      <LeadFilters
        sources={sources.map((s) => ({ key: s.key, name: s.name }))}
        customerTypes={customerTypes}
      />

      {/* 线索列表 */}
      {leads.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white/50 p-16 text-center shadow-sm animate-fade-in">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="mt-4 text-sm font-bold text-slate-800">暂无符合条件的线索</h3>
          <p className="mt-1 text-xs text-slate-400">
            请尝试调整过滤条件，或点击右上角「立即同步数据源」获取示例数据。
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold px-1">
            <span>当前展示 {leads.length} 个潜在客户</span>
            <span>按潜客评分降序排序</span>
          </div>
          <div className="grid gap-4">
            {leads.map((lead) => (
              <LeadCard key={lead.id} lead={lead} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
