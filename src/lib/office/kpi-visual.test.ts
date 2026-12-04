import { describe, expect, it } from "vitest";

import { computeKpiDelta, computePeerSummary, isLowerBetter, pickKpiChartShape } from "./kpi-visual";
import type { OfficeKpi, OfficePeerBenchmark } from "./office.functions";

function makeKpi(overrides: Partial<OfficeKpi> = {}): OfficeKpi {
  return {
    id: "k1",
    kpiCode: "life_exp",
    label: "Life expectancy at birth",
    unit: "years",
    latestValue: 77.31,
    target: null,
    latestPeriod: "2024",
    direction: null,
    category: null,
    sourceUrl: null,
    rag: "neutral",
    sparkline: [
      { period: "2021", value: 76.5 },
      { period: "2022", value: 76.9 },
      { period: "2024", value: 77.31 },
    ],
    ...overrides,
  };
}

describe("pickKpiChartShape", () => {
  it("picks percent_bar for percentage indicators", () => {
    expect(pickKpiChartShape({ unit: "% of population", label: "Poverty", latestValue: 18.4 })).toBe("percent_bar");
    expect(pickKpiChartShape({ unit: "%", label: "Unemployment rate", latestValue: 7.82 })).toBe("percent_bar");
  });

  it("picks index_gauge for 0-1 index indicators", () => {
    expect(pickKpiChartShape({ unit: "index (0-1)", label: "Human Development Index", latestValue: 0.79 })).toBe(
      "index_gauge",
    );
  });

  it("picks trend_only for raw amounts", () => {
    expect(pickKpiChartShape({ unit: "years", label: "Life expectancy at birth", latestValue: 77.31 })).toBe(
      "trend_only",
    );
    expect(pickKpiChartShape({ unit: "metric tons per capita", label: "CO2 emissions per capita", latestValue: 5.38 })).toBe(
      "trend_only",
    );
  });
});

describe("isLowerBetter", () => {
  it("respects explicit direction first", () => {
    expect(isLowerBetter({ direction: "down", label: "GDP", kpiCode: "gdp" })).toBe(true);
    expect(isLowerBetter({ direction: "up", label: "Poverty", kpiCode: "pov" })).toBe(false);
  });

  it("falls back to lower-is-better list for poverty, unemployment and emissions", () => {
    expect(isLowerBetter({ direction: null, label: "Poverty headcount ratio", kpiCode: "pov" })).toBe(true);
    expect(isLowerBetter({ direction: null, label: "Unemployment rate", kpiCode: "unemp" })).toBe(true);
    expect(isLowerBetter({ direction: null, label: "CO2 emissions per capita", kpiCode: "co2" })).toBe(true);
    expect(isLowerBetter({ direction: null, label: "Life expectancy at birth", kpiCode: "life" })).toBe(false);
  });
});

describe("computeKpiDelta", () => {
  it("marks upward movement as good for higher-is-better KPIs", () => {
    const res = computeKpiDelta(makeKpi());
    expect(res.direction).toBe("up");
    expect(res.isGood).toBe(true);
    expect(res.formatted).toBe("+0.41");
    expect(res.periodSpan).toBe("2021–2024");
  });

  it("marks downward movement as good for poverty/unemployment", () => {
    const res = computeKpiDelta(
      makeKpi({
        label: "Unemployment rate",
        unit: "%",
        sparkline: [
          { period: "2023", value: 9.0 },
          { period: "2024", value: 7.82 },
        ],
      }),
    );
    expect(res.direction).toBe("down");
    expect(res.isGood).toBe(true);
    expect(res.formatted).toBe("−1.18");
  });

  it("returns null delta when fewer than 2 readings exist", () => {
    const res = computeKpiDelta(makeKpi({ sparkline: [{ period: "2024", value: 77.31 }] }));
    expect(res.delta).toBeNull();
    expect(res.periodSpan).toBe("2024");
  });
});

describe("computePeerSummary", () => {
  it("computes peer average and Caribbean rank", () => {
    const benchmarks: OfficePeerBenchmark[] = [
      { id: "b1", kpiCode: "life_exp", peerCountry: "BRB", countryValue: 77.31, peerValue: 79.1, gap: -1.79 },
      { id: "b2", kpiCode: "life_exp", peerCountry: "LCA", countryValue: 77.31, peerValue: 75.5, gap: 1.81 },
    ];
    const res = computePeerSummary(makeKpi(), benchmarks);
    expect(res.peerAverage).toBeCloseTo(77.3, 2);
    expect(res.rank).toBe(2);
    expect(res.total).toBe(3);
    expect(res.rankLabel).toBe("#2 of 3");
    expect(res.dots.map((d) => d.isSelf)).toEqual([false, true, false]);
  });
});