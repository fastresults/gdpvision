import type { ReactNode } from "react";
import { BookOpen } from "lucide-react";

export interface WorkspaceHeaderProps {
  title: string;
  eyebrow?: string;
  status?: string;
  meta?: string;
  leading?: ReactNode;
  actions?: ReactNode;
  onOpenBriefing?: () => void;
  briefingLabel?: string;
}

/** Compact one-line operational page header — replaces magazine hero bands behind sign-in. */
export function WorkspaceHeader({
  title,
  eyebrow,
  status,
  meta,
  leading,
  actions,
  onOpenBriefing,
  briefingLabel = "Briefing",
}: WorkspaceHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line-200 pb-3">
      <div className="flex min-w-0 items-center gap-3">
        {leading}
        <div className="min-w-0">
          {(eyebrow || meta) && (
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
              {eyebrow && <span>{eyebrow}</span>}
              {eyebrow && meta && <span aria-hidden>·</span>}
              {meta && <span>{meta}</span>}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-xl font-semibold tracking-tight text-ink-950 sm:text-2xl">
              {title}
            </h1>
            {status && (
              <span className="inline-flex items-center border border-line-200 bg-paper-50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-600">
                {status}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 print:hidden">
        {onOpenBriefing && (
          <button type="button" onClick={onOpenBriefing} className="btn-ghost gap-1.5 px-2.5 py-1.5 text-xs">
            <BookOpen size={14} strokeWidth={1.75} />
            <span>{briefingLabel}</span>
          </button>
        )}
        {actions}
      </div>
    </header>
  );
}