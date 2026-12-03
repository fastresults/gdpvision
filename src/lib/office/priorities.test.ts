import { describe, expect, it } from "vitest";

import type { MinisterOfficePayload } from "./office.functions";
import { computeWeeklyDecisions } from "./priorities";

function makeOffice(overrides: Partial<MinisterOfficePayload> = {}): MinisterOfficePayload {
  return {
    countryCode: "ATG",
    ministry: {
      id: "m1",
      slug: "tourism",
      name: "Ministry of Tourism",
      ministerName: "Hon. Charles Fernandez",
      mandate: "Grow visitor arrivals.",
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

describe("computeWeeklyDecisions", () => {
  it("ranks off-track pledges ahead of red KPIs, flagged press, and pending Cabinet items, capped at 3", () => {
    const items = computeWeeklyDecisions(
      makeOffice({
        deliverables: [
          {
            id: "d1",
            title: "Airport runway repaving",
            pledgeTitle: "Connectivity",
            riskLevel: "high",
            signedOff: false,
            budgetEnvelope: null,
            budgetCurrency: null,
            status: "off_track",
          },
          {
            id: "d2",
            title: "Cruise pier lighting",
            pledgeTitle: "Ports",
            riskLevel: "medium",
            signedOff: false,
            budgetEnvelope: null,
            budgetCurrency: null,
            status: "at_risk",
          },
        ],
        kpis: [
          {
            id: "k1",
            kpiCode: "hotel_occ",
            label: "Hotel Occupancy",
            unit: "%",
            latestValue: 58,
            target: 75,
            latestPeriod: "2026-Q3",
            direction: "up",
            category: "tourism",
            sourceUrl: null,
            rag: "red",
            sparkline: [],
          },
        ],
        signals: [
          {
            id: "s1",
            title: "Ferry delay sparks hotelier concern",
            excerpt: "Operators call for schedule clarity.",
            url: null,
            publishedAt: null,
            state: "flagged",
          },
        ],
        cabinetItems: [
          {
            id: "c1",
            title: "Winter airlift subsidy",
            status: "pending",
            readinessScore: 82,
            recommendation: "Approve",
            sessionTitle: "Q4 Cabinet",
            scheduledFor: "2026-12-10",
          },
        ],
      }),
    );

    expect(items).toHaveLength(3);
    expect(items[0]?.source).toBe("pledge");
    expect(items[0]?.actionKind).toBe("open_pledge");
    expect(items[1]?.source).toBe("kpi");
    expect(items[1]?.actionKind).toBe("ask_brain");
    expect(items[2]?.source).toBe("press");
    expect(items[2]?.actionKind).toBe("draft_response");
  });
});