export interface PanelTab<T extends string = string> {
  id: T;
  label: string;
  count?: number;
}

/** Horizontal workspace tab bar with item counts. */
export function PanelTabs<T extends string>({
  tabs,
  active,
  onChange,
  ariaLabel = "Workspace sections",
}: {
  tabs: PanelTab<T>[];
  active: T;
  onChange: (id: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex items-center gap-1 overflow-x-auto border-b border-line-200 print:hidden"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-500 ${
              isActive
                ? "border-ink-950 text-ink-950"
                : "border-transparent text-ink-500 hover:border-line-200 hover:text-ink-950"
            }`}
          >
            <span>{tab.label}</span>
            {typeof tab.count === "number" && (
              <span
                data-numeric
                className={`rounded-sm px-1.5 py-0.5 font-mono text-[10px] ${
                  isActive ? "bg-ink-950 text-paper-0" : "bg-paper-100 text-ink-600"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}