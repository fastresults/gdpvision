import { describe, expect, it } from "vitest";

import { applyPlanEdit, parseConfirmationCommand, type EditableTask } from "./plan-edit";

const task = (task_key: string, stage: string, depends_on: string[] = []): EditableTask => ({
  task_key,
  title: `Task ${task_key}`,
  description: "Do the work.",
  stage,
  depends_on,
});

const plan = [
  task("t1", "retrieval"),
  task("t2", "analysis", ["t1"]),
  task("t3", "communication", ["t2"]),
  task("t4", "communication"),
  task("t5", "filing", ["t1", "t2", "t3", "t4"]),
];
const keys = (r: ReturnType<typeof applyPlanEdit<EditableTask>>) => (r.ok ? r.tasks.map((t) => t.task_key) : r.error);

describe("editing a drafted plan", () => {
  it("removes a task nothing else needs and stops filing from waiting on it", () => {
    const r = applyPlanEdit(plan, { op: "remove", taskKey: "t4" });
    expect(keys(r)).toEqual(["t1", "t2", "t3", "t5"]);
    expect(r.ok && r.tasks.at(-1)?.depends_on).toEqual(["t1", "t2", "t3"]);
  });

  it("refuses to remove a task another task relies on, and names it", () => {
    const r = applyPlanEdit(plan, { op: "remove", taskKey: "t2" });
    expect(r).toEqual({ ok: false, error: "Task 3 relies on this task. Remove it first." });
  });

  it("never removes filing or the last working task", () => {
    expect(applyPlanEdit(plan, { op: "remove", taskKey: "t5" }).ok).toBe(false);
    const single = [task("t1", "analysis"), task("t2", "filing", ["t1"])];
    expect(applyPlanEdit(single, { op: "remove", taskKey: "t1" }).ok).toBe(false);
  });

  it("reorders independent tasks but never ahead of work they need", () => {
    expect(keys(applyPlanEdit(plan, { op: "move", taskKey: "t4", toPosition: 1 }))).toEqual(["t4", "t1", "t2", "t3", "t5"]);
    expect(applyPlanEdit(plan, { op: "move", taskKey: "t3", toPosition: 1 }).ok).toBe(false);
    expect(applyPlanEdit(plan, { op: "move", taskKey: "t5", toPosition: 2 }).ok).toBe(false);
    expect(applyPlanEdit(plan, { op: "move", taskKey: "t1", toPosition: 9 }).ok).toBe(false);
  });

  it("rewords a task within length limits", () => {
    const r = applyPlanEdit(plan, { op: "reword", taskKey: "t1", title: " Pull hotel data ", description: "Occupancy by month." });
    expect(r.ok && r.tasks[0]?.title).toBe("Pull hotel data");
    expect(applyPlanEdit(plan, { op: "reword", taskKey: "t1", title: "x", description: "ok then" }).ok).toBe(false);
  });
});

describe("confirmation commands", () => {
  it("proceeds only on an exact approval", () => {
    expect(parseConfirmationCommand("Yes, proceed.", 5)).toEqual({ kind: "proceed" });
    expect(parseConfirmationCommand("Go ahead", 5)).toEqual({ kind: "proceed" });
    expect(parseConfirmationCommand("Yes, but drop the press release", 5)).toEqual({
      kind: "revise",
      note: "Yes, but drop the press release",
    });
  });

  it("takes a plain yes however it is dressed, and nothing more", () => {
    for (const yes of ["Yes please, go ahead with that. Thank you.", "Okay, sounds good, go ahead.", "Yeah, do it now", "Sure. Proceed as planned.", "Alright then"]) {
      expect(parseConfirmationCommand(yes, 5)).toEqual({ kind: "proceed" });
    }
    for (const notYes of ["Yes, go ahead but skip the press release", "Do not proceed", "No, go ahead later", "Yes, and add talking points", "Go ahead with task 2 only", "Is it okay to proceed?"]) {
      expect(parseConfirmationCommand(notYes, 5).kind).not.toBe("proceed");
    }
  });

  it("reads cancel, remove and move commands, spoken or typed", () => {
    expect(parseConfirmationCommand("Cancel", 5)).toEqual({ kind: "cancel" });
    expect(parseConfirmationCommand("Remove task three.", 5)).toEqual({ kind: "remove", position: 3 });
    expect(parseConfirmationCommand("delete task 4", 5)).toEqual({ kind: "remove", position: 4 });
    expect(parseConfirmationCommand("Move task 4 up", 5)).toEqual({ kind: "move", position: 4, toPosition: 3 });
    expect(parseConfirmationCommand("move task two to position four", 5)).toEqual({ kind: "move", position: 2, toPosition: 4 });
    expect(parseConfirmationCommand("move task 4 before task 2", 5)).toEqual({ kind: "move", position: 4, toPosition: 2 });
  });

  it("treats a task number outside the plan as a revision, not an action", () => {
    expect(parseConfirmationCommand("remove task 9", 5).kind).toBe("revise");
  });
});
