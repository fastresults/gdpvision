import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, FolderOpen, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";

import { useAssetUploader } from "@/components/office/library/useAssetUploader";
import { formatBytes } from "@/lib/office/assets";
import { listMinistryAssets } from "@/lib/office/assets.functions";

export function LibraryDeskStrip({
  countryCode,
  ministryId,
  ministrySlug,
}: {
  countryCode: string;
  ministryId: string;
  ministrySlug: string;
}) {
  const fetchAssets = useServerFn(listMinistryAssets);
  const { data } = useQuery({
    queryKey: ["ministry-assets", countryCode, ministryId],
    queryFn: () => fetchAssets({ data: { countryCode, ministryId } }),
    staleTime: 30_000,
  });
  const { queue, uploadFiles } = useAssetUploader({ countryCode, ministryId, ministrySlug });
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const stats = data?.stats;
  const activeUploads = queue.filter((q) => q.status === "hashing" || q.status === "uploading" || q.status === "saving").length;

  return (
    <section
      aria-label="Ministry Vault Library"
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
      className={`office-panel rounded-xl border p-3.5 transition-colors ${
        dragging ? "border-gold-500 bg-paper-100" : "border-line-200 bg-paper-0"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-paper-100 text-gold-500">
            <FolderOpen size={18} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink-950">Ministry Vault · Document Library</h2>
            <p className="text-xs text-ink-500">
              <span className="font-mono tabular-nums text-ink-800">{stats?.totalCount ?? 0}</span> files ·{" "}
              <span className="font-mono tabular-nums text-ink-800">{formatBytes(stats?.totalBytes ?? 0)}</span> used ·{" "}
              <span className="font-mono tabular-nums text-ink-800">{stats?.addedThisWeek ?? 0}</span> added this week
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="btn-secondary gap-1.5 px-3 py-1.5 text-xs"
          >
            <UploadCloud size={14} />
            {activeUploads > 0 ? `Uploading ${activeUploads}…` : "Drop files here or upload"}
          </button>
          <Link
            to={`/console/${countryCode}/office/${ministrySlug}/library` as never}
            className="btn-primary gap-1.5 px-3 py-1.5 text-xs"
          >
            Open Library <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
}