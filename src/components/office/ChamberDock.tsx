import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { OFFICE_CHAMBERS } from "@/lib/office/tasks";

export function ChamberDock({
  countryCode,
  ministrySlug,
}: {
  countryCode: string;
  ministrySlug: string;
}) {
  return (
    <div className="office-panel rounded-lg border border-line-200 bg-paper-0 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-500">
          Chamber Dock · Direct Access
        </span>
        <span className="font-mono text-[10px] text-ink-400">Scoped to {countryCode}</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
        {OFFICE_CHAMBERS.map((ch) => (
          <Link
            key={ch.code}
            to={`/console/${countryCode}/chamber/${ch.slug}` as never}
            search={{ ministry: ministrySlug } as never}
            className="group flex items-center justify-between rounded border border-line-200 bg-paper-50 px-2.5 py-2 text-left transition-colors hover:border-gold-500 hover:bg-paper-100"
          >
            <div className="min-w-0">
              <div className="font-mono text-[10px] font-semibold text-gold-500">Ch {ch.code}</div>
              <div className="truncate text-xs font-medium text-ink-900">{ch.shortLabel}</div>
            </div>
            <ArrowUpRight size={12} className="shrink-0 text-ink-400 group-hover:text-ink-900" />
          </Link>
        ))}
      </div>
    </div>
  );
}