import { describe, expect, it } from "vitest";

import {
  classifyAssetKind,
  computeAssetStats,
  formatBytes,
  MAX_ASSET_BYTES,
  suggestAssetFolder,
  validateAssetUpload,
  type MinistryAsset,
} from "./assets";

function makeAsset(overrides: Partial<MinistryAsset>): MinistryAsset {
  return {
    id: "a1",
    countryCode: "ATG",
    ministryId: "m1",
    ministrySlug: "tourism",
    folder: "reports",
    title: "Q3 Tourism Outlook",
    fileName: "q3-tourism-outlook.pdf",
    storagePath: "ATG/tourism/a1/q3-tourism-outlook.pdf",
    thumbnailPath: null,
    previewMeta: null,
    mimeType: "application/pdf",
    kind: "pdf",
    sizeBytes: 2_000_000,
    sha256: "abc123",
    sensitivity: "internal",
    tags: ["tourism"],
    starred: false,
    version: 1,
    parentAssetId: null,
    uploadedBy: "u1",
    uploadedByName: "Minister",
    brainStatus: "not_sent",
    brainSourceId: null,
    chamberRefs: [],
    notes: null,
    createdAt: "2026-12-03T12:00:00Z",
    updatedAt: "2026-12-03T12:00:00Z",
    ...overrides,
  };
}

describe("Ministry Vault asset rules", () => {
  it("classifies document, spreadsheet, slide, media and fallback types", () => {
    expect(classifyAssetKind("application/pdf", "paper.pdf")).toBe("pdf");
    expect(classifyAssetKind("application/vnd.openxmlformats-officedocument.wordprocessingml.document", "memo.docx")).toBe("word");
    expect(classifyAssetKind("text/csv", "arrivals.csv")).toBe("spreadsheet");
    expect(classifyAssetKind("", "deck.pptx")).toBe("slides");
    expect(classifyAssetKind("image/jpeg", "port.jpg")).toBe("image");
    expect(classifyAssetKind("video/mp4", "clip.mp4")).toBe("video");
    expect(classifyAssetKind("audio/mpeg", "radio.mp3")).toBe("audio");
    expect(classifyAssetKind("application/octet-stream", "archive.bin")).toBe("other");
  });

  it("suggests folders from filename and kind", () => {
    expect(suggestAssetFolder("Cabinet_Memo_Tourism.pdf", "pdf")).toBe("cabinet");
    expect(suggestAssetFolder("Press_Release_Cruise_Season.docx", "word")).toBe("speeches");
    expect(suggestAssetFolder("Airport_Expansion_MOU.pdf", "pdf")).toBe("contracts");
    expect(suggestAssetFolder("Annual_Budget_Report_2026.pdf", "pdf")).toBe("reports");
    expect(suggestAssetFolder("Opening_Ceremony.jpg", "image")).toBe("media");
    expect(suggestAssetFolder("random_notes.txt", "other")).toBe("other");
  });

  it("validates upload size and rejects empty or oversized files", () => {
    expect(validateAssetUpload("ok.pdf", 1024).ok).toBe(true);
    expect(validateAssetUpload("", 1024).ok).toBe(false);
    expect(validateAssetUpload("empty.pdf", 0).ok).toBe(false);
    expect(validateAssetUpload("huge.mp4", MAX_ASSET_BYTES + 1).ok).toBe(false);
  });

  it("computes document statistics, weekly additions, review and untagged lists", () => {
    const now = new Date("2026-12-04T12:00:00Z");
    const assets = [
      makeAsset({ id: "1", kind: "pdf", folder: "cabinet", sizeBytes: 5_000_000, createdAt: "2026-12-03T10:00:00Z", tags: ["cabinet"] }),
      makeAsset({ id: "2", kind: "spreadsheet", folder: "reports", sizeBytes: 1_000_000, createdAt: "2026-11-01T10:00:00Z", tags: [] }),
      makeAsset({ id: "3", kind: "image", folder: "other", sizeBytes: 500_000, sensitivity: "restricted", createdAt: "2026-12-02T10:00:00Z", tags: [] }),
    ];
    const stats = computeAssetStats(assets, 100_000_000, now);
    expect(stats.totalCount).toBe(3);
    expect(stats.totalBytes).toBe(6_500_000);
    expect(stats.usedPct).toBe(6.5);
    expect(stats.addedThisWeek).toBe(2);
    expect(stats.byKind.find((k) => k.kind === "pdf")?.count).toBe(1);
    expect(stats.byFolder.find((f) => f.folder === "cabinet")?.count).toBe(1);
    expect(stats.largest[0]?.id).toBe("1");
    expect(stats.needsReview.map((a) => a.id)).toEqual(["1", "2"]);
    expect(stats.untagged.map((a) => a.id)).toEqual(["2", "3"]);
    expect(formatBytes(6_500_000)).toBe("6.2 MB");
  });
});