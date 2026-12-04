import type { OfficeKpi, OfficePeerBenchmark } from "./office.functions";

export type KpiChartShape = "percent_bar" | "index_gauge" | "trend_only";

export interface KpiDeltaSummary {
  delta: number | null;
  direction: "up" | "down" | "flat" | null;
  isGood: boolean | null;
  formatted: string | null;
  periodSpan: string | null;
}

export interface PeerDot {
  label: string;
  value: number;
  isSelf: boolean;
}

export interface KpiPeerSummary {
  peerAverage: number | null;
  rank: number | null;
  total: number;
  rankLabel: string | null;
  dots: PeerDot[];
}

const LOWER_IS_BETTER_RE =
  /\b(poverty|unemploy|co2|emission|inflation|debt|deficit|mortality|crime|homicide|import)/i;

const INDEX_UNIT_RE = /\bindex\b.*0\s*[-–]\s*1|0\s*[-–]\s*1\s*index/i;
const INDEX_LABEL_RE = /\b(human development index|hdi|gini)\b/i;
const PERCENT_UNIT_RE = /%|\bpercent\b|\bshare\b/i;

export function isLowerBetter(kpi: Pick<OfficeKpi, "direction" | "label" | "kpiCode">): boolean {
  if (kpi.direction === "down") return true;
  if (kpi.direction === "up") return false;
  return LOWER_IS_BETTER_RE.test(`${kpi.label} ${kpi.kpiCode}`);
}

export function pickKpiChartShape(kpi: Pick<OfficeKpi, "unit" | "label" | "latestValue">): KpiChartShape {
  const unit = kpi.unit ?? "";
  const val = kpi.latestValue;

  if (
    (INDEX_UNIT_RE.test(unit) || INDEX_LABEL_RE.test(kpi.label)) &&
    (val === null || (val >= 0 && val <= 1))
  ) {
    return "index_gauge";
  }

  if (PERCENT_UNIT_RE.test(unit) && (val === null || (val >= 0 && val <= 100))) {
    return "percent_bar";
  }

  return "trend_only";
}

export function computeKpiDelta(
  kpi: Pick<OfficeKpi, "sparkline" | "direction" | "label" | "kpiCode">,
): KpiDeltaSummary {
  const pts = kpi.sparkline;
  if (pts.length < 2) {
    const onlyPeriod = pts[0]?.period ?? null;
    return { delta: null, direction: null, isGood: null, formatted: null, periodSpan: onlyPeriod };
  }

  const first = pts[0]!;
  const prev = pts[pts.length - 2]!;
  const last = pts[pts.length - 1]!;
  const delta = last.value - prev.value;
  const abs = Math.abs(delta);
  const direction: "up" | "down" | "flat" = abs < 0.005 ? "flat" : delta > 0 ? "up" : "down";

  const lowerBetter = isLowerBetter(kpi);
  const isGood =
    direction === "flat" ? null : lowerBetter ? direction === "down" : direction === "up";

  const sign = direction === "flat" ? "" : delta > 0 ? "+" : "−";
  const formatted = `${sign}${abs.toFixed(2)}`;
  const periodSpan = first.period === last.period ? last.period : `${first.period}–${last.period}`;

  return { delta, direction, isGood, formatted, periodSpan };
}

export function computePeerSummary(
  kpi: Pick<OfficeKpi, "kpiCode" | "latestValue" | "direction" | "label">,
  benchmarks: OfficePeerBenchmark[],
): KpiPeerSummary {
  const matching = benchmarks.filter(
    (b) => b.kpiCode === kpi.kpiCode && typeof b.peerValue === "number" && Number.isFinite(b.peerValue),
  );

  if (matching.length === 0) {
    return { peerAverage: null, rank: null, total: 0, rankLabel: null, dots: [] };
  }

  const sum = matching.reduce((acc, b) => acc + (b.peerValue as number), 0);
  const peerAverage = sum / matching.length;
  const lowerBetter = isLowerBetter(kpi);

  const dots: PeerDot[] = matching.map((b) => ({
    label: b.peerCountry,
    value: b.peerValue as number,
    isSelf: false,
  }));

  if (kpi.latestValue !== null) {
    dots.push({ label: "This country", value: kpi.latestValue, isSelf: true });
  }

  // Sort best to worst
  dots.sort((a, b) => (lowerBetter ? a.value - b.value : b.value - a.value));

  const selfIdx = dots.findIndex((d) => d.isSelf);
  const rank = selfIdx >= 0 ? selfIdx + 1 : null;
  const total = dots.length;
  const rankLabel = rank !== null ? `#${rank} of ${total}` : null;

  return { peerAverage, rank, total, rankLabel, dots };
}