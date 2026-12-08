// Pure rules for running an approved directive plan: which tasks may start,
// which are blocked, when a failure is retried, when the run is finished, and
// which figures in a draft have no source. No I/O.

export type RunTaskStatus = "queued" | "running" | "needs_input" | "complete" | "failed" | "blocked" | "cancelled";

export interface RunTask {
  task_key: string;
  stage: string;
  depends_on: string[];
  status: RunTaskStatus | string;
}

/** One first run plus two automatic retries. */
export const MAX_TASK_ATTEMPTS = 3;
/** One attempt that runs longer than this is stopped and counted as a failed attempt. */
export const TASK_TIME_LIMIT_MS = 170_000;
/** An attempt still marked running after this long is treated as lost and re-queued. */
export const STALE_RUNNING_MS = 3 * 60_000;
/** No task may take longer than this in total, retries included. */
export const TASK_TOTAL_LIMIT_MS = 5 * 60_000;
/** Approved work is stopped after this long: every remaining task is terminated. */
export const RUN_LIMIT_MS = 30 * 60_000;
/** No directive stays open longer than this, whatever state it is in. */
export const DIRECTIVE_OPEN_LIMIT_MS = 35 * 60_000;
/** One planner call may take this long; planning makes at most two, so it stays inside five minutes. */
export const PLANNER_CALL_LIMIT_MS = 120_000;
/** How long the Chief of Staff waits for an answer before continuing without it. The waiting time is not counted against the task. */
export const QUESTION_WAIT_MS = 3 * 60_000;
/** At most this many questions are put to the user in one directive, and one per task. */
export const MAX_QUESTIONS_PER_DIRECTIVE = 3;
export const TASK_LIMIT_REASON = "Stopped: this task passed the five-minute limit.";

/** Time a task has left of its five minutes, counted from its first start. */
export function taskTimeLeftMs(firstStartedAt: string | null, now: number): number {
  const first = firstStartedAt ? Date.parse(firstStartedAt) : now;
  return Math.max(0, TASK_TOTAL_LIMIT_MS - (now - (Number.isFinite(first) ? first : now)));
}

/** How long the next attempt may run: the attempt limit, or what is left of the five minutes if that is less. */
export function attemptLimitMs(firstStartedAt: string | null, now: number): number {
  return Math.min(TASK_TIME_LIMIT_MS, taskTimeLeftMs(firstStartedAt, now));
}

/**
 * When an open directive closes on its own. Approved work stops 30 minutes
 * after it started, and nothing is open 35 minutes after the directive was opened.
 */
export function directiveDeadline(d: { status: string; opened_at: string; run_started_at: string | null }): number | null {
  const open = ["planning", "needs_clarification", "awaiting_confirmation", "running", "plan_failed"];
  if (!open.includes(d.status)) return null;
  const hard = Date.parse(d.opened_at) + DIRECTIVE_OPEN_LIMIT_MS;
  if (d.status !== "running") return hard;
  return Math.min(hard, Date.parse(d.run_started_at ?? d.opened_at) + RUN_LIMIT_MS);
}

const TERMINAL = new Set(["complete", "failed", "blocked", "cancelled"]);
const BROKEN = new Set(["failed", "blocked", "cancelled"]);

export interface RunPlanState {
  /** Queued tasks whose needs are met — these may start now, in parallel. */
  ready: string[];
  /** Queued tasks that can never start because something they need did not finish. */
  blocked: string[];
  finished: boolean;
  outcome: "complete" | "complete_with_failures" | null;
}

/**
 * Decide what happens next. A failure blocks only the tasks that depend on it.
 * Filing is the exception: it waits for every other task to end, then files
 * whatever was produced, and is blocked only when nothing was.
 */
