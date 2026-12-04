import { useServerFn } from "@tanstack/react-start";
import { ArrowDownRight, ArrowUpRight, Check, ChevronDown, ChevronRight, ExternalLink, Pencil } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, Cell, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { toast } from "sonner";

import { Explain } from "@/components/explain/Explain";
import { Illustration } from "@/components/marketing/Illustration";
import { PLAN_ILLUSTRATIONS, type MinisterPlanSectionDTO } from "@/lib/office/plan";
import { updatePlanSection } from "@/lib/office/plan.functions";

function fmt(v: number | null): string {
  if (v === null) return "—";
  return v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const SOURCE_LABEL = {
  second_brain: "Second Brain",
  library: "Ministry Library",
  deep_research: "Independent Research",
} as const;

export function MinisterPlanSectionCard({
  section,
  exhibitNumber,
  defaultExpanded = false,
  onSaved,
}: {
  section: MinisterPlanSectionDTO;
  exhibitNumber: number;
  defaultExpanded?: boolean;
  onSaved: () => void;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [editing, setEditing] = useState(false);
  const [draftIntention, setDraftIntention] = useState(
    section.ministerIntention ?? section.content.recommendedIntention,
  );
  const [saving, setSaving] = useState(false);
  const saveSectionFn = useServerFn(updatePlanSection);

  const plate = PLAN_ILLUSTRATIONS[section.illustrationKey] ?? PLAN_ILLUSTRATIONS.cover;
  const effectiveTarget = section.targetValue ?? section.proposedTarget;
  const isProposed = section.targetValue === null && section.proposedTarget !== null;

  const chartData = [
    ...(section.currentValue !== null ? [{ name: "Today", value: section.currentValue, kind: "current" }] : []),
    ...(effectiveTarget !== null ? [{ name: isProposed ? "Proposed" : "Target", value: effectiveTarget, kind: "target" }] : []),
  ];

  const saveIntention = async () => {
    setSaving(true);
    try {
      await saveSectionFn({ data: { sectionId: section.id, ministerIntention: draftIntention.trim() } });
      setEditing(false);
      toast.success("Intention saved.");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save intention.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="border-b border-line-200 bg-paper-0 print:break-inside-avoid">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-paper-50 print:px-0"
      >
        <div className="flex min-w-0 items-center gap-3">
          {expanded ? <ChevronDown size={15} className="shrink-0 text-ink-500" /> : <ChevronRight size={15} className="shrink-0 text-ink-500" />}
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-500">
              Exhibit {exhibitNumber}
            </p>
            <h3 className="truncate font-serif text-lg text-ink-950">{section.kpiLabel}</h3>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-5">
          <div className="text-right">
            <span className="block text-[10px] uppercase tracking-wider text-ink-400">Today</span>
            <span className="office-num text-base text-ink-950">{fmt(section.currentValue)}</span>
          </div>
          <div className="text-right">
            <span className="block text-[10px] uppercase tracking-wider text-ink-400">
              {isProposed ? "Proposed" : "Target"}
            </span>
            <span className="office-num text-base text-gold-500">{fmt(effectiveTarget)}</span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-line-200 px-2 py-0.5 text-[10px] uppercase tracking-wider text-ink-600">
            {section.direction === "down" ? <ArrowDownRight size={11} /> : <ArrowUpRight size={11} />}
            {section.confidence}
          </span>
        </div>
      </button>

      {expanded && (
        <div className="space-y-6 border-t border-line-100 px-5 py-5 print:px-0">
          {/* Top split: Where we stand + Exhibit chart & engraving */}
          <div className="grid gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div className="space-y-4">
              <div>
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                  1. Where we stand
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-800">{section.content.whereWeStand}</p>
                {section.content.regionalComparison && (
                  <p className="mt-2 text-sm leading-relaxed text-ink-700">{section.content.regionalComparison}</p>
                )}
              </div>

              <div className="border-l-2 border-gold-500 bg-paper-50 px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-600">
                    2. What we intend (Minister&apos;s voice)
                  </h4>
                  {!editing && (
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className="btn-ghost px-2 py-1 text-[11px] print:hidden"
                    >
                      <Pencil size={11} /> Edit
                    </button>
                  )}
                </div>
                {editing ? (
                  <div className="mt-2 space-y-2">
                    <textarea
                      rows={3}
                      value={draftIntention}
                      onChange={(e) => setDraftIntention(e.target.value)}
                      className="w-full rounded border border-line-200 bg-paper-0 p-2 text-sm text-ink-950"
                    />
                    <div className="flex gap-2">
                      <button type="button" disabled={saving} onClick={saveIntention} className="btn-primary text-xs">
                        <Check size={12} /> {saving ? "Saving…" : "Save intention"}
                      </button>
                      <button type="button" onClick={() => setEditing(false)} className="btn-ghost text-xs">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-1.5 font-serif text-base italic text-ink-950">
                    &ldquo;{section.ministerIntention || section.content.recommendedIntention}&rdquo;
                  </p>
                )}
                {(section.content.growthOutcome || section.content.progressMeasure) && (
                  <div className="mt-3 grid gap-3 border-t border-gold-500/30 pt-3 sm:grid-cols-2">
                    {section.content.growthOutcome && (
                      <div>
                        <h5 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-500">
                          Growth outcome
                        </h5>
                        <p className="mt-1 text-sm leading-relaxed text-ink-800">{section.content.growthOutcome}</p>
                      </div>
                    )}
                    {section.content.progressMeasure && (
                      <div>
                        <h5 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-500">
                          How we will measure progress
                        </h5>
                        <p className="mt-1 text-sm leading-relaxed text-ink-800">{section.content.progressMeasure}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col items-end justify-between gap-4 border-l border-line-100 pl-4">
              <div className="w-full">
                <div className="flex items-center justify-between gap-2 text-[11px] text-ink-500">
                  <span className="font-medium">{section.content.exhibitTitle}</span>
                  {isProposed && <Explain id="office.plan_proposed_target">Proposed</Explain>}
                </div>
                {chartData.length > 0 && (
                  <div className="mt-2 h-28 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 12, bottom: 4, left: 4 }}>
                        <XAxis type="number" hide />
                        <YAxis type="category" dataKey="name" width={64} tick={{ fontSize: 11 }} />
                        <Bar dataKey="value" barSize={16} radius={[0, 2, 2, 0]} isAnimationActive={false}>
                          {chartData.map((d) => (
                            <Cell
                              key={d.name}
                              fill={d.kind === "target" ? "var(--gold-500)" : "var(--ink-800)"}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="mt-1 flex items-center justify-between text-[11px] text-ink-500">
                  <span>Unit: {section.kpiUnit ?? "index"}</span>
                  <Explain id="office.plan_confidence">Confidence: {section.confidence}</Explain>
                </div>
              </div>
              <Illustration src={plate.url} variant="spot" className="opacity-90" />
            </div>
          </div>

          {/* 3. Recommended plan */}
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500">
              3. Recommended plan
            </h4>
            <div className="mt-2 overflow-x-auto border border-line-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-paper-50 text-[10px] uppercase tracking-wider text-ink-500">
                  <tr>
                    <th className="border-b border-line-200 px-3 py-2">Move</th>
                    <th className="border-b border-line-200 px-3 py-2">Owner</th>
                    <th className="border-b border-line-200 px-3 py-2">90 days</th>
                    <th className="border-b border-line-200 px-3 py-2">1 year</th>
                    <th className="border-b border-line-200 px-3 py-2">3 years</th>
                  </tr>
                </thead>
                <tbody>
                  {section.content.moves.map((m, idx) => (
                    <tr key={idx} className="border-b border-line-100 last:border-b-0">
                      <td className="px-3 py-2.5 font-medium text-ink-950">{m.title}</td>
                      <td className="px-3 py-2.5 text-ink-700">{m.owner}</td>
                      <td className="px-3 py-2.5 text-ink-700">{m.milestone90d}</td>
                      <td className="px-3 py-2.5 text-ink-700">{m.milestone1y}</td>
                      <td className="px-3 py-2.5 text-ink-700">{m.milestone3y}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. Talking points & 5. Risks */}
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                4. Talking points (Press, Cabinet &amp; Town Hall)
              </h4>
              <ol className="mt-2 space-y-2 text-sm text-ink-800">
                {section.content.talkingPoints.map((tp, idx) => (
                  <li key={idx} className="flex gap-2.5">
                    <span className="office-num shrink-0 text-xs text-gold-500">{idx + 1}.</span>
                    <span>{tp}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="space-y-3">
              <div>
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                  5. Risks &amp; what would change our mind
                </h4>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-ink-800">
                  {section.content.risks.map((r, idx) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              </div>
              {section.content.whatWouldChangeOurMind && (
                <p className="border-t border-line-100 pt-2 text-xs text-ink-600">
                  <strong className="text-ink-900">Trigger to revise: </strong>
                  {section.content.whatWouldChangeOurMind}
                </p>
              )}
            </div>
          </div>

          {/* 6. Evidence */}
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500">
              6. Evidence
            </h4>
            {section.citations.length === 0 ? (
              <p className="mt-1 text-xs text-ink-500">No external citations recorded for this section.</p>
            ) : (
              <ol className="mt-2 grid gap-1.5 text-xs text-ink-700 sm:grid-cols-2">
                {section.citations.map((c) => (
                  <li key={c.index} className="flex items-start gap-2 rounded border border-line-100 bg-paper-50 px-2.5 py-1.5">
                    <span className="office-num shrink-0 text-gold-500">[{c.index}]</span>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[10px] uppercase tracking-wider text-ink-400">
                        {SOURCE_LABEL[c.sourceType]}
                      </span>
                      {c.url ? (
                        <a
                          href={c.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-ink-900 underline decoration-line-200 hover:text-gold-500"
                        >
                          <span className="truncate">{c.title}</span>
                          <ExternalLink size={10} className="shrink-0" />
                        </a>
                      ) : (
                        <span className="block truncate font-medium text-ink-900">{c.title}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}
    </article>
  );
}