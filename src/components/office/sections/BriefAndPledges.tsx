import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import sealSpot from "@/assets/illustrations/bc-seal.jpg.asset.json";
import { Explain } from "@/components/explain/Explain";
import { Illustration } from "@/components/marketing/Illustration";
import type { MinisterOfficePayload } from "@/lib/office/office.functions";

interface Props {
  office: MinisterOfficePayload;
  onTrack: number;
  atRisk: number;
  offTrack: number;
  onTrackPct: number;
  onDraftReport: () => void;
}

const STATUS_STYLE = {
  on_track: { label: "On track", bar: "var(--signal-positive)", chip: "bg-[var(--signal-positive)]/10 text-[var(--signal-positive)]", pct: 88 },
  at_risk: { label: "Watch", bar: "var(--gold-500)", chip: "bg-gold-500/15 text-gold-500", pct: 54 },
  off_track: { label: "Act now", bar: "var(--signal-negative)", chip: "bg-[var(--signal-negative)]/10 text-[var(--signal-negative)]", pct: 24 },
} as const;

export function BriefAndPledges({ office, onTrack, atRisk, offTrack, onTrackPct, onDraftReport }: Props) {
  const donutData = [
    { name: "On track", value: onTrack, color: "var(--signal-positive)" },
    { name: "Watch", value: atRisk, color: "var(--gold-500)" },
    { name: "Act now", value: offTrack, color: "var(--signal-negative)" },
  ].filter((d) => d.value > 0);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* TODAY'S BRIEF */}
      <section id="brief" className="office-enter scroll-mt-24 border border-line-200 bg-paper-0 p-5 xl:col-span-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">Today&apos;s Brief</h2>
          <div className="flex flex-wrap gap-2 font-mono text-[10px] tabular-nums">
            <span className="rounded-full bg-[var(--signal-negative)]/10 px-2 py-0.5 text-[var(--signal-negative)]">
              {office.brief.urgentCount} urgent
            </span>
            <span className="rounded-full bg-gold-500/15 px-2 py-0.5 text-gold-500">
              {office.brief.signalCount} signals
            </span>
            <span className="rounded-full bg-paper-100 px-2 py-0.5 text-ink-700">
              {office.brief.cabinetCount} Cabinet
            </span>
          </div>
        </div>

        <ol className="mt-4 space-y-3">
          {office.brief.highlights.slice(0, 3).map((h, i) => (
            <li key={i} className="flex items-start gap-3 border border-line-200 bg-paper-50 p-3.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink-950 font-mono text-[11px] text-paper-0">
                {i + 1}
              </span>
              <p className="text-sm leading-snug text-ink-900">{h}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* PLEDGE DELIVERY DONUT */}
      <section id="pledges" className="office-enter scroll-mt-24 border border-line-200 bg-paper-0 p-5 xl:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
            Pledge Delivery · Ch08 Mandate
          </h2>
          <Explain id="office.pledge_ontrack">
            <span className="font-mono text-xs tabular-nums text-ink-800">
              {onTrackPct}% on track ({office.deliverables.length} total)
            </span>
          </Explain>
        </div>

        {office.deliverables.length === 0 ? (
          <div className="mt-4 flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <Illustration src={sealSpot.url} variant="mark" />
            <div className="space-y-2">
              <p className="font-serif text-lg text-ink-950">No mandate deliverables assigned yet</p>
              <p className="text-sm text-ink-600">
                Draft a quarterly report or assign deliverables in Mandate Delivery to track progress here.
              </p>
              <button type="button" onClick={onDraftReport} className="btn-secondary text-xs">
                Draft quarterly brief
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
            <div className="relative mx-auto h-44 w-44 sm:col-span-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {donutData.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--paper-0)",
                      border: "1px solid var(--line-200)",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-serif text-2xl tabular-nums text-ink-950">{onTrackPct}%</span>
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-500">On track</span>
              </div>
            </div>

            <div className="space-y-2.5 sm:col-span-8">
              {office.deliverables.slice(0, 5).map((d) => {
                const st = STATUS_STYLE[d.status];
                return (
                  <div key={d.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <p className="truncate font-medium text-ink-950">{d.title}</p>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] uppercase ${st.chip}`}>
                        {st.label}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper-100">
                      <div className="h-full rounded-full" style={{ width: `${st.pct}%`, background: st.bar }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}