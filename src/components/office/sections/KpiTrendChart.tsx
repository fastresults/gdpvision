import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import chartSpot from "@/assets/illustrations/bc-instrument.jpg.asset.json";
import { Illustration } from "@/components/marketing/Illustration";
import type { OfficeKpi } from "@/lib/office/office.functions";

interface Props {
  kpis: OfficeKpi[];
  accent: string;
}

export function KpiTrendChart({ kpis, accent }: Props) {
  const chartable = kpis.filter((k) => k.sparkline.length >= 2);
  const [selectedId, setSelectedId] = useState<string>(chartable[0]?.id ?? "");
  const active = chartable.find((k) => k.id === selectedId) ?? chartable[0];

  return (
    <section className="office-enter border border-line-200 bg-paper-0 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
          KPI Trajectory · Multi-Period Trend
        </h2>
        {active?.target !== null && active?.target !== undefined && (
          <span className="font-mono text-[10px] tabular-nums text-gold-500">
            Target: {active.target.toFixed(2)} {active.unit ?? ""}
          </span>
        )}
      </div>

      {!active ? (
        <div className="mt-4 flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <Illustration src={chartSpot.url} variant="mark" />
          <p className="text-sm text-ink-600">
            Multi-period trend charts appear automatically as soon as at least two reporting periods are logged for a KPI.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {chartable.slice(0, 6).map((k) => {
              const isCurrent = k.id === active.id;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setSelectedId(k.id)}
                  className={isCurrent ? "btn-primary px-2.5 py-1 text-[11px]" : "btn-ghost px-2.5 py-1 text-[11px]"}
                >
                  {k.label}
                </button>
              );
            })}
          </div>

          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={active.sparkline} margin={{ top: 10, right: 12, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="officeKpiFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accent} stopOpacity={0.32} />
                    <stop offset="95%" stopColor={accent} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line-100)" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: "var(--ink-500)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--ink-500)" }} axisLine={false} tickLine={false} width={44} />
                <Tooltip
                  formatter={(val: number) => [`${Number(val).toFixed(2)}${active.unit ? ` ${active.unit}` : ""}`, active.label]}
                  contentStyle={{
                    background: "var(--paper-0)",
                    border: "1px solid var(--line-200)",
                    fontSize: "12px",
                  }}
                />
                {active.target !== null && (
                  <ReferenceLine
                    y={active.target}
                    stroke="var(--gold-500)"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={accent}
                  strokeWidth={2.25}
                  fill="url(#officeKpiFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </section>
  );
}