import type { ReactNode } from "react";
import { X } from "lucide-react";

/** Collapsible right-side panel for narrative / briefing prose so reading stays out of the way of work. */
export function BriefingDrawer({
  open,
  onClose,
  title = "Briefing",
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink-950/35 print:hidden" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-line-200 bg-surface shadow-xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line-200 px-4 py-3">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-ink-950">{title}</h2>
            {subtitle && <p className="truncate text-xs text-ink-500">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close briefing" className="btn-ghost p-1.5">
            <X size={16} />
          </button>
        </div>
        <div className="workspace-paper flex-1 overflow-y-auto px-5 py-4 text-sm leading-relaxed text-ink-800">
          {children}
        </div>
      </aside>
    </div>
  );
}