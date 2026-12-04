import { Explain } from "@/components/explain/Explain";
import type { DeskCounts } from "@/lib/office/desk";

export type DeskFilter = "approval" | "meetings" | "press" | "kpis" | "pledges";

export function TodayStrip({
  counts,
  active,
  onSelect,
}: {
  counts: DeskCounts;
  active: DeskFilter | null;
  onSelect: (f: DeskFilter | null) => void;
}) {
  const tiles: Array<{ id: DeskFilter; value: string; label: string; alert: boolean }> = [
    { id: "approval", value: String(counts.needsSignature), label: "Need your signature", alert: counts.needsSignature > 0 },
    { id: "meetings", value: String(counts.meetingsToday), label: "Meetings today", alert: false },
    { id: "press", value: String(counts.pressP1), label: "Press P1", alert: counts.pressP1 > 0 },
    { id: "kpis", value: String(counts.kpisOffTrack), label: "KPIs off track", alert: counts.kpisOffTrack > 0 },
    {
      id: "pledges",
      value: counts.pledgesOnTrackPct === null ? "—" : `${counts.pledgesOnTrackPct}%`,
      label: "Pledges on track",
      alert: counts.pledgesOnTrackPct !== null && counts.pledgesOnTrackPct < 60,
    },
  ];

  return (
    <div className="relative grid grid-cols-2 gap-2 sm:grid-cols-5">
      {tiles.map((t) => {
        const isActive = active === t.id;
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelect(isActive ? null : t.id)}
            className={`office-panel group flex items-baseline gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
              isActive ? "border-gold-500 bg-paper-100" : "border-line-200 bg-paper-0 hover:border-ink-400"
            }`}
          >
            <span
              className={`text-3xl font-semibold leading-none tabular-nums ${
                t.alert ? "text-signal-negative" : "text-ink-950"
              }`}
            >
              {t.value}
            </span>
            <span className="text-xs leading-tight text-ink-600 group-hover:text-ink-900">{t.label}</span>
          </button>
        );
      })}
      <span className="absolute -top-5 right-0 text-[10px] text-ink-400">
        <Explain id="office.desk_counts">How these are counted</Explain>
      </span>
    </div>
  );
}
