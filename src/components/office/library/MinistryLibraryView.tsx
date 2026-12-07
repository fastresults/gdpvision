import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  BarChart3,
  FileSpreadsheet,
  FileText,
  Film,
  Folder,
  Grid,
  Image as ImageIcon,
  List,
  Music,
  Presentation,
  Search,
  Sparkles,
  Star,
  UploadCloud,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { OfficeThemeToggle } from "@/components/office/OfficeThemeToggle";
import { AssetDetailDrawer } from "@/components/office/library/AssetDetailDrawer";
import { AssetCardPreview } from "@/components/office/library/AssetPreview";
import { AssetStatsPanel } from "@/components/office/library/AssetStatsPanel";
import { useAssetUploader } from "@/components/office/library/useAssetUploader";
import {
  ASSET_FOLDERS,
  ASSET_KINDS,
  ASSET_SENSITIVITIES,
  formatBytes,
  type AssetFolder,
  type AssetKind,
  type AssetSensitivity,
  type MinistryAsset,
} from "@/lib/office/assets";
import { listMinistryAssets } from "@/lib/office/assets.functions";
import type { MinisterOfficePayload } from "@/lib/office/office.functions";
import type { OfficeTheme } from "@/lib/office/theme.functions";

function KindIcon({ kind, size = 18 }: { kind: AssetKind; size?: number }) {
  if (kind === "spreadsheet") return <FileSpreadsheet size={size} />;
  if (kind === "slides") return <Presentation size={size} />;
  if (kind === "image") return <ImageIcon size={size} />;
  if (kind === "video") return <Film size={size} />;
  if (kind === "audio") return <Music size={size} />;
  return <FileText size={size} />;
}

