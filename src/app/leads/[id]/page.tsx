import Link from "next/link";
import { notFound } from "next/navigation";
import { getLead } from "@/lib/queries";
import { StatusSelect } from "@/components/StatusSelect";
import { scoreColor } from "@/lib/labels";

export const dynamic = "force-dynamic";

const SOURCE_NAMES: Record<string, string> = {
  zhubajie: "猪八戒",
  boss: "BOSS 直聘",
  xianyu: "闲鱼",
};

export default async function LeadDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();

  let lead;
  try {
    lead = await getLead(id);
  } catch {
    notFound();
  }
  if (!lead) notFound();

  const rows: [string, string | number | null][] = [
    ["数据源", SOURCE_NAMES[lead.sourceKey] ?? lead.sourceKey],
    ["客户群体", lead.customerType],
    ["类别", lead.category],
    ["地区", lead.location],
    ["预算/价格", typeof lead.budget === "number" ? `¥${lead.budget.toLocaleString()}` : null],
    ["联系人", lead.contactName],
    ["联系渠道", lead.contactChannel],
    ["发布时间", lead.publishedAt ? new Date(lead.publishedAt).toLocaleString("zh-CN") : null],
  ];

  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm text-gray-500 hover:text-brand">
        ← 返回看板
      </Link>

      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-xl font-bold">{lead.title}</h1>
          <div className="text-right">
            <div className={`text-3xl font-bold ${scoreColor(lead.score)}`}>
              {lead.score}
            </div>
            <div className="text-xs text-gray-400">潜客评分</div>
          </div>
        </div>

        <div className="mt-3">
          <StatusSelect leadId={lead.id} current={lead.status} />
        </div>

        {lead.description && (
          <p className="mt-4 whitespace-pre-wrap text-gray-700">
            {lead.description}
          </p>
        )}

        <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
          {rows
            .filter(([, v]) => v != null && v !== "")
            .map(([label, value]) => (
              <div key={label} className="flex justify-between border-b border-gray-50 py-1">
                <dt className="text-sm text-gray-400">{label}</dt>
                <dd className="text-sm font-medium text-gray-700">{value}</dd>
              </div>
            ))}
        </dl>

        {lead.url && (
          <a
            href={lead.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
          >
            查看原始页面 ↗
          </a>
        )}
      </div>
    </div>
  );
}
