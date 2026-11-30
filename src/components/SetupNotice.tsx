export function SetupNotice({ error }: { error?: string }) {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
      <h2 className="text-lg font-semibold text-amber-800">尚未初始化数据库</h2>
      <p className="mt-2 text-sm text-amber-700">
        看起来数据库还没有建表或未配置连接。请按以下步骤检查：
      </p>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-amber-700">
        <li>
          在 <code className="rounded bg-amber-100 px-1">.env.local</code>（或
          Vercel 环境变量）中配置 Neon 的{" "}
          <code className="rounded bg-amber-100 px-1">DATABASE_URL</code>
          ，并确认该变量在 Build 环境中同样可用。
        </li>
        <li>
          正常情况下构建期或首次访问页面时会自动建表并写入数据源与话术库；如需手动重建，本地执行{" "}
          <code className="rounded bg-amber-100 px-1">npm run db:seed</code>
          ，或调用{" "}
          <code className="rounded bg-amber-100 px-1">POST /api/setup</code> 与{" "}
          <code className="rounded bg-amber-100 px-1">POST /api/sync</code>
          （带 Authorization: Bearer &lt;SYNC_SECRET&gt;）。
        </li>
      </ol>
      {error && (
        <pre className="mt-3 overflow-x-auto rounded bg-amber-100 p-2 text-xs text-amber-800">
          {error}
        </pre>
      )}
    </div>
  );
}