export function MinistryLibraryView({
  office,
  initialTheme = "light",
  initialAssetId,
}: {
  office: MinisterOfficePayload;
  initialTheme?: OfficeTheme;
  /** Open this document's detail on arrival (links from a directive's summary). */
  initialAssetId?: string;
}) {
  const queryClient = useQueryClient();
  const fetchAssets = useServerFn(listMinistryAssets);
  const [theme, setTheme] = useState<OfficeTheme>(initialTheme);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showStats, setShowStats] = useState(true);
  const [folderFilter, setFolderFilter] = useState<AssetFolder | "all" | "starred">("all");
  const [kindFilter, setKindFilter] = useState<AssetKind | "all">("all");
  const [sensitivityFilter, setSensitivityFilter] = useState<AssetSensitivity | "all">("all");
  const [search, setSearch] = useState("");
  const [dragging, setDragging] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(initialAssetId ?? null);
  const inputRef = useRef<HTMLInputElement>(null);

  const queryKey = ["ministry-assets", office.countryCode, office.ministry.id] as const;
  const { data } = useQuery({
    queryKey,
    queryFn: () => fetchAssets({ data: { countryCode: office.countryCode, ministryId: office.ministry.id } }),
  });

  const assets = data?.assets ?? [];
  const stats = data?.stats;
  const { queue, uploadFiles, clearQueue, backfillPreviews, backfilling } = useAssetUploader({
    countryCode: office.countryCode,
    ministryId: office.ministry.id,
    ministrySlug: office.ministry.slug,
    defaultFolder: folderFilter !== "all" && folderFilter !== "starred" ? folderFilter : undefined,
  });
  const missingPreviewCount = useMemo(
    () => assets.filter((a) => a.kind !== "image" && !a.thumbnailPath && !a.previewMeta).length,
    [assets],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      if (folderFilter === "starred" && !a.starred) return false;
      if (folderFilter !== "all" && folderFilter !== "starred" && a.folder !== folderFilter) return false;
      if (kindFilter !== "all" && a.kind !== kindFilter) return false;
      if (sensitivityFilter !== "all" && a.sensitivity !== sensitivityFilter) return false;
      if (q) {
        const hay = `${a.title} ${a.fileName} ${a.tags.join(" ")} ${a.uploadedByName ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [assets, folderFilter, kindFilter, sensitivityFilter, search]);

  const selectedAsset = useMemo(() => assets.find((a) => a.id === selectedId) ?? null, [assets, selectedId]);
  const refresh = () => void queryClient.invalidateQueries({ queryKey });

  return (
    <div
      className={
        theme === "dark"
          ? "theme-office-dark -mx-4 -my-4 min-h-[calc(100vh-4rem)] p-4 transition-colors sm:-mx-6 sm:p-6"
          : "bg-paper-50 transition-colors"
      }
    >
      <div className="space-y-4 pb-16">
        {/* Header */}
        <header className="office-panel flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line-200 bg-paper-0 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              to={`/console/${office.countryCode}/office/${office.ministry.slug}` as never}
              className="btn-ghost gap-1.5 px-2.5 py-1.5 text-xs"
            >
              <ArrowLeft size={14} /> Desk
            </Link>
            <div>
              <h1 className="text-base font-semibold text-ink-950">{office.ministry.name} · Ministry Vault</h1>
              <p className="text-xs text-ink-500">Private document &amp; asset library owned by this ministry office.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowStats((s) => !s)}
              className={showStats ? "btn-secondary gap-1.5 px-3 py-1.5 text-xs" : "btn-ghost gap-1.5 px-3 py-1.5 text-xs"}
            >
              <BarChart3 size={14} /> {showStats ? "Hide stats" : "Show stats"}
            </button>
            <button type="button" onClick={() => inputRef.current?.click()} className="btn-primary gap-1.5 px-3 py-1.5 text-xs">
              <UploadCloud size={14} /> Upload files
            </button>
            <OfficeThemeToggle theme={theme} onChange={setTheme} />
          </div>
        </header>

        {/* Drag & drop upload zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (e.dataTransfer.files.length > 0) void uploadFiles(e.dataTransfer.files);
          }}
          className={`office-panel flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-7 text-center transition-colors ${
            dragging ? "border-gold-500 bg-paper-100" : "border-line-200 bg-paper-0"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) void uploadFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <UploadCloud size={26} className="text-gold-500" />
          <p className="mt-2 text-sm font-medium text-ink-950">Drag and drop documents, spreadsheets, slides or media here</p>
          <p className="mt-0.5 text-xs text-ink-500">
            Up to 100 MB per file · Automatically classified by type and folder · Duplicates detected by fingerprint
          </p>
          <button type="button" onClick={() => inputRef.current?.click()} className="btn-secondary mt-3 px-3.5 py-1.5 text-xs">
            Choose files from computer
          </button>
        </div>

        {/* Upload progress queue */}
        {queue.length > 0 && (
          <section className="office-panel rounded-xl border border-line-200 bg-paper-0 p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">Upload queue</h2>
              <button type="button" onClick={clearQueue} className="btn-ghost px-2 py-0.5 text-[11px]">
                Clear
              </button>
            </div>
            <ul className="space-y-1.5 text-xs">
              {queue.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 rounded-lg bg-paper-50 px-3 py-1.5">
                  <span className="truncate font-medium text-ink-900">{item.fileName}</span>
                  <span className="shrink-0 font-mono text-[11px] text-ink-600">
                    {item.status === "done" && "Saved"}
                    {item.status === "duplicate" && "Already in library"}
                    {item.status === "error" && (item.error ?? "Failed")}
                    {(item.status === "hashing" || item.status === "uploading" || item.status === "saving") && `${item.progress}%`}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Statistics panel */}
        {showStats && stats && <AssetStatsPanel stats={stats} onSelectAsset={(a) => setSelectedId(a.id)} />}

        {/* Main library browser */}
        <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
          {/* Folders sidebar */}
          <aside className="office-panel h-fit rounded-xl border border-line-200 bg-paper-0 p-3">
            <h2 className="px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500">Folders</h2>
            <nav className="mt-2 space-y-0.5 text-xs">
              <FolderBtn active={folderFilter === "all"} label="All files" count={assets.length} onClick={() => setFolderFilter("all")} />
              <FolderBtn
                active={folderFilter === "starred"}
                label="Favourites"
                count={assets.filter((a) => a.starred).length}
                onClick={() => setFolderFilter("starred")}
              />
              <div className="my-2 border-t border-line-100" />
              {ASSET_FOLDERS.map((f) => (
                <FolderBtn
                  key={f.id}
                  active={folderFilter === f.id}
                  label={f.label}
                  count={assets.filter((a) => a.folder === f.id).length}
                  onClick={() => setFolderFilter(f.id)}
                />
              ))}
            </nav>
          </aside>

          {/* Files area */}
          <div className="space-y-3">
            {/* Toolbar */}
            <div className="office-panel flex flex-wrap items-center gap-2 rounded-xl border border-line-200 bg-paper-0 p-3">
              <div className="relative min-w-[200px] flex-1">
                <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search title, filename, tags…"
                  className="w-full rounded-lg border border-line-200 bg-paper-50 py-1.5 pl-8 pr-3 text-xs text-ink-950"
                />
              </div>
              <select
                aria-label="Filter by type"
                value={kindFilter}
                onChange={(e) => setKindFilter(e.target.value as AssetKind | "all")}
                className="rounded-lg border border-line-200 bg-paper-50 px-2.5 py-1.5 text-xs text-ink-900"
              >
                <option value="all">All types</option>
                {ASSET_KINDS.map((k) => (
                  <option key={k.id} value={k.id}>{k.label}</option>
                ))}
              </select>
              <select
                aria-label="Filter by sensitivity"
                value={sensitivityFilter}
                onChange={(e) => setSensitivityFilter(e.target.value as AssetSensitivity | "all")}
                className="rounded-lg border border-line-200 bg-paper-50 px-2.5 py-1.5 text-xs text-ink-900"
              >
                <option value="all">All sensitivity</option>
                {ASSET_SENSITIVITIES.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
              <div className="flex rounded-lg border border-line-200 p-0.5">
                <button
                  type="button"
                  aria-label="Grid view"
                  onClick={() => setView("grid")}
                  className={`rounded-md p-1.5 ${view === "grid" ? "bg-paper-100 text-ink-950" : "text-ink-500"}`}
                >
                  <Grid size={14} />
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  onClick={() => setView("list")}
                  className={`rounded-md p-1.5 ${view === "list" ? "bg-paper-100 text-ink-950" : "text-ink-500"}`}
                >
                  <List size={14} />
                </button>
              </div>
              {missingPreviewCount > 0 && (
                <button
                  type="button"
                  disabled={backfilling}
                  onClick={() => void backfillPreviews(assets)}
                  className="btn-secondary gap-1.5 px-2.5 py-1.5 text-xs"
                >
                  <Sparkles size={13} />
                  {backfilling ? "Generating…" : `Generate previews (${missingPreviewCount})`}
                </button>
              )}
            </div>

            {/* Empty state or items */}
            {filtered.length === 0 ? (
              <div className="office-panel rounded-xl border border-line-200 bg-paper-0 p-10 text-center text-sm text-ink-500">
                No files match this view. Drag files above to add them to {office.ministry.name}.
              </div>
            ) : view === "grid" ? (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setSelectedId(a.id)}
                    className="office-panel group flex flex-col overflow-hidden rounded-xl border border-line-200 bg-paper-0 text-left transition-colors hover:border-gold-500"
                  >
                    <div className="flex h-32 items-center justify-center overflow-hidden bg-paper-100">
                      <AssetCardPreview asset={a} />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-3">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <p className="line-clamp-2 text-sm font-medium text-ink-950">{a.title}</p>
                          {a.starred && <Star size={13} className="shrink-0 fill-gold-500 text-gold-500" />}
                        </div>
                        <p className="mt-1 text-[11px] text-ink-500">
                          {formatBytes(a.sizeBytes)} · {a.sensitivity} · v{a.version}
                        </p>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-[0.12em] text-ink-500">
                        <span>{ASSET_FOLDERS.find((f) => f.id === a.folder)?.shortLabel ?? a.folder}</span>
                        <span>{a.brainStatus === "sent" ? "In Brain" : ""}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="office-panel overflow-hidden rounded-xl border border-line-200 bg-paper-0">
                <ul className="divide-y divide-line-100">
                  {filtered.map((a) => (
                    <li key={a.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(a.id)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-xs transition-colors hover:bg-paper-50"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span className="text-gold-500"><KindIcon kind={a.kind} size={16} /></span>
                          <span className="truncate font-medium text-ink-950">{a.title}</span>
                          {a.starred && <Star size={12} className="shrink-0 fill-gold-500 text-gold-500" />}
                        </span>
                        <span className="office-num flex shrink-0 items-center gap-4 text-[11px] text-ink-500">
                          <span className="hidden sm:inline">{ASSET_FOLDERS.find((f) => f.id === a.folder)?.shortLabel}</span>
                          <span>{formatBytes(a.sizeBytes)}</span>
                          <span className="hidden md:inline">{new Date(a.createdAt).toLocaleDateString()}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      <AssetDetailDrawer
        asset={selectedAsset}
        open={Boolean(selectedAsset)}
        onClose={() => setSelectedId(null)}
        onChanged={refresh}
      />
    </div>
  );
}

function FolderBtn({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left transition-colors ${
        active ? "bg-paper-100 font-semibold text-ink-950" : "text-ink-700 hover:bg-paper-50"
      }`}
    >
      <span className="flex min-w-0 items-center gap-2">
        <Folder size={13} className={active ? "text-gold-500" : "text-ink-400"} />
        <span className="truncate">{label}</span>
      </span>
      <span className="office-num text-[10px] text-ink-500">{count}</span>
    </button>
  );
}