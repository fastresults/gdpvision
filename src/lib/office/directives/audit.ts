// Pure wording for the directive audit trail: one plain sentence per saved
// event. Reads only what the event row recorded. No I/O.

export interface DirectiveEventView {
  id: string;
  event_type: string;
  detail: unknown;
  actor_id: string | null;
  task_id: string | null;
  created_at: string;
}

function field(detail: unknown, key: string): unknown {
  return detail && typeof detail === "object" && !Array.isArray(detail) ? (detail as Record<string, unknown>)[key] : undefined;
}
const text = (detail: unknown, key: string): string | null => {
  const v = field(detail, key);
  return typeof v === "string" && v.trim() ? v.trim() : null;
};
const num = (detail: unknown, key: string): number | null => {
  const v = field(detail, key);
  return typeof v === "number" && Number.isFinite(v) ? v : null;
};
const mode = (v: string | null) => (v === "voice" ? "spoken" : "typed");

/** One sentence for an audit event. `taskPosition` is the task's number in the plan, when it has one. */
export function describeDirectiveEvent(event: Pick<DirectiveEventView, "event_type" | "detail">, taskPosition?: number): string {
  const d = event.detail;
  const task = typeof taskPosition === "number" ? `Task ${taskPosition}` : "A task";
  const reason = text(d, "reason");
  const because = reason ? ` — ${reason}` : "";
  switch (event.event_type) {
    case "directive_issued":
      return `Directive issued (${mode(text(d, "input_mode"))})`;
    case "clarification_asked":
      return `One question asked before planning${text(d, "question") ? `: “${text(d, "question")}”` : ""}`;
    case "clarification_answered":
      return "Question answered";
    case "plan_ready": {
      const n = num(d, "tasks");
      const v = num(d, "version");
      return `Plan drafted${n !== null ? ` — ${n} task${n === 1 ? "" : "s"}` : ""}${v !== null ? ` (version ${v})` : ""}`;
    }
    case "plan_failed":
      return "The plan could not be drafted. Nothing was run";
    case "plan_edited": {
      const op = text(d, "op");
      const to = num(d, "to");
      if (op === "remove") return "Plan edited — a task was removed";
      if (op === "move") return `Plan edited — a task was moved${to !== null ? ` to position ${to}` : ""}`;
      if (op === "reword") return "Plan edited — a task was reworded";
      return "Plan edited";
    }
    case "plan_revision_requested":
      return `Redraft requested${text(d, "note") ? `: “${text(d, "note")}”` : ""}`;
    case "plan_approved": {
      const v = num(d, "version");
      return `Plan approved (${mode(text(d, "via"))})${v !== null ? ` — version ${v}` : ""}`;
    }
    case "directive_cancelled":
      return "Directive cancelled";
    case "task_started": {
      const a = num(d, "attempt");
      return `${task} started${a !== null && a > 1 ? ` (attempt ${a})` : ""}`;
    }
    case "task_retry":
      return `${task} will be tried again${because}`;
    case "task_failed":
      return `${task} failed${because}`;
    case "task_blocked":
      return `${task} blocked${because}`;
    case "task_completed": {
      const gaps = num(d, "missing_data");
      return `${task} completed${gaps ? ` — ${gaps} data gap${gaps === 1 ? "" : "s"} flagged` : ""}`;
    }
    case "directive_finished": {
      const done = num(d, "completed");
      const total = num(d, "total");
      return `Run finished${done !== null && total !== null ? ` — ${done} of ${total} tasks completed` : ""}`;
    }
    case "task_question_asked":
      return `${task} paused — question asked${text(d, "question") ? `: “${text(d, "question")}”` : ""}`;
    case "task_question_answered":
      return `${task} — question answered${text(d, "answer") ? `: “${text(d, "answer")}”` : ""}; work continued`;
    case "task_question_timed_out":
      return `${task} — question not answered in three minutes; work continued without it`;
    case "task_reviewed": {
      const n = num(d, "issues");
      const revised = field(d, "revised") === true;
      if (text(d, "status") === "checked") return `${task} checked by the Chief of Staff${revised ? " after one correction" : ""}`;
      return `${task} reviewed — needs your attention${n ? ` (${n} point${n === 1 ? "" : "s"})` : ""}${revised ? ", after one correction" : ""}`;
    }
    case "task_timed_out":
      return `${task} stopped at the five-minute limit`;
    case "directive_time_limit": {
      const done = num(d, "completed");
      const total = num(d, "total");
      return `All remaining tasks stopped at the time limit${done !== null && total !== null ? ` — ${done} of ${total} tasks completed` : ""}`;
    }
    case "directive_expired":
      return "Directive closed automatically at the 35-minute limit";
    case "retry_requested": {
      const n = num(d, "tasks");
      return `Retry requested${n !== null ? ` for ${n} task${n === 1 ? "" : "s"}` : ""}`;
    }
    default:
      return event.event_type.replace(/_/g, " ");
  }
}

/** Who did it: the system for background work, otherwise the person. */
export function eventActor(actorId: string | null, viewerId: string | null, names: Record<string, string>): string {
  if (!actorId) return "System";
  if (actorId === viewerId) return "You";
  return names[actorId] ?? "Ministry colleague";
}
