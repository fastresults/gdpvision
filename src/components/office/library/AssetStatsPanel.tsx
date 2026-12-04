import { formatBytes, formatDuration, type MinistryAsset, type MinistryAssetStats } from "@/lib/office/assets";

export function AssetStatsPanel({
  stats,
  onSelectAsset,
}: {
  stats: MinistryAssetStats;
  onSelectAsset: (asset: MinistryAsset) => void;
}) {
  const activeKinds = stats.byKind.filter((k) => k.count > 0);
  const maxFolderCount = Math.max(1, ...stats.byFolder.map((f) => f.count));
  const maxActivity = Math.max(1, ...stats.activity90d.map((b) => b.count));

  // Build SVG ring segments
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = activeKinds.map((k) => {
    const frac = stats.totalCount > 0 ? k.count / stats.totalCount : 0;
    const length = frac * circumference;
    const seg = { ...k, length, offset };
    offset += length;
    return seg;
  });

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Ring chart by document type */}
        <section className="office-panel rounded-xl border border-line-200 bg-paper-0 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">By document type</h3>
          <div className="mt-3 flex items-center gap-4">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90" role="img" aria-label="Document types ring chart">
                <circle cx="66" cy="66" r={radius} fill="none" stroke="var(--line-100)" strokeWidth="14" />
                {segments.map((seg) => (
                  <circle
                    key={seg.kind}
                    cx="66"
                    cy="66"
                    r={radius}
                    fill="none"
                    stroke={seg.colorVar}
                    strokeWidth="14"
                    strokeDasharray={`${seg.length} ${circumference - seg.length}`}
                    strokeDashoffset={-seg.offset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="office-num text-xl text-ink-950">{stats.totalCount}</span>
                <span className="text-[10px] uppercase tracking-[0.12em] text-ink-500">files</span>
              </div>
            </div>
            <ul className="min-w-0 flex-1 space-y-1.5 text-xs">
              {stats.byKind.map((k) => (
                <li key={k.kind} className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2 text-ink-700">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: k.colorVar }} />
                    <span className="truncate">{k.label}</span>
                  </span>
                  <span className="office-num text-[11px] text-ink-500">
                    {k.count} {k.count > 0 ? `(${k.pct}%)` : ""}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {(stats.totalPdfPages > 0 || stats.totalMediaSeconds > 0) && (
            <div className="mt-3 flex flex-wrap gap-3 border-t border-line-100 pt-2.5 text-[11px] text-ink-600">
              {stats.totalPdfPages > 0 && (
                <span><strong className="office-num text-ink-950">{stats.totalPdfPages}</strong> PDF pages</span>
              )}
              {stats.totalMediaSeconds > 0 && (
                <span><strong className="office-num text-ink-950">{formatDuration(stats.totalMediaSeconds)}</strong> audio &amp; video</span>
              )}
            </div>
          )}
        </section>

        {/* Folder distribution */}
        <section className="office-panel rounded-xl border border-line-200 bg-paper-0 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">By folder</h3>
          <ul className="mt-3 space-y-2.5">
            {stats.byFolder.map((f) => (
              <li key={f.folder} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="truncate text-ink-800">{f.label}</span>
                  <span className="office-num text-[11px] text-ink-500">
                    {f.count} · {formatBytes(f.bytes)}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-paper-100">
                  <div
                    className="h-full rounded-full bg-gold-500 transition-all"
                    style={{ width: `${Math.round((f.count / maxFolderCount) * 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Storage allowance & 90-day activity */}
        <section className="office-panel flex flex-col justify-between rounded-xl border border-line-200 bg-paper-0 p-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">Storage &amp; 90-day activity</h3>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="office-num text-lg text-ink-950">{formatBytes(stats.totalBytes)}</span>
              <span className="text-xs text-ink-500">of {formatBytes(stats.allowanceBytes)} ({stats.usedPct}%)</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper-100">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(100, stats.usedPct)}%`,
                  backgroundColor: stats.usedPct >= 80 ? "var(--signal-negative)" : "var(--gold-500)",
                }}
              />
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-[11px] text-ink-500">
              <span>Uploads (last 90 days)</span>
              <span className="office-num">{stats.addedThisWeek} this week</span>
            </div>
            <div className="grid h-20 grid-cols-6 items-end gap-2">
              {stats.activity90d.map((b) => (
                <div key={b.label} className="flex h-full flex-col items-center justify-end gap-1">
                  <div
                    className="w-full rounded-t bg-gold-500/80 transition-all"
                    style={{ height: `${Math.max(8, Math.round((b.count / maxActivity) * 100))}%` }}
                    title={`${b.label}: ${b.count} files`}
                  />
                  <span className="truncate text-[10px] text-ink-500">{b.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Quick triage lists */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <AssetMiniList title="Most recent" items={stats.recent} empty="No uploads yet." onSelect={onSelectAsset} />
        <AssetMiniList title="Largest files" items={stats.largest} empty="No files yet." onSelect={onSelectAsset} showSize />
        <AssetMiniList title="Waiting for review" items={stats.needsReview} empty="All clear." onSelect={onSelectAsset} />
        <AssetMiniList title="Needs folder or tags" items={stats.untagged} empty="Everything is organised." onSelect={onSelectAsset} />
      </div>
    </div>
  );
}

function AssetMiniList({
  title,
  items,
  empty,
  showSize = false,
  onSelect,
}: {
  title: string;
  items: MinistryAsset[];
  empty: string;
  showSize?: boolean;
  onSelect: (a: MinistryAsset) => void;
}) {
  return (
    <section className="office-panel rounded-xl border border-line-200 bg-paper-0 p-3.5">
      <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500">{title}</h4>
      {items.length === 0 ? (
        <p className="mt-2 text-xs text-ink-500">{empty}</p>
      ) : (
        <ul className="mt-2 divide-y divide-line-100">
          {items.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => onSelect(a)}
                className="flex w-full items-center justify-between gap-2 py-1.5 text-left text-xs text-ink-800 transition-colors hover:text-ink-950"
              >
                <span className="truncate">{a.title}</span>
                <span className="office-num shrink-0 text-[10px] text-ink-500">
                  {showSize ? formatBytes(a.sizeBytes) : a.kind.toUpperCase()}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}