export type AssetFolder =
  | "cabinet"
  | "speeches"
  | "reports"
  | "contracts"
  | "media"
  | "correspondence"
  | "other";

export type AssetKind =
  | "pdf"
  | "word"
  | "spreadsheet"
  | "slides"
  | "image"
  | "video"
  | "audio"
  | "other";

export type AssetSensitivity = "public" | "internal" | "confidential" | "restricted";
export type AssetBrainStatus = "not_sent" | "sent" | "blocked";

export interface AssetPreviewMeta {
  pages?: number;
  durationSec?: number;
  peaks?: number[];
  excerpt?: string;
  tableHeaders?: string[];
  tableRows?: string[][];
  chartSeries?: number[];
  extension?: string;
}

export const MAX_ASSET_BYTES = 100 * 1024 * 1024; // 100 MB
export const DEFAULT_ALLOWANCE_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB

export const ASSET_FOLDERS: ReadonlyArray<{ id: AssetFolder; label: string; shortLabel: string }> = [
  { id: "cabinet", label: "Cabinet papers", shortLabel: "Cabinet" },
  { id: "speeches", label: "Speeches & press", shortLabel: "Speeches" },
  { id: "reports", label: "Reports", shortLabel: "Reports" },
  { id: "contracts", label: "Contracts & agreements", shortLabel: "Contracts" },
  { id: "media", label: "Media (photos & video)", shortLabel: "Media" },
  { id: "correspondence", label: "Correspondence", shortLabel: "Letters" },
  { id: "other", label: "Other", shortLabel: "Other" },
];

export const ASSET_KINDS: ReadonlyArray<{ id: AssetKind; label: string; colorVar: string }> = [
  { id: "pdf", label: "PDF", colorVar: "var(--sector-01)" },
  { id: "word", label: "Word", colorVar: "var(--sector-02)" },
  { id: "spreadsheet", label: "Spreadsheets", colorVar: "var(--sector-03)" },
  { id: "slides", label: "Slides", colorVar: "var(--sector-04)" },
  { id: "image", label: "Images", colorVar: "var(--sector-05)" },
  { id: "video", label: "Video", colorVar: "var(--sector-06)" },
  { id: "audio", label: "Audio", colorVar: "var(--sector-07)" },
  { id: "other", label: "Other", colorVar: "var(--ink-400)" },
];

export const ASSET_SENSITIVITIES: ReadonlyArray<{ id: AssetSensitivity; label: string; note: string }> = [
  { id: "public", label: "Public", note: "Safe for public release" },
  { id: "internal", label: "Internal", note: "Ministry team only" },
  { id: "confidential", label: "Confidential", note: "Senior officials & Cabinet" },
  { id: "restricted", label: "Restricted", note: "Hidden from AI unless approved" },
];

export interface MinistryAsset {
  id: string;
  countryCode: string;
  ministryId: string;
  ministrySlug: string;
  folder: AssetFolder;
  title: string;
  fileName: string;
  storagePath: string;
  thumbnailPath: string | null;
  thumbnailUrl?: string | null;
  previewMeta: AssetPreviewMeta | null;
  mimeType: string;
  kind: AssetKind;
  sizeBytes: number;
  sha256: string;
  sensitivity: AssetSensitivity;
  tags: string[];
  starred: boolean;
  version: number;
  parentAssetId: string | null;
  uploadedBy: string;
  uploadedByName: string | null;
  brainStatus: AssetBrainStatus;
  brainSourceId: string | null;
  chamberRefs: string[];
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AssetKindBucket {
  kind: AssetKind;
  label: string;
  colorVar: string;
  count: number;
  bytes: number;
  pct: number;
}

export interface AssetFolderBucket {
  folder: AssetFolder;
  label: string;
  count: number;
  bytes: number;
}

export interface AssetActivityBucket {
  label: string;
  count: number;
}

export interface MinistryAssetStats {
  totalCount: number;
  totalBytes: number;
  allowanceBytes: number;
  usedPct: number;
  addedThisWeek: number;
  totalPdfPages: number;
  totalMediaSeconds: number;
  byKind: AssetKindBucket[];
  byFolder: AssetFolderBucket[];
  activity90d: AssetActivityBucket[];
  recent: MinistryAsset[];
  largest: MinistryAsset[];
  needsReview: MinistryAsset[];
  untagged: MinistryAsset[];
}

export function classifyAssetKind(mimeType: string, fileName: string): AssetKind {
  const mime = (mimeType || "").toLowerCase();
  const ext = (fileName.split(".").pop() || "").toLowerCase();

  if (mime === "application/pdf" || ext === "pdf") return "pdf";
  if (
    mime.includes("wordprocessingml") ||
    mime === "application/msword" ||
    mime === "application/rtf" ||
    ext === "doc" ||
    ext === "docx" ||
    ext === "rtf" ||
    ext === "odt"
  ) {
    return "word";
  }
  if (
    mime.includes("spreadsheetml") ||
    mime === "application/vnd.ms-excel" ||
    mime === "text/csv" ||
    ext === "xls" ||
    ext === "xlsx" ||
    ext === "csv" ||
    ext === "ods"
  ) {
    return "spreadsheet";
  }
  if (
    mime.includes("presentationml") ||
    mime === "application/vnd.ms-powerpoint" ||
    ext === "ppt" ||
    ext === "pptx" ||
    ext === "key" ||
    ext === "odp"
  ) {
    return "slides";
  }
  if (mime.startsWith("image/") || ["png", "jpg", "jpeg", "webp", "gif", "svg", "heic", "avif"].includes(ext)) {
    return "image";
  }
  if (mime.startsWith("video/") || ["mp4", "mov", "webm", "mkv", "avi"].includes(ext)) {
    return "video";
  }
  if (mime.startsWith("audio/") || ["mp3", "wav", "m4a", "ogg", "flac"].includes(ext)) {
    return "audio";
  }
  return "other";
}

export function suggestAssetFolder(fileName: string, kind: AssetKind): AssetFolder {
  const lower = fileName.toLowerCase().replace(/[_-]+/g, " ");
  if (/\b(cabinet|agenda|minute|memo|memorandum|paper)\b/.test(lower)) return "cabinet";
  if (/\b(speech|press|release|statement|remarks|op-?ed|talking.?points|comms)\b/.test(lower)) return "speeches";
  if (/\b(contract|agreement|mou|treaty|lease|procurement|tender|grant|loan)\b/.test(lower)) return "contracts";
  if (/\b(report|brief|briefing|review|audit|budget|forecast|outlook|survey|stats|kpi)\b/.test(lower)) return "reports";
  if (/\b(letter|correspondence|invitation|reply|notice)\b/.test(lower)) return "correspondence";
  if (kind === "image" || kind === "video" || kind === "audio") return "media";
  if (kind === "spreadsheet" || kind === "slides") return "reports";
  return "other";
}

export function sanitizeFileName(name: string): string {
  const trimmed = name.trim() || "document";
  return trimmed.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 140);
}

