import { ArrowDown, ArrowUp, Check, Loader2, Pencil, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { CitedMarkdown } from "@/components/citations/CitedMarkdown";
import { DIRECTIVE_TOOLS } from "@/lib/office/directives/plan-rules";
import { MAX_TASK_ATTEMPTS } from "@/lib/office/directives/run-rules";

export interface DirectiveTaskView {
  id: string;
  task_key: string;
  position: number;
  title: string;
  description: string;
  tool: string;
  stage: string;
  depends_on: string[];
  status: string;
  attempts: number;
  failure_reason: string | null;
  question?: string | null;
  question_reason?: string | null;
  answer?: string | null;
  asked_at?: string | null;
  question_unanswered?: boolean;
}

export interface DirectiveOutputView {
  task_id: string;
  title: string;
  output_type: string;
  content_markdown: string | null;
  citations: unknown;
  missing_data: unknown;
  asset_id: string | null;
  qc_status?: string;
  qc_notes?: unknown;
}

/** Her review notes on a draft, as plain sentences. */
export function qcNotes(output: Pick<DirectiveOutputView, "qc_notes">): string[] {
  return Array.isArray(output.qc_notes) ? output.qc_notes.filter((m): m is string => typeof m === "string") : [];
}

const STATUS_TONE: Record<string, string> = {
  queued: "bg-paper-100 text-ink-700",
  running: "bg-gold-500 text-ink-950",
  needs_input: "bg-gold-500 text-ink-950",
  complete: "bg-ink-950 text-paper-0",
  failed: "bg-signal-red text-paper-0",
  blocked: "bg-paper-100 text-signal-red",
  cancelled: "bg-paper-100 text-ink-500",
};

const TOOL_LABEL = new Map<string, string>(DIRECTIVE_TOOLS.map((t) => [t.id, t.label]));

const STATUS_LABEL: Record<string, string> = {
  queued: "Queued",
  running: "Running",
  needs_input: "Waiting for you",
  complete: "Complete",
  failed: "Failed",
  blocked: "Blocked",
  cancelled: "Cancelled",
};

/** One numbered task in a directive plan. Edit controls show only while the plan is a draft. */
export function DirectiveTaskCard({
  task,
  total,
  needs,
  editable,
  busy,
  showStatus,
  output,
  focusSignal,
  onMove,
  onRemove,
  onReword,
}: {
  task: DirectiveTaskView;
  total: number;
  /** Positions of the tasks this one waits for. */
  needs: number[];
  editable: boolean;
  busy: boolean;
  showStatus: boolean;
  /** The saved result of this task, once it has one. */
  output?: DirectiveOutputView | null;
  /** Changes each time the summary asks to show this task's result. */
  focusSignal?: number;
  onMove: (toPosition: number) => void;
  onRemove: () => void;
  onReword: (title: string, description: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const cardRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (!focusSignal || !cardRef.current) return;
    const result = cardRef.current.querySelector("details");
    if (result) result.open = true;
    cardRef.current.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [focusSignal]);
  const iconBtn =
    "inline-flex size-7 items-center justify-center rounded border border-line-200 bg-paper-0 text-ink-700 transition-colors hover:border-ink-950 hover:text-ink-950 disabled:opacity-40";

  return (
    <li
      ref={cardRef}
      data-testid={`directive-task-${task.position}`}
      className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded border border-line-200 bg-paper-0 p-3"
    >
      <span className="flex size-7 items-center justify-center rounded-full bg-ink-950 text-xs font-bold tabular-nums text-paper-0">
        {task.position}
      </span>
      <div className="min-w-0">
        {editing ? (
          <div className="space-y-2">
            <input
              aria-label={`Task ${task.position} title`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={140}
              className="w-full rounded border border-line-200 bg-paper-50 px-2 py-1.5 text-sm font-semibold text-ink-950 focus:border-gold-500 focus:outline-hidden"
            />
            <textarea
              aria-label={`Task ${task.position} description`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={600}
              rows={3}
              className="w-full rounded border border-line-200 bg-paper-50 px-2 py-1.5 text-xs text-ink-800 focus:border-gold-500 focus:outline-hidden"
            />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  onReword(title, description);
                  setEditing(false);
                }}
                className="btn-primary gap-1 px-2.5 py-1 text-xs"
              >
                <Check size={12} /> Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setTitle(task.title);
                  setDescription(task.description);
                  setEditing(false);
                }}
                className="btn-ghost gap-1 px-2.5 py-1 text-xs"
              >
                <X size={12} /> Discard
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-sm font-semibold text-ink-950">{task.title}</h4>
              {showStatus && (
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${STATUS_TONE[task.status] ?? STATUS_TONE["queued"]}`}
                >
                  {task.status === "running" && <Loader2 size={10} className="animate-spin" />}
                  {STATUS_LABEL[task.status] ?? task.status}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-ink-700">{task.description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500">
              <span>{task.stage}</span>
              <span className="normal-case tracking-normal">{TOOL_LABEL.get(task.tool) ?? task.tool}</span>
              {needs.length > 0 && <span>After {needs.map((n) => `task ${n}`).join(", ")}</span>}
            </div>
            {showStatus && task.failure_reason && task.status !== "complete" && (
              <p className={`mt-2 text-xs ${task.status === "queued" || task.status === "running" ? "text-ink-600" : "text-signal-red"}`}>
                {task.status === "queued" || task.status === "running"
                  ? `Attempt ${Math.min(task.attempts + (task.status === "queued" ? 1 : 0), MAX_TASK_ATTEMPTS)} of ${MAX_TASK_ATTEMPTS} — last attempt: ${task.failure_reason}`
                  : task.failure_reason}
              </p>
            )}
            {showStatus && output && <TaskResult output={output} />}
            {editable && (
              <div className="mt-2 flex items-center gap-1.5">
                <button type="button" className={iconBtn} disabled={busy || task.position === 1} onClick={() => onMove(task.position - 1)} aria-label={`Move task ${task.position} up`}>
                  <ArrowUp size={13} />
                </button>
                <button type="button" className={iconBtn} disabled={busy || task.position === total} onClick={() => onMove(task.position + 1)} aria-label={`Move task ${task.position} down`}>
                  <ArrowDown size={13} />
                </button>
                <button type="button" className={iconBtn} disabled={busy} onClick={() => setEditing(true)} aria-label={`Edit task ${task.position}`}>
                  <Pencil size={13} />
                </button>
                <button type="button" className={iconBtn} disabled={busy} onClick={onRemove} aria-label={`Remove task ${task.position}`}>
                  <Trash2 size={13} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </li>
  );
}

function TaskResult({ output }: { output: DirectiveOutputView }) {
  const missing = Array.isArray(output.missing_data) ? output.missing_data.filter((m): m is string => typeof m === "string") : [];
  const sources = (Array.isArray(output.citations) ? output.citations : []).flatMap((c, i) =>
    c && typeof c === "object" && "title" in c && typeof c.title === "string"
      ? [{ n: "n" in c && typeof c.n === "number" ? c.n : i + 1, title: c.title, url: "url" in c && typeof c.url === "string" ? c.url : null }]
      : [],
  );
  const review = qcNotes(output);
  return (
    <div className="mt-2 space-y-2">
      {output.qc_status === "checked" && (
        <p data-testid="qc-checked" className="inline-flex items-center gap-1 rounded bg-ink-950 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-paper-0">
          <Check size={10} /> Checked by Chief of Staff
        </p>
      )}
      {output.qc_status === "needs_attention" && (
        <div data-testid="qc-attention" className="rounded border border-gold-500 bg-paper-50 px-2.5 py-2 text-xs text-ink-950">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-700">Needs your attention · Chief of Staff review</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {review.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      )}
      {missing.length > 0 && output.qc_status !== "needs_attention" && (
        <div className="rounded border border-signal-red bg-paper-50 px-2.5 py-2 text-xs text-ink-950">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal-red">Data missing</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {missing.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      )}
      <details className="rounded border border-line-200 bg-paper-50">
        <summary className="cursor-pointer px-2.5 py-1.5 text-xs font-medium text-ink-950">
          View result
          <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500">
            {[sources.length ? `${sources.length} source${sources.length === 1 ? "" : "s"}` : "", output.asset_id ? "filed in library" : ""]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </summary>
        <div className="max-h-[420px] overflow-y-auto border-t border-line-200 px-3 py-2">
          <CitedMarkdown
            source={output.content_markdown ?? ""}
            citations={sources.filter((c) => c.url).map((c) => ({ n: c.n, title: c.title, url: c.url as string }))}
            className="workspace-paper text-[13px] text-ink-800"
          />
          {sources.length > 0 && (
            <div className="mt-3 border-t border-line-200 pt-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">Sources</p>
              <ol className="mt-1 space-y-0.5 text-xs text-ink-700">
                {sources.map((c) => (
                  <li key={c.n}>
                    <span className="tabular-nums text-ink-500">[{c.n}]</span> {c.title}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </details>
    </div>
  );
}
