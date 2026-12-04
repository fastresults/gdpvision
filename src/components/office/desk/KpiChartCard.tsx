import { ArrowDownRight, ArrowUpRight, BookOpenText, Minus } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Area, AreaChart, ReferenceLine, ResponsiveContainer, Tooltip, YAxis } from "recharts";

import { computeKpiDelta, computePeerSummary, pickKpiChartShape } from "@/lib/office/kpi-visual";
import type { OfficeKpi, OfficePeerBenchmark } from "@/lib/office/office.functions";
import { computeKpiPace } from "@/lib/office/pace";
import type { KpiBriefSummary } from "@/lib/office/plan";

const RAG_STROKE: Record<OfficeKpi["rag"], string> = {
  red: "var(--signal-negative)",
  amber: "var(--signal-caution)",
  green: "var(--signal-positive)",
  neutral: "var(--gold-500)",
};
const RAG_TOP_BORDER: Record<OfficeKpi["rag"], string> = {
  red: "border-t-signal-negative",
  amber: "border-t-signal-caution",
  green: "border-t-signal-positive",
  neutral: "border-t-line-200",
};
const RAG_TEXT: Record<OfficeKpi["rag"], string> = {
  red: "text-signal-negative",
  amber: "text-signal-caution",
  green: "text-signal-positive",
  neutral: "text-ink-500",
};

