import { Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

import ledgerSpot from "@/assets/illustrations/bc-arithmometer.jpg.asset.json";
import { Explain } from "@/components/explain/Explain";
import { Illustration } from "@/components/marketing/Illustration";
import { AnimatedNumber } from "@/components/office/sections/AnimatedNumber";
import type { OfficeKpi, OfficePeerBenchmark } from "@/lib/office/office.functions";
import { computeKpiPace } from "@/lib/office/pace";

interface Props {
  countryCode: string;
  kpis: OfficeKpi[];
  benchmarks: OfficePeerBenchmark[];
  accent: string;
  onOpenAsk: () => void;
}

const RAG_CHIP: Record<OfficeKpi["rag"], { label: string; cls: string; stroke: string }> = {
  green: {
    label: "On track",
    cls: "bg-[var(--signal-positive)]/10 text-[var(--signal-positive)]",
    stroke: "var(--signal-positive)",
  },
  amber: {
    label: "Watch",
    cls: "bg-gold-500/15 text-gold-500",
    stroke: "var(--gold-500)",
  },
  red: {
    label: "Act now",
    cls: "bg-[var(--signal-negative)]/10 text-[var(--signal-negative)]",
    stroke: "var(--signal-negative)",
  },
  neutral: {
    label: "Tracked",
    cls: "bg-paper-100 text-ink-600",
    stroke: "var(--ink-500)",
  },
};

export function KpiTiles({ countryCode, kpis, benchmarks, accent, onOpenAsk }: Props) {
  return (
    <section id="kpis" className="office-enter scroll-mt-24 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
          Headline Numbers · Ch01 National Data Ledger
        </h2>
        <Link
          to="/admin/countries/$code/ledger"
          params={{ code: countryCode }}
          className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500 hover:text-ink-950"
        >
          Full Ledger <ArrowUpRight size={12} />
        </Link>
      </div>

      {kpis.length === 0 ? (
        <div className="flex flex-col items-center gap-4 border border-line-200 bg-paper-0 p-6 text-center sm:flex-row sm:text-left">
          <Illustration src={ledgerSpot.url} variant="mark" />
          <div className="space-y-2">
            <p className="font-serif text-lg text-ink-950">No ministry indicators recorded yet</p>
            <p className="text-sm text-ink-600">
              Ask the Second Brain to surface baseline indicators for this ministry or open the National Data Ledger.
            </p>
            <button type="button" onClick={onOpenAsk} className="btn-secondary text-xs">
              Ask Second Brain for indicators
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.slice(0, 8).map((k) => {
            const chip = RAG_CHIP[k.rag];
            const pts = k.sparkline;
            const first = pts[0]?.value;
            const last = pts[pts.length - 1]?.value;
            const delta = first !== undefined && last !== undefined ? last - first : null;
            const targetPct =
              k.latestValue !== null && k.target !== null && k.target !== 0
                ? Math.max(0, Math.min(100, Math.round((k.latestValue / k.target) * 100)))
                : null;
            const pace = computeKpiPace(k, benchmarks);

            return (
              <div
                key={k.id}
                className="office-panel flex flex-col justify-between border border-line-200 bg-paper-0 p-4 transition-colors hover:border-ink-400"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-medium leading-snug text-ink-900">{k.label}</p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] uppercase ${chip.cls}`}>
                    {chip.label}
                  </span>
                </div>

                <div className="mt-3 flex items-end justify-between gap-2">
                  <div>
                    <p className="font-serif text-2xl leading-none text-ink-950">
                      {k.latestValue !== null ? <AnimatedNumber value={k.latestValue} decimals={2} /> : "—"}
                      {k.unit ? <span className="ml-1 font-sans text-xs text-ink-500">{k.unit}</span> : null}
                    </p>
                    {delta !== null && (
                      <p className="mt-1 inline-flex items-center gap-0.5 font-mono text-[10px] tabular-nums text-ink-600">
                        {delta > 0 ? (
                          <ArrowUpRight size={12} className="text-[var(--signal-positive)]" />
                        ) : delta < 0 ? (
                          <ArrowDownRight size={12} className="text-[var(--signal-negative)]" />
                        ) : (
                          <Minus size={12} className="text-ink-400" />
                        )}
                        {delta > 0 ? `+${delta.toFixed(2)}` : delta.toFixed(2)} trend
                      </p>
                    )}
                  </div>

                  {pts.length >= 2 && (
                    <div className="office-glow h-11 w-24 shrink-0" aria-hidden="true">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={pts} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
                          <Area
                            type="monotone"
                            dataKey="value"
                            stroke={chip.stroke}
                            strokeWidth={1.75}
                            fill={chip.stroke}
                            fillOpacity={0.14}
                            isAnimationActive={false}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                <div className="mt-3 space-y-1">
                  {targetPct !== null && (
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper-100">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${targetPct}%`, background: accent }}
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between font-mono text-[10px] tabular-nums text-ink-500">
                    <span>{k.latestPeriod ?? "Latest"}</span>
                    {k.target !== null && <span>Target {k.target.toFixed(2)}</span>}
                  </div>
                  {(pace.distanceLabel || pace.benchmarkRankLabel) && (
                    <div className="flex flex-wrap items-center justify-between gap-1 border-t border-line-100 pt-1.5 font-mono text-[10px] tabular-nums">
                      {pace.distanceLabel && (
                        <Explain id="office.kpi_pace">
                          <span
                            className={
                              pace.status === "off_pace"
                                ? "text-[var(--signal-negative)]"
                                : "text-[var(--signal-positive)]"
                            }
                          >
                            {pace.distanceLabel}
                            {pace.paceLabel && pace.status !== "met" ? ` · ${pace.paceLabel}` : ""}
                          </span>
                        </Explain>
                      )}
                      {pace.benchmarkRankLabel && (
                        <span className="rounded bg-paper-100 px-1.5 py-0.5 text-[9px] text-ink-700">
                          {pace.benchmarkRankLabel}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}