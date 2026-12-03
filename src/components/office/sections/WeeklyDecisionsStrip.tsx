import { ArrowUpRight } from "lucide-react";

import { Explain } from "@/components/explain/Explain";
import type { WorkbenchTab } from "@/components/office/MinisterWorkbench";
import type { WeeklyDecisionItem } from "@/lib/office/priorities";

interface Props {
  items: WeeklyDecisionItem[];
  onOpenWorkbench: (tab: WorkbenchTab) => void;
}

const TAG_STYLE: Record<WeeklyDecisionItem["source"], string> = {
  pledge: "border-[var(--signal-negative)]/40 bg-[var(--signal-negative)]/10 text-[var(--signal-negative)]",
  kpi: "border-[var(--signal-negative)]/40 bg-[var(--signal-negative)]/10 text-[var(--signal-negative)]",
  press: "border-gold-500/40 bg-gold-500/15 text-gold-500",
  cabinet: "border-ink-400/40 bg-paper-100 text-ink-800",
};

export function WeeklyDecisionsStrip({ items, onOpenWorkbench }: Props) {
  if (items.length === 0) return null;

  return (
    <section className="office-panel office-enter border border-line-200 bg-paper-0 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Explain id="office.weekly_decisions">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold-500">
            Decisions For You This Week
          </h2>
        </Explain>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
          Top {items.length} priorities
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-3 border border-line-200 bg-paper-100/60 p-3.5"
          >
            <div className="space-y-1.5">
              <span
                className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] ${TAG_STYLE[item.source]}`}
              >
                {item.tag}
              </span>
              <p className="text-sm font-medium leading-snug text-ink-950">{item.title}</p>
              <p className="line-clamp-2 text-xs leading-relaxed text-ink-600">{item.detail}</p>
            </div>

            <div>
              {item.actionKind === "open_pledge" && item.href ? (
                <a href={item.href} className="btn-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[11px]">
                  {item.actionLabel} <ArrowUpRight size={12} />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenWorkbench(item.actionKind === "draft_response" ? "generate" : "ask")}
                  className="btn-accent inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
                >
                  {item.actionLabel} <ArrowUpRight size={12} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}