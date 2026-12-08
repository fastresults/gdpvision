import { Link } from "@tanstack/react-router";
import { FileText, FolderOpen, RotateCcw } from "lucide-react";

import type { DirectiveOutputView, DirectiveTaskView } from "@/components/office/DirectiveTaskCard";
import { describeDirectiveEvent, eventActor, type DirectiveEventView } from "@/lib/office/directives/audit";

const TYPE_LABEL: Record<string, string> = {
  evidence_pack: "Evidence pack",
  analysis: "Analysis",
  scenario: "Scenario",
  document: "Document",
  press_release: "Press release",
  talking_points: "Talking points",
  policy_memo: "Policy memo",
  exec_brief: "Executive brief",
  op_ed: "Opinion piece",
};
const typeLabel = (t: string) => TYPE_LABEL[t] ?? t.replace(/_/g, " ");

/** Shown when a run has ended: what was produced, where it was filed, and what did not finish. */
export function DirectiveRunSummary({
  complete,
  summary,
  tasks,
  outputs,
  countryCode,
  ministrySlug,
  busy,
  onViewResult,
  onRetry,
}: {
  complete: boolean;
  /** Her closing line, as saved with the directive. */
  summary?: string | null;
  tasks: DirectiveTaskView[];
  outputs: DirectiveOutputView[];
  countryCode: string;
  ministrySlug: string;
  busy: boolean;
  onViewResult: (taskId: string) => void;
  onRetry: () => void;
}) {
  const positionOf = new Map(tasks.map((t) => [t.id, t.position]));
  const produced = outputs
    .filter((o) => o.output_type !== "filing_receipt")
    .sort((a, b) => (positionOf.get(a.task_id) ?? 0) - (positionOf.get(b.task_id) ?? 0));
  const done = tasks.filter((t) => t.status === "complete").length;
  const unfinished = tasks.filter((t) => t.status === "failed" || t.status === "blocked" || t.status === "cancelled");
  const filed = produced.filter((o) => o.asset_id).length;

  return (
    <section
      role="status"
      aria-label="Run summary"
      data-testid="directive-summary"
      className={`rounded border bg-paper-50 p-3 text-sm text-ink-950 ${complete ? "border-line-200" : "border-signal-red"}`}
    >
      <p className="font-medium">{summary?.trim() || (complete ? "All tasks are complete." : "The run has ended, and some tasks did not finish.")}</p>
      <p className="mt-1 text-xs text-ink-600">
        <span className="font-semibold tabular-nums text-ink-950">{done}</span> of{" "}
        <span className="font-semibold tabular-nums text-ink-950">{tasks.length}</span> tasks completed ·{" "}
        <span className="font-semibold tabular-nums text-ink-950">{filed}</span> draft{filed === 1 ? "" : "s"} saved in the ministry
        library. Nothing has been published.
      </p>

      {produced.length > 0 && (
        <ul aria-label="Outputs" className="mt-3 divide-y divide-line-200 rounded border border-line-200 bg-paper-0">
          {produced.map((o) => {
            const gaps = Array.isArray(o.missing_data) ? o.missing_data.length : 0;
            return (
              <li key={o.task_id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-2.5 py-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink-950">{o.title}</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500">
                    Task {positionOf.get(o.task_id) ?? "–"} · {typeLabel(o.output_type)}
                    {o.qc_status === "checked" && <span className="text-ink-950"> · Checked</span>}
                    {o.qc_status === "needs_attention" && <span className="text-signal-red"> · Needs your attention</span>}
                    {gaps > 0 && o.qc_status !== "needs_attention" && <span className="text-signal-red"> · {gaps} data gap{gaps === 1 ? "" : "s"}</span>}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button type="button" onClick={() => onViewResult(o.task_id)} className="btn-ghost gap-1 px-2 py-1 text-[11px]">
                    <FileText size={12} /> View
                  </button>
                  {o.asset_id && (
                    <Link
                      to="/console/$code/office/$ministry/library"
                      params={{ code: countryCode, ministry: ministrySlug }}
                      search={{ asset: o.asset_id }}
                      className="btn-secondary gap-1 px-2 py-1 text-[11px]"
                    >
                      <FolderOpen size={12} /> Open in library
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {unfinished.length > 0 && (
        <div className="mt-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal-red">Did not finish</p>
          <ul className="mt-1 space-y-0.5 text-xs text-ink-800">
            {unfinished.map((t) => (
              <li key={t.id}>
                <span className="font-semibold tabular-nums">Task {t.position}</span> · {t.title}
                {t.failure_reason ? ` — ${t.failure_reason}` : ""}
              </li>
            ))}
          </ul>
          <button type="button" onClick={onRetry} disabled={busy} className="btn-primary mt-2 gap-1.5 px-3 py-1.5 text-xs">
            <RotateCcw size={12} /> Retry failed tasks
          </button>
          <p className="mt-1 text-[11px] text-ink-500">Completed work is kept. Only the tasks that did not finish run again.</p>
        </div>
      )}
    </section>
  );
}

const TIME = new Intl.DateTimeFormat(undefined, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });

/** Every recorded step of a directive, oldest first: who did what, and when. */
export function DirectiveAuditTrail({
  events,
  tasks,
  viewerId,
  actors,
}: {
  events: DirectiveEventView[];
  tasks: DirectiveTaskView[];
  viewerId: string | null;
  actors: Record<string, string>;
}) {
  if (!events.length) return null;
  const positionOf = new Map(tasks.map((t) => [t.id, t.position]));
  return (
    <details data-testid="directive-audit" className="rounded border border-line-200 bg-paper-0">
      <summary className="cursor-pointer px-3 py-2 text-xs font-medium text-ink-950">
        Audit trail
        <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500">
          {events.length} recorded step{events.length === 1 ? "" : "s"}
        </span>
      </summary>
      <ol className="max-h-[360px] space-y-0 overflow-y-auto border-t border-line-200">
        {events.map((e) => (
          <li key={e.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 border-b border-line-100 px-3 py-1.5 last:border-b-0">
            <time dateTime={e.created_at} className="whitespace-nowrap font-mono text-[10px] tabular-nums text-ink-500">
              {TIME.format(new Date(e.created_at))}
            </time>
            <div className="min-w-0 text-xs text-ink-800">
              {describeDirectiveEvent(e, e.task_id ? positionOf.get(e.task_id) : undefined)}
              <span className="ml-1.5 text-[11px] text-ink-500">· {eventActor(e.actor_id, viewerId, actors)}</span>
            </div>
          </li>
        ))}
      </ol>
    </details>
  );
}
