import type { ReactNode } from "react";

import type { DeskUrgency } from "@/lib/office/desk";

export const URGENCY_DOT: Record<DeskUrgency, string> = {
  today: "bg-signal-negative",
  week: "bg-signal-caution",
  info: "bg-ink-300",
};

export const URGENCY_LABEL: Record<DeskUrgency, string> = {
  today: "Needs you today",
  week: "This week",
  info: "For information",
};

export function UrgencyDot({ urgency }: { urgency: DeskUrgency }) {
  return (
    <span
      aria-label={URGENCY_LABEL[urgency]}
      title={URGENCY_LABEL[urgency]}
      className={`mt-1.5 inline-block size-2 shrink-0 rounded-full ${URGENCY_DOT[urgency]}`}
    />
  );
}

export function DeskPanel({
  title,
  icon,
  aside,
  children,
  className = "",
  id,
}: {
  title: string;
  icon?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      aria-label={title}
      className={`office-panel flex min-h-0 flex-col rounded-xl border border-line-200 bg-paper-0 ${className}`}
    >
      <header className="flex items-center justify-between gap-2 border-b border-line-100 px-4 py-2.5">
        <h2 className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-700">
          {icon}
          {title}
        </h2>
        {aside}
      </header>
      {children}
    </section>
  );
}

export function TabPills<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: ReadonlyArray<{ id: T; label: string; count?: number }>;
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-1 px-4 pt-3">
      {tabs.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={`rounded-full border px-2.5 py-0.5 text-[11px] transition-colors ${
              active
                ? "border-gold-500 bg-paper-100 font-semibold text-ink-950"
                : "border-line-200 text-ink-600 hover:border-ink-400 hover:text-ink-950"
            }`}
          >
            {t.label}
            {typeof t.count === "number" && (
              <span className={`ml-1 tabular-nums ${active ? "text-gold-500" : "text-ink-400"}`}>{t.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <p className="m-4 rounded-lg border border-dashed border-line-200 px-4 py-6 text-center text-xs text-ink-500">
      {children}
    </p>
  );
}

export function relativeTime(iso: string | null, now = Date.now()): string {
  if (!iso) return "";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "";
  const diff = t - now;
  const abs = Math.abs(diff);
  const mins = Math.round(abs / 60_000);
  const hours = Math.round(abs / 3_600_000);
  const days = Math.round(abs / 86_400_000);
  const txt = mins < 60 ? `${mins}m` : hours < 24 ? `${hours}h` : `${days}d`;
  return diff >= 0 ? `in ${txt}` : `${txt} ago`;
}
