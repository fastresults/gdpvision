import { useServerFn } from "@tanstack/react-start";
import { FileSpreadsheet, FileText, Film, Image as ImageIcon, Music, Pause, Presentation, Sparkles } from "lucide-react";
import { VideoPlayIcon } from "@/components/media/VideoPlayIcon";
import { useEffect, useRef, useState } from "react";

import { formatBytes, formatDuration, type AssetKind, type MinistryAsset } from "@/lib/office/assets";
import { getAssetDownloadUrl } from "@/lib/office/assets.functions";

function KindIcon({ kind, size = 20 }: { kind: AssetKind; size?: number }) {
  if (kind === "spreadsheet") return <FileSpreadsheet size={size} />;
  if (kind === "slides") return <Presentation size={size} />;
  if (kind === "image") return <ImageIcon size={size} />;
  if (kind === "video") return <Film size={size} />;
  if (kind === "audio") return <Music size={size} />;
  return <FileText size={size} />;
}

export function AssetCardPreview({ asset }: { asset: MinistryAsset }) {
  const meta = asset.previewMeta;
  const ext = (meta?.extension || asset.fileName.split(".").pop() || asset.kind).toUpperCase().slice(0, 6);

  // Thumbnail image (images, PDF first page, video poster, audio waveform PNG)
  if (asset.thumbnailUrl) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-paper-100">
        <img src={asset.thumbnailUrl} alt={asset.title} className="h-full w-full object-cover" />
        {asset.kind === "pdf" && meta?.pages ? (
          <span className="office-num absolute bottom-1.5 right-1.5 rounded bg-ink-950/80 px-1.5 py-0.5 text-[10px] text-paper-0">
            {meta.pages} {meta.pages === 1 ? "pg" : "pp"}
          </span>
        ) : null}
        {(asset.kind === "audio" || asset.kind === "video") && meta?.durationSec ? (
          <span className="office-num absolute bottom-1.5 right-1.5 rounded bg-ink-950/80 px-1.5 py-0.5 text-[10px] text-paper-0">
            {formatDuration(meta.durationSec)}
          </span>
        ) : null}
      </div>
    );
  }

  // Audio waveform SVG fallback
  if (asset.kind === "audio" && meta?.peaks && meta.peaks.length > 0) {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-paper-100 px-4">
        <svg viewBox="0 0 220 64" className="h-14 w-full" aria-hidden="true">
          {meta.peaks.slice(0, 44).map((p, i) => {
            const h = Math.max(6, Math.round(p * 52));
            return <rect key={i} x={i * 5} y={32 - h / 2} width={3} height={h} rx={1.5} fill="var(--gold-500)" />;
          })}
        </svg>
        {meta.durationSec ? (
          <span className="office-num absolute bottom-1.5 right-1.5 rounded bg-ink-950/80 px-1.5 py-0.5 text-[10px] text-paper-0">
            {formatDuration(meta.durationSec)}
          </span>
        ) : null}
      </div>
    );
  }

  // CSV / spreadsheet mini table or mini chart
  if (meta?.tableHeaders && meta.tableHeaders.length > 0) {
    const cols = meta.tableHeaders.slice(0, 3);
    const rows = (meta.tableRows ?? []).slice(0, 3);
    return (
      <div className="flex h-full w-full flex-col justify-between bg-paper-50 p-2.5 text-left">
        <table className="w-full table-fixed border-collapse text-[9px] text-ink-700">
          <thead>
            <tr className="border-b border-line-200 font-semibold text-ink-950">
              {cols.map((h, i) => (
                <th key={i} className="truncate pb-0.5 pr-1 text-left">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri} className="border-b border-line-100 last:border-0">
                {cols.map((_, ci) => (
                  <td key={ci} className="truncate py-0.5 pr-1">{r[ci] ?? ""}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-400">{ext}</span>
      </div>
    );
  }

  // Text / Word excerpt paper card
  if (meta?.excerpt) {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-paper-50 p-3 text-left">
        <p className="line-clamp-4 font-serif text-[11px] leading-relaxed text-ink-700">{meta.excerpt}</p>
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-400">{ext}</span>
      </div>
    );
  }

  // Engraved type badge fallback (never blank)
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-paper-100">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-line-200 bg-paper-0 text-gold-500">
        <KindIcon kind={asset.kind} size={22} />
      </div>
      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700">{ext}</span>
      <span className="office-num text-[10px] text-ink-500">{formatBytes(asset.sizeBytes)}</span>
    </div>
  );
}

export function AssetDrawerPreview({
  asset,
  onSummarise,
  summarising,
}: {
  asset: MinistryAsset;
  onSummarise?: () => void;
  summarising?: boolean;
}) {
  const fetchUrl = useServerFn(getAssetDownloadUrl);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [pdfPage, setPdfPage] = useState(1);
  const [pdfTotal, setPdfTotal] = useState(asset.previewMeta?.pages ?? 1);
  const [playing, setPlaying] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [sortCol, setSortCol] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setMediaUrl(null);
    setPdfPage(1);
    setPdfTotal(asset.previewMeta?.pages ?? 1);
    setPlaying(false);
    setHasPlayedOnce(false);
    if (asset.kind === "audio" || asset.kind === "video" || asset.kind === "pdf") {
      void fetchUrl({ data: { assetId: asset.id } })
        .then((res) => setMediaUrl(res.url))
        .catch(() => undefined);
    }
  }, [asset.id, asset.kind, asset.previewMeta?.pages, fetchUrl]);

  // Render current PDF page on canvas when mediaUrl or pdfPage changes
  useEffect(() => {
    if (asset.kind !== "pdf" || !mediaUrl || !canvasRef.current) return;
    let cancelled = false;
    void (async () => {
      try {
        const pdfjsLib = await import("pdfjs-dist");
        const workerMod = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;
        const pdf = await pdfjsLib.getDocument(mediaUrl).promise;
        if (cancelled) return;
        setPdfTotal(pdf.numPages);
        const page = await pdf.getPage(Math.min(pdfPage, pdf.numPages));
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: Math.min(1.4, 520 / Math.max(1, base.width)) });
        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext("2d");
        if (ctx) await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      } catch {
        // Fallback to thumbnailUrl if PDF fails to stream
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [asset.kind, mediaUrl, pdfPage]);

  const meta = asset.previewMeta;

  if (asset.kind === "pdf") {
    return (
      <div className="space-y-2 p-3">
        <div className="flex max-h-72 justify-center overflow-auto rounded-lg bg-paper-100 p-2">
          {mediaUrl ? (
            <canvas ref={canvasRef} className="max-w-full rounded shadow-sm" />
          ) : asset.thumbnailUrl ? (
            <img src={asset.thumbnailUrl} alt={asset.title} className="max-h-64 object-contain" />
          ) : null}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <button type="button" disabled={pdfPage <= 1} onClick={() => setPdfPage((p) => Math.max(1, p - 1))} className="btn-ghost px-2 py-1 text-xs">
              Prev
            </button>
            <span className="office-num text-ink-700">Page {pdfPage} / {pdfTotal}</span>
            <button type="button" disabled={pdfPage >= pdfTotal} onClick={() => setPdfPage((p) => Math.min(pdfTotal, p + 1))} className="btn-ghost px-2 py-1 text-xs">
              Next
            </button>
          </div>
          {onSummarise ? (
            <button type="button" disabled={summarising} onClick={onSummarise} className="btn-secondary gap-1 px-2.5 py-1 text-xs">
              <Sparkles size={12} /> {summarising ? "Summarising…" : "Summarise"}
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  if (asset.kind === "audio") {
    const togglePlay = () => {
      const el = audioRef.current;
      if (!el) return;
      if (el.paused) {
        void el.play();
        setPlaying(true);
        setHasPlayedOnce(true);
      } else {
        el.pause();
        setPlaying(false);
      }
    };
    const cycleSpeed = () => {
      const next = speed === 1 ? 1.25 : speed === 1.25 ? 1.5 : speed === 1.5 ? 2 : 1;
      setSpeed(next);
      if (audioRef.current) audioRef.current.playbackRate = next;
    };
    return (
      <div className="space-y-2.5 p-4">
        {meta?.peaks && meta.peaks.length > 0 ? (
          <svg viewBox="0 0 220 48" className="h-12 w-full" aria-hidden="true">
            {meta.peaks.slice(0, 44).map((p, i) => {
              const h = Math.max(4, Math.round(p * 42));
              return <rect key={i} x={i * 5} y={24 - h / 2} width={3} height={h} rx={1.5} fill="var(--gold-500)" />;
            })}
          </svg>
        ) : null}
        {mediaUrl ? (
          <audio ref={audioRef} src={mediaUrl} controls onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} className="w-full" />
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <button type="button" disabled={!mediaUrl} onClick={togglePlay} className="btn-secondary gap-1 px-2.5 py-1 text-xs">
              {playing ? <Pause size={12} /> : <VideoPlayIcon size={12} pulsing={!hasPlayedOnce} />} {playing ? "Pause" : "Play"}
            </button>
            <button type="button" onClick={cycleSpeed} className="btn-ghost office-num px-2 py-1 text-xs">
              {speed}x
            </button>
            {meta?.durationSec ? <span className="office-num text-ink-500">{formatDuration(meta.durationSec)}</span> : null}
          </div>
          {onSummarise ? (
            <button type="button" disabled={summarising} onClick={onSummarise} className="btn-secondary gap-1 px-2.5 py-1 text-xs">
              <Sparkles size={12} /> {summarising ? "Summarising…" : "Summarise"}
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  if (asset.kind === "video" && mediaUrl) {
    return (
      <div className="bg-ink-950">
        <video src={mediaUrl} poster={asset.thumbnailUrl ?? undefined} controls className="max-h-64 w-full" />
      </div>
    );
  }

  if (meta?.tableHeaders && meta.tableHeaders.length > 0) {
    const rows = [...(meta.tableRows ?? [])];
    if (sortCol !== null) {
      rows.sort((a, b) => (a[sortCol] ?? "").localeCompare(b[sortCol] ?? "", undefined, { numeric: true }));
    }
    return (
      <div className="max-h-56 overflow-auto p-3">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-line-200 text-left text-ink-950">
              {meta.tableHeaders.map((h, i) => (
                <th key={i} className="pb-1.5 pr-3 font-semibold">
                  <button type="button" onClick={() => setSortCol(i)} className="hover:text-gold-500">
                    {h}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri} className="border-b border-line-100 text-ink-700 last:border-0">
                {meta.tableHeaders!.map((_, ci) => (
                  <td key={ci} className="py-1 pr-3">{r[ci] ?? ""}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (meta?.excerpt) {
    return (
      <div className="max-h-56 overflow-auto bg-paper-50 p-4">
        <p className="font-serif text-xs leading-relaxed text-ink-800">{meta.excerpt}</p>
      </div>
    );
  }

  if (asset.thumbnailUrl) {
    return <img src={asset.thumbnailUrl} alt={asset.title} className="max-h-56 w-full bg-paper-100 object-contain" />;
  }

  return (
    <div className="flex items-center gap-3 p-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-line-200 bg-paper-100 text-gold-500">
        <KindIcon kind={asset.kind} size={22} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink-950">{asset.fileName}</p>
        <p className="office-num text-xs text-ink-500">
          {asset.kind.toUpperCase()} · {formatBytes(asset.sizeBytes)} · v{asset.version}
        </p>
      </div>
    </div>
  );
}