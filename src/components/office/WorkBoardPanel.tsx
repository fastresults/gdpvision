import { Check, ChevronDown, ChevronUp, Clock, Loader2, X } from "lucide-react";
import { useState } from "react";

import { bucketOfficeTasks, type OfficeTask } from "@/lib/office/tasks";

type BoardTab = "needsYou" | "inFlight" | "done";

export function WorkBoardPanel({
  tasks,
  loading,
  busyTaskId,
  onApprove,
  onCancel,
}: {
  tasks: OfficeTask[];
  loading: boolean;
  busyTaskId: string | null;
  onApprove: (taskId: string) => void;
  onCancel: (taskId: string) => void;
}) {
  const [tab, setTab] = useState<BoardTab>("needsYou");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const buckets = bucketOfficeTasks(tasks);
  const items = buckets[tab];

  const tabs: Array<{ id: BoardTab; label: string; count: number }> = [
    { id: "needsYou", label: "Needs you", count: buckets.needsYou.length },
    { id: "inFlight", label: "In flight", count: buckets.inFlight.length },
    { id: "done", label: "Done", count: buckets.done.length },
  ];

  return (
    <div className="office-panel flex flex-col rounded-lg border border-line-200 bg-paper-0 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-500">
          Work Board
        </span>
        <div className="flex items-center gap-1 rounded-full border border-line-200 bg-paper-50 p-0.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                tab === t.id
                  ? "bg-ink-950 text-paper-0"
                  : "text-ink-600 hover:text-ink-950"
              }`}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-8 text-xs text-ink-500">
          <Loader2 size={14} className="animate-spin" /> Loading ministry work…
        </div>
      ) : items.length === 0 ? (
        <div className="rounded border border-dashed border-line-200 bg-paper-50 px-4 py-6 text-center text-xs text-ink-500">
          {tab === "needsYou"
            ? "Nothing waiting for your sign-off. Ask your Chief of Staff to draft a Cabinet note or press line."
            : tab === "inFlight"
              ? "No Chambers running right now."
              : "Completed briefings and approved actions will appear here."}
        </div>
      ) : (
        <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
          {items.map((task) => {
            const isExpanded = expandedId === task.id;
            const draftText =
              typeof task.resultPayload["draft_markdown"] === "string"
                ? task.resultPayload["draft_markdown"]
                : null;
            const busy = busyTaskId === task.id;
            return (
              <div
                key={task.id}
                className="rounded border border-line-200 bg-paper-50 p-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-paper-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-gold-500">
                        Ch {task.chamber}
                      </span>
                      <span className="font-medium text-ink-950">{task.title}</span>
                    </div>
                    {task.resultSummary && (
                      <p className="mt-1 text-ink-600">{task.resultSummary}</p>
                    )}
                  </div>
                  <span className="shrink-0 font-mono text-[10px] uppercase text-ink-400">
                    {task.status.replace("_", " ")}
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-ink-400">
                    <Clock size={11} /> {new Date(task.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {draftText && (
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : task.id)}
                        className="btn-ghost gap-1 px-2 py-1 text-[10px]"
                      >
                        {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        {isExpanded ? "Hide" : "View draft"}
                      </button>
                    )}
                    {task.status === "awaiting_approval" && (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onApprove(task.id)}
                          className="btn-primary gap-1 px-2.5 py-1 text-[10px]"
                        >
                          <Check size={12} /> Approve
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onCancel(task.id)}
                          className="btn-secondary gap-1 px-2 py-1 text-[10px]"
                        >
                          <X size={12} /> Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {isExpanded && draftText && (
                  <div className="mt-2.5 whitespace-pre-wrap rounded border border-line-200 bg-paper-0 p-2.5 text-xs text-ink-800">
                    {draftText}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}