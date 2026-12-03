import type { OfficeKpi, OfficePeerBenchmark } from "./office.functions";

export type PaceStatus = "met" | "on_pace" | "off_pace" | "untracked";

export interface KpiPaceSummary {
  status: PaceStatus;
  distanceLabel: string | null;
  paceLabel: string | null;
  benchmarkRankLabel: string | null;
}

/**
 * Computes distance to target, on-pace / off-pace direction from recent sparkline
 * movement, and Caribbean benchmark rank when peer data exists.
 */
export function computeKpiPace(kpi: OfficeKpi, benchmarks: OfficePeerBenchmark[]): KpiPaceSummary {
  const higherIsBetter = kpi.direction !== "down";
  let status: PaceStatus = "untracked";
  let distanceLabel: string | null = null;
  let paceLabel: string | null = null;

  if (kpi.latestValue !== null && kpi.target !== null) {
    const diff = higherIsBetter ? kpi.target - kpi.latestValue : kpi.latestValue - kpi.target;
    const unitSuffix = kpi.unit ? ` ${kpi.unit}` : " pts";

    if (diff <= 0) {
      status = "met";
      distanceLabel = "Target met";
      paceLabel = "on pace";
    } else {
      distanceLabel = `${diff.toFixed(2)}${unitSuffix} to target`;
      const pts = kpi.sparkline;
      const first = pts[0]?.value;
      const last = pts[pts.length - 1]?.value;
      const delta = first !== undefined && last !== undefined ? last - first : null;
      const movingRight = delta !== null ? (higherIsBetter ? delta > 0 : delta < 0) : kpi.rag === "green";
      status = movingRight ? "on_pace" : "off_pace";
      paceLabel = movingRight ? "on pace" : "off pace";
    }
  }

  const matching = benchmarks.filter(
    (b) => b.kpiCode === kpi.kpiCode && typeof b.peerValue === "number" && Number.isFinite(b.peerValue),
  );
  let benchmarkRankLabel: string | null = null;
  if (kpi.latestValue !== null && matching.length > 0) {
    const betterCount = matching.filter((b) =>
      higherIsBetter ? (b.peerValue as number) > kpi.latestValue! : (b.peerValue as number) < kpi.latestValue!,
    ).length;
    const rank = betterCount + 1;
    const total = matching.length + 1;
    benchmarkRankLabel = `#${rank} of ${total} Caribbean`;
  }

  return { status, distanceLabel, paceLabel, benchmarkRankLabel };
}