export function validateAssetUpload(fileName: string, sizeBytes: number): { ok: true } | { ok: false; error: string } {
  if (!fileName.trim()) return { ok: false, error: "File name is required." };
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) return { ok: false, error: "File is empty." };
  if (sizeBytes > MAX_ASSET_BYTES) {
    return { ok: false, error: `File exceeds the ${formatBytes(MAX_ASSET_BYTES)} limit.` };
  }
  return { ok: true };
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value >= 10 || i === 0 ? Math.round(value) : value.toFixed(1)} ${units[i]}`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const total = Math.round(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function computeAssetStats(
  assets: MinistryAsset[],
  allowanceBytes = DEFAULT_ALLOWANCE_BYTES,
  now = new Date(),
): MinistryAssetStats {
  const totalCount = assets.length;
  const totalBytes = assets.reduce((sum, a) => sum + Math.max(0, a.sizeBytes), 0);
  const usedPct = allowanceBytes > 0 ? Math.min(100, Math.round((totalBytes / allowanceBytes) * 1000) / 10) : 0;

  const weekAgoMs = now.getTime() - 7 * 86_400_000;
  const addedThisWeek = assets.filter((a) => new Date(a.createdAt).getTime() >= weekAgoMs).length;
  const totalPdfPages = assets.reduce(
    (sum, a) => sum + (a.kind === "pdf" ? Math.max(0, a.previewMeta?.pages ?? 0) : 0),
    0,
  );
  const totalMediaSeconds = assets.reduce(
    (sum, a) => sum + (a.kind === "audio" || a.kind === "video" ? Math.max(0, a.previewMeta?.durationSec ?? 0) : 0),
    0,
  );

  const byKind: AssetKindBucket[] = ASSET_KINDS.map((k) => {
    const matching = assets.filter((a) => a.kind === k.id);
    const count = matching.length;
    const bytes = matching.reduce((s, a) => s + a.sizeBytes, 0);
    const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
    return { kind: k.id, label: k.label, colorVar: k.colorVar, count, bytes, pct };
  });

  const byFolder: AssetFolderBucket[] = ASSET_FOLDERS.map((f) => {
    const matching = assets.filter((a) => a.folder === f.id);
    return {
      folder: f.id,
      label: f.label,
      count: matching.length,
      bytes: matching.reduce((s, a) => s + a.sizeBytes, 0),
    };
  });

  // 6 bi-weekly buckets covering the last 90 days
  const bucketDays = 15;
  const activity90d: AssetActivityBucket[] = Array.from({ length: 6 }, (_, idx) => {
    const endMs = now.getTime() - (5 - idx) * bucketDays * 86_400_000;
    const startMs = endMs - bucketDays * 86_400_000;
    const d = new Date(endMs);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const count = assets.filter((a) => {
      const t = new Date(a.createdAt).getTime();
      return t > startMs && t <= endMs;
    }).length;
    return { label, count };
  });

  const recent = [...assets]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);
  const largest = [...assets].sort((a, b) => b.sizeBytes - a.sizeBytes).slice(0, 5);
  const needsReview = assets
    .filter((a) => a.brainStatus === "not_sent" && a.sensitivity !== "restricted")
    .slice(0, 5);
  const untagged = assets.filter((a) => a.folder === "other" || a.tags.length === 0).slice(0, 5);

  return {
    totalCount,
    totalBytes,
    allowanceBytes,
    usedPct,
    addedThisWeek,
    totalPdfPages,
    totalMediaSeconds,
    byKind,
    byFolder,
    activity90d,
    recent,
    largest,
    needsReview,
    untagged,
  };
}