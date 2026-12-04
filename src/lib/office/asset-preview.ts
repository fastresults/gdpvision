import type { AssetKind, AssetPreviewMeta } from "@/lib/office/assets";

export type PreviewStrategy = "pdf" | "audio" | "video" | "csv" | "text" | "image" | "badge";

export function fileExtension(fileName: string): string {
  const parts = fileName.trim().split(".");
  if (parts.length < 2) return "";
  return (parts.pop() ?? "").toLowerCase().slice(0, 8);
}

export function getPreviewStrategy(kind: AssetKind, mimeType: string, fileName: string): PreviewStrategy {
  const mime = (mimeType || "").toLowerCase();
  const ext = fileExtension(fileName);

  if (kind === "image") return "image";
  if (kind === "pdf" || mime === "application/pdf" || ext === "pdf") return "pdf";
  if (kind === "audio" || mime.startsWith("audio/")) return "audio";
  if (kind === "video" || mime.startsWith("video/")) return "video";
  if (mime === "text/csv" || ext === "csv" || ext === "tsv") return "csv";
  if (
    mime.startsWith("text/") ||
    mime === "application/json" ||
    ["txt", "md", "markdown", "json", "rtf", "log"].includes(ext)
  ) {
    return "text";
  }
  return "badge";
}

export function normalizePeaks(samples: Float32Array, bars = 44): number[] {
  if (samples.length === 0 || bars <= 0) return [];
  const blockSize = Math.max(1, Math.floor(samples.length / bars));
  const raw: number[] = [];
  let maxVal = 0;
  for (let i = 0; i < bars; i += 1) {
    const start = i * blockSize;
    const end = Math.min(samples.length, start + blockSize);
    let peak = 0;
    for (let j = start; j < end; j += 1) {
      const v = Math.abs(samples[j] ?? 0);
      if (v > peak) peak = v;
    }
    raw.push(peak);
    if (peak > maxVal) maxVal = peak;
  }
  const norm = maxVal > 0 ? maxVal : 1;
  return raw.map((v) => Math.max(0.08, Math.round((v / norm) * 100) / 100));
}

export function parseCsvPreview(text: string): {
  headers: string[];
  rows: string[][];
  chartSeries: number[];
} {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 12);
  if (lines.length === 0) return { headers: [], rows: [], chartSeries: [] };

  const delimiter = (lines[0]?.includes("\t") ? "\t" : ",");
  const splitRow = (line: string) =>
    line
      .split(delimiter)
      .map((cell) => cell.replace(/^"|"$/g, "").trim())
      .slice(0, 6);

  const headers = splitRow(lines[0] ?? "");
  const rows = lines.slice(1, 6).map(splitRow);

  let chartSeries: number[] = [];
  for (let col = 0; col < headers.length; col += 1) {
    const nums = rows
      .map((r) => Number((r[col] ?? "").replace(/[$,%\s]/g, "")))
      .filter((n) => Number.isFinite(n));
    if (nums.length >= 2) {
      chartSeries = nums;
      break;
    }
  }
  return { headers, rows, chartSeries };
}

async function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png", 0.88);
  });
}

async function renderPdfPreview(file: File): Promise<{ thumbnailBlob: Blob | null; previewMeta: AssetPreviewMeta }> {
  const pdfjsLib = await import("pdfjs-dist");
  const workerMod = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;

  const data = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  const page = await pdf.getPage(1);
  const baseViewport = page.getViewport({ scale: 1 });
  const scale = Math.min(1.5, 640 / Math.max(1, baseViewport.width));
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  const ctx = canvas.getContext("2d");
  if (ctx) {
    await page.render({ canvasContext: ctx, viewport, canvas }).promise;
  }

  let excerpt = "";
  try {
    const textContent = await page.getTextContent();
    excerpt = textContent.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 320);
  } catch {
    // Text extraction is optional
  }

  const thumbnailBlob = await canvasToPngBlob(canvas);
  return {
    thumbnailBlob,
    previewMeta: {
      pages: pdf.numPages,
      excerpt: excerpt || undefined,
      extension: "pdf",
    },
  };
}

