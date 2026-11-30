import { createHash } from "crypto";
import { count } from "drizzle-orm";
import { listSources, getStats } from "@/lib/queries";
import { SOURCE_TYPE_LABELS } from "@/lib/labels";
import { SetupNotice } from "@/components/SetupNotice";
import { ensureBaseData } from "@/db/init";
import { db } from "@/db/client";
import { leads, playbooks } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function SourcesPage({
  searchParams,
}: {
  searchParams?: { debug?: string };
}) {
  let sources;
  let stats;
  try {
    await ensureBaseData();
    [sources, stats] = await Promise.all([listSources(), getStats()]);
  } catch (err) {
    return <SetupNotice error={err instanceof Error ? err.message : String(err)} />;
  }

  let debugInfo: Record<string, unknown> | null = null;
  if (searchParams?.debug === "1") {
    let hostHash = "none";
    let dbNameHash = "none";
    try {
      const parsed = new URL(process.env.DATABASE_URL ?? "");
      hostHash = createHash("sha256").update(parsed.host).digest("hex").slice(0, 8);
      dbNameHash = createHash("sha256").update(parsed.pathname).digest("hex").slice(0, 8);
    } catch {
      // ignore
    }
    const [lc, pc] = await Promise.all([
      db.select({ value: count() }).from(leads),
      db.select({ value: count() }).from(playbooks),
    ]);
    debugInfo = {
      hostHash,
      dbNameHash,
      sourcesFromQuery: sources.length,
      leads: Number(lc[0]?.value ?? 0),
      playbooks: Number(pc[0]?.value ?? 0),
      vercelEnv: process.env.VERCEL_ENV ?? null,
      region: process.env.VERCEL_REGION ?? null,
    };
  }

  return (
    <div className="space-y-6">
      {debugInfo && (
        <pre className="rounded-lg bg-gray-100 p-3 text-xs">
          {JSON.stringify(debugInfo, null, 2)}
        </pre>
      )}
      <div>
        <h1 className="text-2xl font-bold">数据源渠道</h1>
        <p className="text-sm text-gray-500">
          每个渠道对应不同的客户群体。新增渠道 = 实现一个适配器并在 registry 注册。
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {sources.map((s) => (
          <div
            key={s.key}
            className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{s.name}</h2>
              <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
                {SOURCE_TYPE_LABELS[s.type] ?? s.type}
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-600">{s.description}</p>
            <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm">
              <span className="font-medium text-gray-700">面向客户群体：</span>
              <span className="text-gray-600">{s.segment}</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm text-gray-400">
              <span>已收录线索</span>
              <span className="text-lg font-bold text-gray-700">
                {stats.bySource[s.key] ?? 0}
              </span>
            </div>
          </div>
        ))}
      </div>

      {sources.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-200 bg-white p-10 text-center text-gray-400">
          暂无数据源。系统会在首次访问时自动初始化，请刷新页面重试；若持续为空，请检查 DATABASE_URL 配置。
        </div>
      )}
    </div>
  );
}
