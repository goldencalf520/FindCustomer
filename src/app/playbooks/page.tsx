import { listAllPlaybooks, listSources } from "@/lib/queries";
import { SOURCE_NAMES } from "@/lib/labels";
import { PlaybookList } from "@/components/PlaybookList";
import { PlaybookForm } from "@/components/PlaybookForm";
import { SetupNotice } from "@/components/SetupNotice";
import { ensureBaseData } from "@/db/init";
import type { Playbook } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function PlaybooksPage() {
  let playbooks: Playbook[];
  let sources: Awaited<ReturnType<typeof listSources>>;
  try {
    await ensureBaseData();
    [playbooks, sources] = await Promise.all([listAllPlaybooks(), listSources()]);
  } catch (err) {
    return <SetupNotice error={err instanceof Error ? err.message : String(err)} />;
  }

  // 按渠道分组：通用在前，其余按渠道
  const general = playbooks.filter((p) => !p.sourceKey);
  const byChannel = new Map<string, Playbook[]>();
  for (const p of playbooks) {
    if (!p.sourceKey) continue;
    const arr = byChannel.get(p.sourceKey) ?? [];
    arr.push(p);
    byChannel.set(p.sourceKey, arr);
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-2">
      <div className="border-b border-slate-100 pb-5">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">话术 / 素材库</h1>
        <p className="mt-1 text-sm text-slate-500 font-medium">
          沉淀各渠道的破冰话术、引流钩子与成交案例，让陌生人转化有现成弹药——线索详情页可一键取用。
        </p>
      </div>

      <PlaybookForm sources={sources.map((s) => ({ key: s.key, name: s.name }))} />

      {general.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-800">通用素材</h2>
          <PlaybookList items={general} manageable />
        </section>
      )}

      {[...byChannel.entries()].map(([key, items]) => (
        <section key={key} className="space-y-3">
          <h2 className="text-base font-bold text-slate-800">
            {SOURCE_NAMES[key] ?? key}
          </h2>
          <PlaybookList items={items} manageable />
        </section>
      ))}

      {playbooks.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-slate-400">
          暂无素材，系统会自动写入内置默认素材，请刷新页面重试；也可以直接在上方添加。
        </div>
      )}
    </div>
  );
}
