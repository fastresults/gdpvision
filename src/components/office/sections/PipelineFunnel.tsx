import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import pathsSpot from "@/assets/illustrations/bc-paths.jpg.asset.json";
import { Explain } from "@/components/explain/Explain";
import { Illustration } from "@/components/marketing/Illustration";
import type { OfficeInvestment } from "@/lib/office/office.functions";

interface Props {
  investments: OfficeInvestment[];
  pipelineUsd: number;
  lenderReadyCount: number;
  accent: string;
  onGenerateOnePager: () => void;
}

export function PipelineFunnel({ investments, pipelineUsd, lenderReadyCount, accent, onGenerateOnePager }: Props) {
  const byStage = new Map<string, { stage: string; usdM: number; count: number }>();
  for (const inv of investments) {
    const stage = inv.stage?.trim() || "Pipeline";
    const cur = byStage.get(stage) ?? { stage, usdM: 0, count: 0 };
    cur.usdM += (inv.capexUsd ?? 0) / 1_000_000;
    cur.count += 1;
    byStage.set(stage, cur);
  }
  const stageData = Array.from(byStage.values()).sort((a, b) => b.usdM - a.usdM);
  const stalledInvestments = investments.filter((i) => !i.lenderReady);
  const valueAtRiskUsd = stalledInvestments.reduce((sum, i) => sum + (i.capexUsd ?? 0), 0);

  return (
    <section id="investment" className="office-panel office-enter scroll-mt-24 border border-line-200 bg-paper-0 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
          Investment Pipeline · Ch04 Studio
        </h2>
        <Explain id="office.lender_ready">
          <span className="font-mono text-xs tabular-nums text-ink-800">
            {lenderReadyCount}/{investments.length} lender-ready
          </span>
        </Explain>
      </div>

      {investments.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <Illustration src={pathsSpot.url} variant="mark" />
          <div className="space-y-2">
            <p className="font-serif text-lg text-ink-950">No investment projects linked yet</p>
            <p className="text-sm text-ink-600">
              Generate an investor one-pager to start packaging bankable projects for this ministry.
            </p>
            <button type="button" onClick={onGenerateOnePager} className="btn-secondary text-xs">
              Draft investor one-pager
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-serif text-2xl tabular-nums text-ink-950">
              US${(pipelineUsd / 1_000_000).toFixed(2)}m total pipeline
            </p>
            {valueAtRiskUsd > 0 && (
              <Explain id="office.pipeline_at_risk">
                <span className="inline-flex items-center rounded border border-[var(--signal-caution)]/40 bg-[var(--signal-caution)]/10 px-2 py-0.5 font-mono text-[10px] tabular-nums text-[var(--signal-caution)]">
                  US${(valueAtRiskUsd / 1_000_000).toFixed(2)}m at risk ({stalledInvestments.length} stalled)
                </span>
              </Explain>
            )}
          </div>

          <div className="mt-3 h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageData} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line-100)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "var(--ink-500)" }} axisLine={false} tickLine={false} unit="m" />
                <YAxis
                  type="category"
                  dataKey="stage"
                  tick={{ fontSize: 11, fill: "var(--ink-800)" }}
                  axisLine={false}
                  tickLine={false}
                  width={92}
                />
                <Tooltip
                  formatter={(val: number) => [`US$${Number(val).toFixed(2)}m`, "Capital"]}
                  contentStyle={{
                    background: "var(--paper-0)",
                    border: "1px solid var(--line-200)",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="usdM" radius={[0, 4, 4, 0]}>
                  {stageData.map((entry, idx) => (
                    <Cell key={entry.stage} fill={idx === 0 ? accent : "var(--gold-500)"} fillOpacity={0.9 - idx * 0.12} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <ul className="mt-3 divide-y divide-line-100">
            {investments.slice(0, 3).map((inv) => (
              <li key={inv.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                <span className="truncate font-medium text-ink-950">
                  {inv.title} {inv.isSample ? <span className="text-ink-400">(illustrative)</span> : null}
                </span>
                <span className="shrink-0 font-mono tabular-nums text-ink-800">
                  {inv.capexUsd !== null ? `US$${(inv.capexUsd / 1_000_000).toFixed(2)}m` : "—"}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}