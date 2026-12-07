import { ArrowDown, ArrowUp, Check, Pencil, Trash2, X } from "lucide-react";
import { useState } from "react";

import { DIRECTIVE_TOOLS } from "@/lib/office/directives/plan-rules";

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
}

const TOOL_LABEL = new Map<string, string>(DIRECTIVE_TOOLS.map((t) => [t.id, t.label]));

const STATUS_LABEL: Record<string, string> = {
  queued: "Queued",
  running: "Running",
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
  onMove: (toPosition: number) => void;
  onRemove: () => void;
  onReword: (title: string, description: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const iconBtn =
    "inline-flex size-7 items-center justify-center rounded border border-line-200 bg-paper-0 text-ink-700 transition-colors hover:border-ink-950 hover:text-ink-950 disabled:opacity-40";

  return (
    <li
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
                <span className="shrink-0 rounded bg-paper-100 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-700">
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
