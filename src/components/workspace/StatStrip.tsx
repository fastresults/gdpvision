export interface StatItem {
  id?: string;
  label: string;
  value: string;
  delta?: string;
  tone?: "neutral" | "positive" | "negative" | "caution";
  target?: string;
  onClick?: () => void;
}

const TONE_CLASS: Record<NonNullable<StatItem["tone"]>, string> = {
  neutral: "text-ink-500",
  positive: "text-[var(--signal-positive)]",
  negative: "text-[var(--signal-negative)]",
  caution: "text-[var(--signal-caution)]",
};

/** Dense 4–6 column KPI strip with bold tabular numbers. */
export function StatStrip({ items }: { items: StatItem[] }) {
  const cols =
    items.length >= 6
      ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
      : items.length === 5
        ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
        : "grid-cols-2 sm:grid-cols-4";

  return (
    <dl className={`grid gap-px border border-line-200 bg-line-200 ${cols}`}>
      {items.map((item) => {
        const body = (
          <>
            <dt className="truncate font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
              {item.label}
            </dt>
            <dd className="mt-1 flex items-baseline justify-between gap-2">
              <span className="office-num truncate text-lg text-ink-950 sm:text-xl" data-numeric>
                {item.value}
              </span>
              {item.delta && (
                <span className={`shrink-0 font-mono text-[10px] font-medium ${TONE_CLASS[item.tone ?? "neutral"]}`}>
                  {item.delta}
                </span>
              )}
            </dd>
            {item.target && (
              <p className="mt-0.5 truncate font-mono text-[10px] text-ink-400">Target {item.target}</p>
            )}
          </>
        );

        if (item.onClick) {
          return (
            <div key={item.id ?? item.label} className="min-w-0 bg-surface">
              <button
                type="button"
                onClick={item.onClick}
                className="block h-full w-full min-w-0 px-3.5 py-2.5 text-left transition-colors hover:bg-paper-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-500"
              >
                {body}
              </button>
            </div>
          );
        }

        return (
          <div key={item.id ?? item.label} className="min-w-0 bg-surface px-3.5 py-2.5">
            {body}
          </div>
        );
      })}
    </dl>
  );
}