async function renderAudioPreview(file: File): Promise<{ thumbnailBlob: Blob | null; previewMeta: AssetPreviewMeta }> {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const buf = await file.arrayBuffer();
    const decoded = await ctx.decodeAudioData(buf.slice(0));
    const peaks = normalizePeaks(decoded.getChannelData(0), 44);
    const durationSec = Math.round(decoded.duration);

    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 180;
    const g = canvas.getContext("2d");
    if (g) {
      g.fillStyle = "#f5f3ee";
      g.fillRect(0, 0, canvas.width, canvas.height);
      const barW = 6;
      const gap = 4;
      const startX = Math.max(16, Math.floor((canvas.width - peaks.length * (barW + gap)) / 2));
      const midY = canvas.height / 2;
      g.fillStyle = "#b8893c";
      peaks.forEach((p, idx) => {
        const h = Math.max(10, Math.round(p * (canvas.height * 0.72)));
        const x = startX + idx * (barW + gap);
        g.fillRect(x, midY - h / 2, barW, h);
      });
    }
    const thumbnailBlob = await canvasToPngBlob(canvas);
    return {
      thumbnailBlob,
      previewMeta: { durationSec, peaks, extension: fileExtension(file.name) || "audio" },
    };
  } finally {
    await ctx.close().catch(() => undefined);
  }
}

async function renderVideoPreview(file: File): Promise<{ thumbnailBlob: Blob | null; previewMeta: AssetPreviewMeta }> {
  const url = URL.createObjectURL(file);
  try {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = url;

    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error("Could not read video metadata"));
    });

    const durationSec = Number.isFinite(video.duration) ? Math.round(video.duration) : 0;
    const seekTo = durationSec > 1 ? Math.min(1.2, durationSec * 0.15) : 0;
    video.currentTime = seekTo;
    await new Promise<void>((resolve) => {
      video.onseeked = () => resolve();
      setTimeout(() => resolve(), 1500);
    });

    const w = Math.min(640, video.videoWidth || 640);
    const h = Math.round(w * ((video.videoHeight || 360) / (video.videoWidth || 640)));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.drawImage(video, 0, 0, w, h);
    const thumbnailBlob = await canvasToPngBlob(canvas);

    return {
      thumbnailBlob,
      previewMeta: { durationSec, extension: fileExtension(file.name) || "video" },
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function makeAssetPreview(
  file: File,
  kind: AssetKind,
): Promise<{ thumbnailBlob: Blob | null; previewMeta: AssetPreviewMeta }> {
  const ext = fileExtension(file.name);
  const strategy = getPreviewStrategy(kind, file.type, file.name);

  try {
    if (strategy === "pdf") return await renderPdfPreview(file);
    if (strategy === "audio") return await renderAudioPreview(file);
    if (strategy === "video") return await renderVideoPreview(file);
    if (strategy === "csv") {
      const sample = await file.slice(0, 16_384).text();
      const parsed = parseCsvPreview(sample);
      return {
        thumbnailBlob: null,
        previewMeta: {
          tableHeaders: parsed.headers,
          tableRows: parsed.rows,
          chartSeries: parsed.chartSeries.length >= 2 ? parsed.chartSeries : undefined,
          extension: ext || "csv",
        },
      };
    }
    if (strategy === "text") {
      const sample = await file.slice(0, 8192).text();
      const excerpt = sample.replace(/\s+/g, " ").trim().slice(0, 320);
      return {
        thumbnailBlob: null,
        previewMeta: { excerpt: excerpt || undefined, extension: ext || "txt" },
      };
    }
  } catch {
    // Never block uploads on preview generation failure
  }

  return { thumbnailBlob: null, previewMeta: { extension: ext || kind } };
}