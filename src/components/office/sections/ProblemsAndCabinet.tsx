import { Landmark } from "lucide-react";

import lagSpot from "@/assets/illustrations/bc-lag.jpg.asset.json";
import { Illustration } from "@/components/marketing/Illustration";
import type { OfficeCabinetItem, OfficeProblem } from "@/lib/office/office.functions";

interface Props {
  problems: OfficeProblem[];
  cabinetItems: OfficeCabinetItem[];
  accent: string;
  onDraftSectorBrief: () => void;
}

export function ProblemsAndCabinet({ problems, cabinetItems, accent, onDraftSectorBrief }: Props) {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      {/* SECTOR PROBLEMS HEAT STRIP */}
      <section className="office-enter border border-line-200 bg-paper-0 p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
            Sector Problems · Ch02 Dossiers
          </h2>
          <span className="font-mono text-[10px] tabular-nums text-ink-500">{problems.length} tracked</span>
        </div>

        {problems.length === 0 ? (
          <div className="mt-4 flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <Illustration src={lagSpot.url} variant="mark" />
            <div className="space-y-2">
              <p className="font-serif text-lg text-ink-950">No bottlenecks logged yet</p>
              <p className="text-sm text-ink-600">
                Use the Workbench to generate a sector briefing and surface key constraints.
              </p>
              <button type="button" onClick={onDraftSectorBrief} className="btn-secondary text-xs">
                Draft sector briefing
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {problems.slice(0, 6).map((p) => {
              const heat = Math.min(100, Math.max(20, p.evidenceCount * 14));
              return (
                <div key={p.id} className="border border-line-200 bg-paper-50 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-ink-950">{p.title}</p>
                    <span className="shrink-0 rounded-full bg-paper-0 px-2 py-0.5 font-mono text-[10px] tabular-nums text-ink-700">
                      {p.evidenceCount} cites
                    </span>
                  </div>
                  {p.summary !== p.title && (
                    <p className="mt-1 line-clamp-2 text-xs text-ink-600">{p.summary}</p>
                  )}
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-paper-100">
                    <div className="h-full rounded-full" style={{ width: `${heat}%`, background: accent }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* CABINET TIMELINE */}
      <section className="office-enter border border-line-200 bg-paper-0 p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
            Cabinet Timeline · Ch06 Decisions
          </h2>
          <Landmark size={14} className="text-ink-400" />
        </div>

        {cabinetItems.length === 0 ? (
          <p className="mt-4 text-sm text-ink-500">No Cabinet agenda items sponsored by this ministry yet.</p>
        ) : (
          <ol className="mt-4 space-y-4 border-l-2 border-line-200 pl-4">
            {cabinetItems.slice(0, 5).map((c) => (
              <li key={c.id} className="relative">
                <span
                  className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-paper-0"
                  style={{ background: accent }}
                  aria-hidden="true"
                />
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink-950">{c.title}</p>
                    <p className="mt-0.5 text-xs text-ink-500">
                      {c.sessionTitle ?? "Upcoming session"} · {c.status ?? "draft"}
                    </p>
                  </div>
                  {c.readinessScore !== null && (
                    <span className="shrink-0 rounded-full bg-paper-100 px-2.5 py-0.5 font-mono text-[10px] tabular-nums text-ink-800">
                      {c.readinessScore}% ready
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}