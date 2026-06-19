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

function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
      {hint && <div className="mt-1 text-xs text-gray-400">{hint}</div>}
    </div>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  let leads;
  let sources;
  let stats;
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">潜在客源看板</h1>
          <p className="text-sm text-gray-500">
            汇总各渠道线索，按潜客评分智能排序
          </p>
        </div>
        <SyncButton secret />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="线索总数" value={stats.total} />
        <StatCard label="高潜客户" value={stats.hotCount} hint="评分 ≥ 70" />
        <StatCard label="平均评分" value={stats.avgScore} />
        <StatCard
          label="待跟进"
          value={stats.byStatus["new"] ?? 0}
          hint="状态为新线索"
        />
      </div>

      <LeadFilters
        sources={sources.map((s) => ({ key: s.key, name: s.name }))}
        customerTypes={customerTypes}
      />

      {leads.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-200 bg-white p-10 text-center text-gray-400">
          暂无符合条件的线索。点击右上角「立即同步数据源」获取示例数据。
        </div>
      ) : (
        <div className="space-y-3">
          {leads.map((lead) => (
            <LeadCard key={lead.id} lead={lead} />
          ))}
        </div>
      )}
    </div>
  );
}
