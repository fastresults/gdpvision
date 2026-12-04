import { Gauge } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

import type { OfficeKpi, OfficePeerBenchmark } from "@/lib/office/office.functions";
import { computeKpiPace } from "@/lib/office/pace";

import { DeskPanel, EmptyNote } from "./deskUi";

const RAG_ORDER: Record<OfficeKpi["rag"], number> = { red: 0, amber: 1, green: 2, neutral: 3 };
const RAG_STROKE: Record<OfficeKpi["rag"], string> = {
  red: "var(--signal-negative)",
  amber: "var(--signal-caution)",
  green: "var(--signal-positive)",
  neutral: "var(--ink-400)",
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

export function NumbersWall({
  kpis,
  benchmarks,
  onOpen,
}: {
  kpis: OfficeKpi[];
  benchmarks: OfficePeerBenchmark[];
  onOpen: (kpi: OfficeKpi) => void;
}) {
  const top = [...kpis].sort((a, b) => RAG_ORDER[a.rag] - RAG_ORDER[b.rag]).slice(0, 6);

  return (
    <DeskPanel
      title="My numbers"
      icon={<Gauge size={12} />}
      aside={<span className="text-[11px] text-ink-400">Ch 01 · National Data Ledger</span>}
    >
      {top.length === 0 ? (
        <EmptyNote>No KPIs are mapped to this ministry yet. Add them in the National Data Ledger.</EmptyNote>
      ) : (
        <div className="grid grid-cols-2 gap-px bg-line-100 sm:grid-cols-3">
          {top.map((k) => {
            const pace = computeKpiPace(k, benchmarks);
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => onOpen(k)}
                className="group flex flex-col gap-1 bg-paper-0 px-4 py-3 text-left transition-colors hover:bg-paper-100"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] text-ink-600">{k.label}</span>
                  <span className="size-1.5 shrink-0 rounded-full" style={{ background: RAG_STROKE[k.rag] }} />
                </span>
                <span className="flex items-end justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block text-right text-2xl font-semibold leading-none tabular-nums text-ink-950">
                      {fmt(k.latestValue)}
                    </span>
                    {k.unit && <span className="mt-0.5 block truncate text-right text-[10px] text-ink-500">{k.unit}</span>}
                  </span>
                  <span className="h-8 w-20 shrink-0">
                    {k.sparkline.length > 1 && (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={k.sparkline} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
                          <Area
                            type="monotone"
                            dataKey="value"
                            stroke={RAG_STROKE[k.rag]}
                            fill={RAG_STROKE[k.rag]}
                            fillOpacity={0.12}
                            strokeWidth={1.5}
                            isAnimationActive={false}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    )}
                  </span>
                </span>
                <span className={`truncate text-[11px] ${RAG_TEXT[k.rag]}`}>
                  {pace.distanceLabel ?? "No target set"}
                  {pace.paceLabel ? ` · ${pace.paceLabel}` : ""}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </DeskPanel>
  );
}
