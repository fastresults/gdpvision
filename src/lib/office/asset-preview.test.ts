import { describe, expect, it } from "vitest";

import { getPreviewStrategy, normalizePeaks, parseCsvPreview } from "@/lib/office/asset-preview";
import { formatDuration } from "@/lib/office/assets";

describe("asset preview helpers", () => {
  it("maps asset kinds and file extensions to preview strategies", () => {
    expect(getPreviewStrategy("pdf", "application/pdf", "budget.pdf")).toBe("pdf");
    expect(getPreviewStrategy("audio", "audio/mpeg", "speech.mp3")).toBe("audio");
    expect(getPreviewStrategy("video", "video/mp4", "briefing.mp4")).toBe("video");
    expect(getPreviewStrategy("spreadsheet", "text/csv", "arrivals.csv")).toBe("csv");
    expect(getPreviewStrategy("other", "text/plain", "notes.txt")).toBe("text");
    expect(getPreviewStrategy("image", "image/png", "photo.png")).toBe("image");
    expect(getPreviewStrategy("slides", "application/vnd.openxmlformats-officedocument.presentationml.presentation", "deck.pptx")).toBe("badge");
  });

  it("parses CSV headers, sample rows, and first numeric chart series", () => {
    const csv = "Year,Arrivals,Growth\n2023,280000,4.2\n2024,310000,10.7\n2025,335000,8.1";
    const parsed = parseCsvPreview(csv);
    expect(parsed.headers).toEqual(["Year", "Arrivals", "Growth"]);
    expect(parsed.rows).toHaveLength(3);
    expect(parsed.chartSeries).toEqual([2023, 2024, 2025]);
  });

  it("normalizes audio waveform peaks between 0.08 and 1", () => {
    const samples = new Float32Array([0, 0.25, -0.5, 1, 0.1, -0.2, 0, 0.4]);
    const peaks = normalizePeaks(samples, 4);
    expect(peaks).toHaveLength(4);
    expect(Math.max(...peaks)).toBe(1);
    expect(Math.min(...peaks)).toBeGreaterThanOrEqual(0.08);
  });

  it("formats media durations cleanly", () => {
    expect(formatDuration(0)).toBe("0:00");
    expect(formatDuration(65)).toBe("1:05");
    expect(formatDuration(3661)).toBe("1:01:01");
  });
});