// Pure rules for the confirmation gate: editing a drafted plan (remove, reorder,
// reword) and reading typed or spoken confirmation commands. No I/O.

/** The fields of a saved task that the edit rules need. */
export interface EditableTask {
  task_key: string;
  title: string;
  description: string;
  stage: string;
  depends_on: string[];
}

export type PlanEdit =
  | { op: "remove"; taskKey: string }
  | { op: "move"; taskKey: string; toPosition: number }
  | { op: "reword"; taskKey: string; title: string; description: string };

export type PlanEditResult<T extends EditableTask> = { ok: true; tasks: T[] } | { ok: false; error: string };

const numberOf = <T extends EditableTask>(tasks: readonly T[], key: string) => tasks.findIndex((t) => t.task_key === key) + 1;

/** First dependency that is listed after its dependent, or null when the order is sound. */
function orderViolation<T extends EditableTask>(tasks: readonly T[]): { task: T; needs: T } | null {
  const seen = new Set<string>();
  for (const task of tasks) {
    for (const dep of task.depends_on) {
      if (!seen.has(dep)) {
        const needs = tasks.find((t) => t.task_key === dep);
        if (needs) return { task, needs };
      }
    }
    seen.add(task.task_key);
  }
  return null;
}

/**
 * Apply one edit to an ordered task list. The result is always runnable: filing
 * stays, every remaining task keeps the work it depends on, and no task is
 * placed before something it needs.
 */
export function applyPlanEdit<T extends EditableTask>(tasks: readonly T[], edit: PlanEdit): PlanEditResult<T> {
  const target = tasks.find((t) => t.task_key === edit.taskKey);
  if (!target) return { ok: false, error: "That task is no longer in the plan." };

  if (edit.op === "reword") {
    const title = edit.title.trim();
    const description = edit.description.trim();
    if (title.length < 3 || title.length > 140) return { ok: false, error: "A task title needs 3 to 140 characters." };
    if (description.length < 3 || description.length > 600) return { ok: false, error: "A task description needs 3 to 600 characters." };
    return { ok: true, tasks: tasks.map((t) => (t === target ? { ...t, title, description } : t)) };
  }

  if (edit.op === "remove") {
    if (target.stage === "filing") {
      return { ok: false, error: "Filing stays in every plan, so each output is saved to the library." };
    }
    const dependents = tasks.filter((t) => t.stage !== "filing" && t.depends_on.includes(target.task_key));
    if (dependents.length) {
      const names = dependents.map((t) => `Task ${numberOf(tasks, t.task_key)}`).join(" and ");
      return { ok: false, error: `${names} ${dependents.length === 1 ? "relies" : "rely"} on this task. Remove ${dependents.length === 1 ? "it" : "them"} first.` };
    }
    const rest = tasks
      .filter((t) => t !== target)
      .map((t) => ({ ...t, depends_on: t.depends_on.filter((d) => d !== target.task_key) }));
    if (!rest.some((t) => t.stage !== "filing")) {
      return { ok: false, error: "A plan needs at least one task. Cancel the directive instead." };
    }
    return { ok: true, tasks: rest };
  }

  const to = Math.round(edit.toPosition);
  if (!Number.isFinite(to) || to < 1 || to > tasks.length) {
    return { ok: false, error: `Choose a position from 1 to ${tasks.length}.` };
  }
  const without = tasks.filter((t) => t !== target);
  const moved = [...without.slice(0, to - 1), target, ...without.slice(to - 1)];
  const clash = orderViolation(moved);
  if (clash) {
    return {
      ok: false,
      error: `"${clash.task.title}" needs "${clash.needs.title}" to finish first, so it cannot go ahead of it.`,
    };
  }
  return { ok: true, tasks: moved };
}

export type ConfirmationCommand =
  | { kind: "proceed" }
  | { kind: "cancel" }
  | { kind: "remove"; position: number }
  | { kind: "move"; position: number; toPosition: number }
  | { kind: "revise"; note: string };

