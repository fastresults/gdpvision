import { describe, expect, it } from "vitest";

import type { OfficeKpi } from "./office.functions";
import { computeKpiPace } from "./pace";

function makeKpi(overrides: Partial<OfficeKpi> = {}): OfficeKpi {
  return {
    id: "k1",
    kpiCode: "arrivals",
    label: "Stayover Arrivals",
    unit: "pts",
    latestValue: 70.8,
    target: 75,
    latestPeriod: "2026-Q3",
    direction: "up",
    category: "tourism",
    sourceUrl: null,
    rag: "amber",
    sparkline: [
      { period: "Q1", value: 64 },
      { period: "Q2", value: 68 },
      { period: "Q3", value: 70.8 },
    ],
    ...overrides,
  };
}

describe("computeKpiPace", () => {
  it("reports distance to target, on-pace direction, and Caribbean benchmark rank", () => {
    const res = computeKpiPace(makeKpi(), [
      { id: "b1", kpiCode: "arrivals", peerCountry: "BRB", countryValue: 70.8, peerValue: 82, gap: -11.2 },
      { id: "b2", kpiCode: "arrivals", peerCountry: "LCA", countryValue: 70.8, peerValue: 65, gap: 5.8 },
    ]);

    expect(res.status).toBe("on_pace");
    expect(res.distanceLabel).toBe("4.20 pts to target");
    expect(res.paceLabel).toBe("on pace");
    expect(res.benchmarkRankLabel).toBe("#2 of 3 Caribbean");
  });

  it("marks off pace when recent trend moves away from target", () => {
    const res = computeKpiPace(
      makeKpi({
        sparkline: [
          { period: "Q1", value: 73 },
          { period: "Q2", value: 71.5 },
          { period: "Q3", value: 70.8 },
        ],
      }),
      [],
    );

    expect(res.status).toBe("off_pace");
    expect(res.paceLabel).toBe("off pace");
    expect(res.benchmarkRankLabel).toBeNull();
  });
});