import { describe, expect, it } from "vitest";

import { describeDirectiveEvent } from "./audit";
import { addressFor, completionLine, questionLine } from "./persona";
import { planRunState, QUESTION_WAIT_MS } from "./run-rules";

describe("Chief of Staff", () => {
  it("addresses the user by role", () => {
    expect(addressFor("Prime Minister")).toBe("Prime Minister");
    expect(addressFor("ministry_user")).toBe("Minister");
    expect(addressFor("admin")).toBe("");
  });
  it("closes a run with only what the counts show", () => {
    const line = completionLine({ role: "ministry_user", done: 4, total: 4, checked: 2, attention: 1 });
    expect(line).toBe(
      "Minister, the work is complete. All four tasks finished. Two drafts are checked and filed. One draft needs your attention; my reasons are noted on each. Nothing has been published.",
    );
    expect(completionLine({ role: "admin", done: 2, total: 4, checked: 0, attention: 0 })).toBe(
      "The work has ended. Two of four tasks finished; the rest did not. You may retry what did not finish. Nothing has been published.",
    );
  });
  it("asks one question about one task", () => {
    expect(questionLine(3, "Which year is the baseline?", "ministry_user")).toBe("Minister, one question on task 3. Which year is the baseline?");
  });
  it("waits three minutes for an answer", () => {
    expect(QUESTION_WAIT_MS).toBe(180_000);
  });
  it("keeps independent tasks running while one waits for an answer, and does not finish", () => {
    const state = planRunState([
      { task_key: "t1", stage: "analysis", depends_on: [], status: "needs_input" },
      { task_key: "t2", stage: "analysis", depends_on: [], status: "queued" },
      { task_key: "t3", stage: "synthesis", depends_on: ["t1"], status: "queued" },
      { task_key: "t4", stage: "filing", depends_on: ["t1", "t2", "t3"], status: "queued" },
    ]);
    expect(state.ready).toEqual(["t2"]);
    expect(state.blocked).toEqual([]);
    expect(state.finished).toBe(false);
  });
  it("records questions and reviews in the audit trail", () => {
    expect(describeDirectiveEvent({ event_type: "task_question_asked", detail: { question: "Which year?" } }, 2)).toBe("Task 2 paused — question asked: “Which year?”");
    expect(describeDirectiveEvent({ event_type: "task_question_timed_out", detail: {} }, 2)).toBe("Task 2 — question not answered in three minutes; work continued without it");
    expect(describeDirectiveEvent({ event_type: "task_reviewed", detail: { status: "checked", revised: true } }, 3)).toBe("Task 3 checked by the Chief of Staff after one correction");
    expect(describeDirectiveEvent({ event_type: "task_reviewed", detail: { status: "needs_attention", issues: 2 } }, 3)).toBe("Task 3 reviewed — needs your attention (2 points)");
  });
});
