import { describe, expect, it } from "vitest";
import {
  PRESENT_TOUR_CATALOG,
  filterPublicTours,
  validateChapters,
  type PresentTourRecord,
} from "@/lib/present-tours";

describe("present-tours catalog & validation", () => {
  it("includes all 10 Chambers, Sovereign Corpus, Antigua Second Brain, and 4 Antigua walkthroughs", () => {
    expect(PRESENT_TOUR_CATALOG).toHaveLength(20);
    const keys = PRESENT_TOUR_CATALOG.map((c) => c.cardKey);
    expect(keys).toContain("present:chamber-01");
    expect(keys).toContain("present-antigua:master");
    expect(keys).toContain("present-antigua:fdi");
    expect(keys).toContain("present-antigua:shock");
    expect(keys).toContain("present-antigua:delivery");
    expect(keys).toContain("present:chamber-10");
    expect(keys).toContain("present:sovereign-corpus");
    expect(keys).toContain("present:antigua-brain");
    expect(keys).toContain("present:vault");
    expect(keys).toContain("present:minister-desk");
    expect(keys).toContain("present:platform-wiring");
    expect(keys).toContain("present:full-presentation");
  });

  it("accepts strictly increasing chapters within video duration", () => {
    const res = validateChapters(
      [
        { title: "Hook", startSec: 0, press: "Open", result: "Loads view" },
        { title: "Step 1", startSec: 18, press: "Click", result: "Shows data" },
        { title: "Outcome", startSec: 52, press: "Review", result: "Brief ready" },
      ],
      75,
    );
    expect(res.valid).toBe(true);
  });

  it("opens Chamber 10 in the Sector Growth and Delivery Studio", () => {
    expect(PRESENT_TOUR_CATALOG.find((entry) => entry.cardKey === "present:chamber-10")?.routePattern)
      .toBe("/admin/countries/ATG/sector");
  });

  it("rejects non-increasing chapter timestamps", () => {
    const res = validateChapters(
      [
        { title: "Hook", startSec: 0, press: "Open", result: "Loads" },
        { title: "Step 1", startSec: 20, press: "Click", result: "Shows" },
        { title: "Step 2", startSec: 20, press: "Next", result: "Done" },
      ],
      60,
    );
    expect(res.valid).toBe(false);
  });

  it("rejects chapters starting at or past video duration", () => {
    const res = validateChapters(
      [
        { title: "Hook", startSec: 0, press: "Open", result: "Loads" },
        { title: "Late", startSec: 60, press: "Click", result: "Past end" },
      ],
      60,
    );
    expect(res.valid).toBe(false);
  });

  it("returns only enabled tours for public visitors", () => {
    const base: PresentTourRecord = {
      card_key: "present:chamber-01",
      script: { hook: "", steps: [], outcome: "" },
      chapters: [],
      video_url: null,
      poster_url: null,
      duration_sec: null,
      production_status: "ready",
      production_error: null,
      queued_at: null,
      enabled: false,
      publish_when_ready: true,
      demo_data_used: false,
      demo_data_notes: [],
    };
    const filtered = filterPublicTours([
      base,
      { ...base, card_key: "present:chamber-02", enabled: true },
    ]);
    expect(filtered.map((r) => r.card_key)).toEqual(["present:chamber-02"]);
  });
});