function fmt(v: number | null): string {
  if (v === null) return "—";
  return v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function HalfCircleGauge({
  value,
  target,
  peerAvg,
  stroke,
}: {
  value: number | null;
  target: number | null;
  peerAvg: number | null;
  stroke: string;
}) {
  const r = 24;
  const cx = 32;
  const cy = 28;
  const arcLen = Math.PI * r;
  const pct = value !== null ? clamp(value, 0, 1) : 0;
  const offset = arcLen * (1 - pct);

  const markerPoint = (v: number) => {
    const angle = Math.PI * (1 - clamp(v, 0, 1));
    return { x: cx + r * Math.cos(angle), y: cy - r * Math.sin(angle) };
  };
  const targetPt = target !== null ? markerPoint(target) : null;
  const peerPt = peerAvg !== null ? markerPoint(peerAvg) : null;

  return (
    <svg viewBox="0 0 64 34" className="h-9 w-16 shrink-0" aria-hidden="true">
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="var(--line-200)" strokeWidth="4.5" strokeLinecap="round" />
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none"
        stroke={stroke}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeDasharray={arcLen}
        strokeDashoffset={offset}
      />
      {peerPt && <circle cx={peerPt.x} cy={peerPt.y} r="2.2" fill="var(--ink-400)" />}
      {targetPt && <circle cx={targetPt.x} cy={targetPt.y} r="2.4" fill="var(--gold-500)" />}
    </svg>
  );
}

export function KpiChartCard({
  kpi,
  benchmarks,
  briefSummary,
  onOpen,
  onOpenPlan,
}: {
  kpi: OfficeKpi;
  benchmarks: OfficePeerBenchmark[];
  briefSummary?: KpiBriefSummary;
  onOpen: (kpi: OfficeKpi) => void;
  onOpenPlan?: (kpiId?: string) => void;
}) {
  const gradId = useId();
  const reducedMotion = useReducedMotion();
  const effectiveTarget = kpi.target ?? briefSummary?.proposedTarget ?? null;
  const effectiveKpi = effectiveTarget !== kpi.target ? { ...kpi, target: effectiveTarget } : kpi;
  const pace = computeKpiPace(effectiveKpi, benchmarks);
  const shape = pickKpiChartShape(kpi);
  const delta = computeKpiDelta(kpi);
  const peer = computePeerSummary(kpi, benchmarks);
  const stroke = RAG_STROKE[kpi.rag];
  const lastIdx = kpi.sparkline.length - 1;

  const deltaTone =
    delta.isGood === true
      ? "text-signal-positive"
      : delta.isGood === false
        ? "text-signal-negative"
        : "text-ink-500";

  return (
    <div
      className={`group flex flex-col justify-between gap-2 rounded-lg border border-line-200 border-t-2 ${RAG_TOP_BORDER[kpi.rag]} bg-paper-0 p-3.5 text-left transition-colors hover:bg-paper-50`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <button type="button" onClick={() => onOpen(kpi)} className="min-w-0 flex-1 text-left text-[11px] font-medium leading-snug text-ink-700 line-clamp-2 hover:text-ink-950">
          {kpi.label}
        </button>
        <span className="flex shrink-0 items-center gap-1.5 pt-0.5">
          {onOpenPlan && (
            <button
              type="button"
              onClick={() => onOpenPlan(kpi.id)}
              title={`Open Growth Plan for ${kpi.label}`}
              aria-label={`Open Growth Plan for ${kpi.label}`}
              className="rounded p-0.5 text-gold-500 opacity-80 transition-opacity hover:opacity-100"
            >
              <BookOpenText size={11} />
            </button>
          )}
          <span className="size-1.5 shrink-0 rounded-full" style={{ background: stroke }} />
        </span>
      </div>

      {/* Value + Change badge (or Index gauge) */}
      <button type="button" onClick={() => onOpen(kpi)} className="flex items-end justify-between gap-2 text-left">
        <span className="min-w-0">
          <span className="office-num block text-2xl leading-none text-ink-950">{fmt(kpi.latestValue)}</span>
          {kpi.unit && <span className="mt-1 block truncate text-[10px] text-ink-500">{kpi.unit}</span>}
        </span>
        {shape === "index_gauge" ? (
          <HalfCircleGauge value={kpi.latestValue} target={effectiveTarget} peerAvg={peer.peerAverage} stroke={stroke} />
        ) : delta.formatted ? (
          <span className={`office-num inline-flex shrink-0 items-center gap-0.5 rounded-full bg-paper-100 px-1.5 py-0.5 text-[10px] ${deltaTone}`}>
            {delta.direction === "up" && <ArrowUpRight size={11} />}
            {delta.direction === "down" && <ArrowDownRight size={11} />}
            {delta.direction === "flat" && <Minus size={11} />}
            {delta.formatted}
          </span>
        ) : null}
      </button>

      {/* Shape-specific 0-100% bar */}
      {shape === "percent_bar" && kpi.latestValue !== null && (
        <div className="relative h-1.5 w-full rounded-full bg-line-100" aria-label={`${fmt(kpi.latestValue)} percent`}>
          <div className="h-full rounded-full" style={{ width: `${clamp(kpi.latestValue, 0, 100)}%`, background: stroke }} />
          {peer.peerAverage !== null && (
            <span
              title={`Caribbean avg: ${fmt(peer.peerAverage)}`}
              className="absolute -top-0.5 h-2.5 w-0.5 bg-ink-400"
              style={{ left: `${clamp(peer.peerAverage, 0, 100)}%` }}
            />
          )}
          {effectiveTarget !== null && (
            <span
              title={`Target: ${fmt(effectiveTarget)}`}
              className="absolute -top-0.5 h-2.5 w-0.5 bg-gold-500"
              style={{ left: `${clamp(effectiveTarget, 0, 100)}%` }}
            />
          )}
        </div>
      )}

      {/* Trend area chart or single-reading baseline */}
      <div className="mt-0.5">
        {kpi.sparkline.length >= 2 ? (
          <>
            <div className="h-14 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={kpi.sparkline} margin={{ top: 4, right: 4, bottom: 2, left: 4 }}>
                  <defs>
                    <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={stroke} stopOpacity={0.28} />
                      <stop offset="95%" stopColor={stroke} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <YAxis hide domain={["auto", "auto"]} />
                  <Tooltip
                    formatter={(val: number) => [`${Number(val).toFixed(2)}${kpi.unit ? ` ${kpi.unit}` : ""}`, "Value"]}
                    labelFormatter={(lbl) => String(lbl)}
                    contentStyle={{
                      background: "var(--paper-0)",
                      border: "1px solid var(--line-200)",
                      borderRadius: "6px",
                      fontSize: "11px",
                      padding: "4px 8px",
                    }}
                  />
                  {peer.peerAverage !== null && (
                    <ReferenceLine y={peer.peerAverage} stroke="var(--ink-400)" strokeDasharray="2 2" strokeWidth={1} />
                  )}
                  {effectiveTarget !== null && (
                    <ReferenceLine y={effectiveTarget} stroke="var(--gold-500)" strokeDasharray="3 3" strokeWidth={1.25} />
                  )}
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={stroke}
                    fill={`url(#${gradId})`}
                    strokeWidth={1.75}
                    isAnimationActive={!reducedMotion}
                    animationDuration={650}
                    dot={(props) => {
                      if (props.index !== lastIdx) return <g key={props.index} />;
                      return <circle key={props.index} cx={props.cx} cy={props.cy} r={3} fill={stroke} stroke="var(--paper-0)" strokeWidth={1.25} />;
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            {delta.periodSpan && (
              <div className="flex items-center justify-between text-[10px] text-ink-400">
                <span className="office-num">{delta.periodSpan}</span>
                {shape === "index_gauge" && delta.formatted && (
                  <span className={`office-num ${deltaTone}`}>{delta.formatted}</span>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="flex h-10 items-center justify-between border-t border-dashed border-line-200 pt-1 text-[10px] text-ink-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: stroke }} />
              {kpi.latestValue !== null ? "1 reading so far" : "No readings yet"}
            </span>
            {kpi.latestPeriod && <span className="office-num">{kpi.latestPeriod}</span>}
          </div>
        )}
      </div>

      {/* Caribbean peer position strip */}
      {peer.dots.length > 1 && (
        <div className="flex items-center justify-between gap-2 border-t border-line-100 pt-1.5">
          <span className="flex items-center gap-1" aria-label={`Caribbean rank ${peer.rankLabel ?? ""}`}>
            {peer.dots.slice(0, 10).map((d, i) => (
              <span
                key={`${d.label}-${i}`}
                title={`${d.label}: ${fmt(d.value)}`}
                className={d.isSelf ? "size-2 rounded-full ring-1 ring-paper-0" : "size-1.5 rounded-full bg-ink-300"}
                style={d.isSelf ? { background: stroke } : undefined}
              />
            ))}
          </span>
          {peer.rankLabel && <span className="office-num text-[10px] text-ink-500">{peer.rankLabel}</span>}
        </div>
      )}

      {/* Footer: target pace + dedicated KPI brief status */}
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <div className="min-w-0 flex-1 truncate">
          {pace.distanceLabel ? (
            <button type="button" onClick={() => onOpen(kpi)} className={`truncate text-left ${RAG_TEXT[kpi.rag]}`}>
              {pace.distanceLabel}
              {pace.paceLabel ? ` · ${pace.paceLabel}` : ""}
            </button>
          ) : (
            <span className="text-ink-400">No target set</span>
          )}
        </div>
        {onOpenPlan && (
          <button
            type="button"
            onClick={() => onOpenPlan(kpi.id)}
            className="shrink-0 text-[10px] font-medium text-gold-500 hover:underline"
          >
            {briefSummary?.generationStatus === "completed"
              ? briefSummary.status === "approved"
                ? "Brief approved →"
                : "Brief ready →"
              : briefSummary
                ? "Brief draft →"
                : "Build brief →"}
          </button>
        )}
      </div>
    </div>
  );
}