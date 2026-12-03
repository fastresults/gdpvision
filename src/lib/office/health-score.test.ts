import { describe, expect, it } from "vitest";

import { computeMinistryHealth, pickMinistryAccent } from "./health-score";
import type { MinisterOfficePayload } from "./office.functions";

function makeOffice(overrides: Partial<MinisterOfficePayload> = {}): MinisterOfficePayload {
  return {
    countryCode: "ATG",
    ministry: {
      id: "m1",
      slug: "tourism",
      name: "Ministry of Tourism",
      ministerName: "Hon. Charles Fernandez",
      mandate: "Grow visitor arrivals and local retention.",
      profile: {},
      programmes: [],
      sectorSharePct: 38.4,
      sectorCodes: ["tourism"],
    },
    brief: { urgentCount: 0, signalCount: 0, cabinetCount: 0, highlights: [] },
    kpis: [],
    problems: [],
    deliverables: [],
    investments: [],
    signals: [],
    commsDrafts: [],
    cabinetItems: [],
    benchmarks: [],
    allMinistries: [],
    ...overrides,
  };
}

describe("computeMinistryHealth", () => {
  it("scores 100 and On track when KPIs are green, pledges on track, and signals unflagged", () => {
    const res = computeMinistryHealth(
      makeOffice({
        kpis: [
          {
            id: "k1",
            kpiCode: "arrivals",
            label: "Stayover Arrivals",
            unit: "k",
            latestValue: 320,
            target: 300,
            latestPeriod: "2026-Q3",
            direction: "up",
            category: "tourism",
            sourceUrl: null,
            rag: "green",
            sparkline: [],
          },
        ],
        deliverables: [
          {
            id: "d1",
            title: "Cruise pier expansion",
            pledgeTitle: "Pillar 1",
            riskLevel: "low",
            signedOff: true,
            budgetEnvelope: 1200000,
            budgetCurrency: "USD",
            status: "on_track",
          },
        ],
        signals: [{ id: "s1", title: "Record summer airlift", excerpt: null, url: null, publishedAt: null, state: "new" }],
      }),
    );
    expect(res.score).toBe(100);
    expect(res.status).toBe("on_track");
    expect(res.statusLabel).toBe("On track");
  });

  it("drops to Act now when KPIs are red and pledges are off track", () => {
    const res = computeMinistryHealth(
      makeOffice({
        kpis: [
          {
            id: "k1",
            kpiCode: "k1",
            label: "KPI",
            unit: "%",
            latestValue: 10,
            target: 50,
            latestPeriod: "2026",
            direction: "up",
            category: null,
            sourceUrl: null,
            rag: "red",
            sparkline: [],
          },
        ],
        deliverables: [
          {
            id: "d1",
            title: "Delayed project",
            pledgeTitle: null,
            riskLevel: "high",
            signedOff: false,
            budgetEnvelope: null,
            budgetCurrency: null,
            status: "off_track",
          },
        ],
      }),
    );
    expect(res.score).toBe(18);
    expect(res.status).toBe("act_now");
    expect(res.statusLabel).toBe("Act now");
  });

  it("picks a deterministic sector colour token", () => {
    const a = pickMinistryAccent("foreign-affairs", ["trade"]);
    const b = pickMinistryAccent("foreign-affairs", ["trade"]);
    expect(a).toBe(b);
    expect(a.startsWith("var(--sector-")).toBe(true);
  });
});