const NUMBER_WORDS: Record<string, number> = {
  one: 1, first: 1, two: 2, second: 2, three: 3, third: 3, four: 4, fourth: 4, five: 5, fifth: 5,
  six: 6, sixth: 6, seven: 7, seventh: 7, eight: 8, eighth: 8, nine: 9, ninth: 9, ten: 10, tenth: 10,
  eleven: 11, twelve: 12, thirteen: 13,
};
const NUM = "(\\d{1,2}|[a-z]+)";

function toNumber(word: string | undefined): number | null {
  if (!word) return null;
  if (/^\d+$/.test(word)) return Number(word);
  return NUMBER_WORDS[word] ?? null;
}

const PROCEED = new Set([
  "yes", "yes proceed", "proceed", "please proceed", "yes please", "yes please proceed", "go ahead",
  "yes go ahead", "confirm", "confirmed", "approved", "approve", "do it", "yes do it", "go",
  "yes go ahead please", "go ahead please", "please go ahead", "please do", "yes please do", "yes please go ahead",
  "ok", "okay", "ok go ahead", "okay go ahead", "sure", "sure go ahead", "carry on", "yes carry on", "yes that is fine",
  "yes thank you", "yes you may", "you may proceed", "yes you may proceed",
]);
/**
 * A plain spoken yes, however it is dressed: "Yes please, go ahead with that, thank you."
 * The whole sentence must be nothing but agreement and courtesy; one other word
 * ("but", "except", "not", a task) and it is not an approval.
 */
const AGREE = "(?:yes|yeah|yep|ok|okay|sure|alright|all right|right|fine|good|great|perfect|very well|absolutely|certainly|of course)";
const ACTION = "(?:go ahead|proceed|do it|do that|do so|carry on|continue|start|begin|get started|go|approved?|confirm(?:ed)?|that is fine|that s fine|thats fine|sounds good|looks good|that works)";
const COURTESY = "(?:please|then|now|thanks|thank you|chief|with that|with it|with this|with the plan|with the work|as planned|as set out)";
const PLAIN_YES = new RegExp(`^(?:${AGREE} )*(?:(?:please|you may|you can|let s|lets) )?(?:${AGREE}|${ACTION})(?: (?:${AGREE}|${ACTION}|${COURTESY}))*$`);

const CANCEL = new Set(["cancel", "no", "no cancel", "cancel it", "cancel that", "stop", "abandon", "never mind", "cancel the directive"]);

/**
 * Read what the user typed or said at the confirmation gate. Only an exact
 * approval phrase proceeds — "yes, but drop task 3" is treated as a revision,
 * never as approval.
 */
export function parseConfirmationCommand(text: string, taskCount: number): ConfirmationCommand {
  const note = text.trim();
  const s = note.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  if (PROCEED.has(s) || PLAIN_YES.test(s)) return { kind: "proceed" };
  if (CANCEL.has(s)) return { kind: "cancel" };

  const inRange = (n: number | null): n is number => n !== null && n >= 1 && n <= taskCount;

  const remove = s.match(new RegExp(`^(?:please )?(?:remove|delete|drop|skip) (?:task |number |the )?${NUM}(?: task)?$`));
  if (remove) {
    const n = toNumber(remove[1]);
    if (inRange(n)) return { kind: "remove", position: n };
  }

  const move = s.match(new RegExp(`^(?:please )?move (?:task |number )?${NUM} (up|down|first|last|(?:to (?:position |number )?|before (?:task )?|after (?:task )?)${NUM})$`));
  if (move) {
    const n = toNumber(move[1]);
    if (inRange(n)) {
      const how = move[2] ?? "";
      let to: number | null = null;
      if (how === "up") to = n - 1;
      else if (how === "down") to = n + 1;
      else if (how === "first") to = 1;
      else if (how === "last") to = taskCount;
      else {
        const m = toNumber(move[3]);
        if (inRange(m)) {
          if (how.startsWith("to")) to = m;
          else if (how.startsWith("before")) to = m > n ? m - 1 : m;
          else to = m > n ? m : m + 1;
        }
      }
      if (inRange(to) && to !== n) return { kind: "move", position: n, toPosition: to };
    }
  }

  return { kind: "revise", note };
}
