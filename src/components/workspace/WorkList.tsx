import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

export interface WorkItem {
  id: string;
  title: string;
  subtitle?: string;
  category?: string;
  status?: string;
  tone?: "neutral" | "positive" | "negative" | "caution";
  meta?: string;
  action?: ReactNode;
  onClick?: () => void;
}

const STATUS_STYLE: Record<NonNullable<WorkItem["tone"]>, string> = {
  neutral: "border-line-200 bg-paper-50 text-ink-600",
  positive: "border-[var(--signal-positive)]/30 bg-[var(--signal-positive)]/10 text-[var(--signal-positive)]",
  negative: "border-[var(--signal-negative)]/30 bg-[var(--signal-negative)]/10 text-[var(--signal-negative)]",
  caution: "border-[var(--signal-caution)]/30 bg-[var(--signal-caution)]/10 text-[var(--signal-caution)]",
};

/** Dense operational list with search, status filter pills, counts and row actions. */
export function WorkList({
  title,
  items,
  emptyMessage = "Nothing open right now.",
  searchable = false,
  headerAction,
}: {
  title: string;
  items: WorkItem[];
  emptyMessage?: string;
  searchable?: boolean;
  headerAction?: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const statuses = useMemo(() => {
    const set = new Set<string>();
    for (const i of items) {
      if (i.status) set.add(i.status);
    }
    return Array.from(set);
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.subtitle?.toLowerCase().includes(q) ?? false) ||
        (item.category?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, query, statusFilter]);

  return (
    <section className="border border-line-200 bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-200 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-950">{title}</h2>
          <span data-numeric className="rounded-sm bg-paper-100 px-1.5 py-0.5 font-mono text-[10px] text-ink-600">
            {filtered.length}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {searchable && (
            <label className="relative flex items-center">
              <Search size={13} className="pointer-events-none absolute left-2 text-ink-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter…"
                className="w-36 border border-line-200 bg-paper-0 py-1 pl-7 pr-2 text-xs text-ink-950 placeholder:text-ink-400 focus:border-gold-500 focus:outline-hidden sm:w-44"
              />
            </label>
          )}
          {headerAction}
        </div>
      </div>

      {statuses.length > 1 && (
        <div className="flex flex-wrap items-center gap-1 border-b border-line-100 bg-paper-50/60 px-3.5 py-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
              statusFilter === "all" ? "bg-ink-950 text-paper-0" : "text-ink-500 hover:text-ink-950"
            }`}
          >
            All ({items.length})
          </button>
          {statuses.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                statusFilter === st ? "bg-ink-950 text-paper-0" : "text-ink-500 hover:text-ink-950"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="px-3.5 py-6 text-xs text-ink-500">{emptyMessage}</p>
      ) : (
        <ul className="divide-y divide-line-100">
          {filtered.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-paper-50"
            >
              <div className="min-w-0 flex-1">
                {item.onClick ? (
                  <button
                    type="button"
                    onClick={item.onClick}
                    className="block max-w-full truncate text-left text-sm font-medium text-ink-950 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-500"
                  >
                    {item.title}
                  </button>
                ) : (
                  <p className="truncate text-sm font-medium text-ink-950">{item.title}</p>
                )}
                {(item.subtitle || item.category || item.meta) && (
                  <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-500">
                    {item.category && (
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-400">
                        {item.category}
                      </span>
                    )}
                    {item.subtitle && <span className="truncate">{item.subtitle}</span>}
                    {item.meta && (
                      <span className="font-mono text-[10px] text-ink-400" data-numeric>
                        {item.meta}
                      </span>
                    )}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {item.status && (
                  <span
                    className={`border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${STATUS_STYLE[item.tone ?? "neutral"]}`}
                  >
                    {item.status}
                  </span>
                )}
                {item.action}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}