export function planRunState(tasks: readonly RunTask[]): RunPlanState {
  const byKey = new Map(tasks.map((t) => [t.task_key, t]));
  const status = new Map<string, string>(tasks.map((t) => [t.task_key, t.status]));
  const blocked: string[] = [];

  // Blocking cascades, so repeat until nothing changes.
  let changed = true;
  while (changed) {
    changed = false;
    for (const t of tasks) {
      if (status.get(t.task_key) !== "queued") continue;
      const deps = t.depends_on.filter((d) => byKey.has(d));
      const isBlocked =
        t.stage === "filing"
          ? deps.length > 0 && deps.every((d) => BROKEN.has(status.get(d) ?? ""))
          : deps.some((d) => BROKEN.has(status.get(d) ?? ""));
      if (isBlocked) {
        status.set(t.task_key, "blocked");
        blocked.push(t.task_key);
        changed = true;
      }
    }
  }

  const ready = tasks
    .filter((t) => {
      if (status.get(t.task_key) !== "queued") return false;
      const deps = t.depends_on.filter((d) => byKey.has(d));
      return t.stage === "filing"
        ? deps.every((d) => TERMINAL.has(status.get(d) ?? ""))
        : deps.every((d) => status.get(d) === "complete");
    })
    .map((t) => t.task_key);

  const finished = tasks.length > 0 && tasks.every((t) => TERMINAL.has(status.get(t.task_key) ?? ""));
  const outcome = !finished
    ? null
    : tasks.every((t) => status.get(t.task_key) === "complete")
      ? "complete"
      : "complete_with_failures";
  return { ready, blocked, finished, outcome };
}

/** After a failed attempt: try again, or stop and record the failure. */
export function afterFailure(attempts: number, retryable: boolean, timeLeftMs: number = TASK_TOTAL_LIMIT_MS): "queued" | "failed" {
  // A retry with almost none of the five minutes left could not finish, so the task stops here.
  return retryable && attempts < MAX_TASK_ATTEMPTS && timeLeftMs > 10_000 ? "queued" : "failed";
}

const FIGURE =
  /(?:[$€£]\s?\d[\d,.]*|\b\d[\d,.]*\s?(?:%|percent|per cent|million|billion|trillion|bn|mn|k\b|pp\b|basis points)|\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b|\b\d+\.\d+\b)/i;

/**
 * Sentences that state a figure without a [n] source marker. Years, list
 * numbers and headings are not figures.
 */
export function findUncitedFigures(markdown: string): string[] {
  const out: string[] = [];
  for (const rawLine of markdown.split("\n")) {
    const line = rawLine.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "").trim();
    if (!line || line.startsWith("#")) continue;
    for (const sentence of line.split(/(?<=[.!?])\s+(?=[A-Z"“(])/)) {
      const withoutMarkers = sentence.replace(/\[[A-Za-z]?\d+(?:\s*,\s*[A-Za-z]?\d+)*\]/g, "");
      const hasMarker = withoutMarkers.length !== sentence.length;
      if (hasMarker) continue;
      if (FIGURE.test(withoutMarkers)) out.push(sentence.trim().slice(0, 240));
    }
  }
  return out;
}

export type MinistryTemplate = "cabinet_note" | "quarterly_report" | "investor_one_pager" | "press_statement" | "sector_briefing";

/** Pick the existing ministry document template that fits a drafting task. */
export function pickMinistryTemplate(text: string): MinistryTemplate {
  const s = text.toLowerCase();
  if (/press|media|statement|release/.test(s)) return "press_statement";
  if (/cabinet/.test(s)) return "cabinet_note";
  if (/investor|investment/.test(s)) return "investor_one_pager";
  if (/quarter|performance report/.test(s)) return "quarterly_report";
  return "sector_briefing";
}

export type ExpandKind = "policy_memo" | "exec_brief" | "press_release" | "talking_points" | "op_ed";

/** Map a requested document format to the document writer's formats. */
export function pickExpandKind(text: string): ExpandKind {
  const s = text.toLowerCase().replace(/[_-]/g, " ");
  if (/press|release/.test(s)) return "press_release";
  if (/talking|speaking|q&a/.test(s)) return "talking_points";
  if (/op ?ed|opinion|column/.test(s)) return "op_ed";
  if (/exec|brief|summary|one.?page/.test(s)) return "exec_brief";
  return "policy_memo";
}

/**
 * Tasks to put back in the queue when a finished run is retried: everything
 * that failed, was blocked or was stopped at a time limit, plus filing if it already ran, so the newly
 * produced drafts are filed too. Completed work is never run again.
 */
export function tasksToRetry(tasks: readonly RunTask[]): string[] {
  const unfinished = (t: RunTask) => t.status === "failed" || t.status === "blocked" || t.status === "cancelled";
  if (!tasks.some(unfinished)) return [];
  return tasks
    .filter((t) => unfinished(t) || (t.stage === "filing" && t.status === "complete"))
    .map((t) => t.task_key);
}
