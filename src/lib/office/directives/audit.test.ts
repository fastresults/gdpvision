import { describe, expect, it } from "vitest";

import { describeDirectiveEvent, eventActor } from "./audit";
import { tasksToRetry, type RunTask } from "./run-rules";

const t = (task_key: string, status: string, stage = "analysis"): RunTask => ({ task_key, status, stage, depends_on: [] });

describe("retrying a finished run", () => {
  it("re-queues failed and blocked tasks and filing, never completed work", () => {
    expect(
      tasksToRetry([t("t1", "complete"), t("t2", "failed"), t("t3", "blocked"), t("t4", "complete", "communication"), t("t5", "complete", "filing")]),
    ).toEqual(["t2", "t3", "t5"]);
  });

  it("has nothing to retry when every task completed", () => {
    expect(tasksToRetry([t("t1", "complete"), t("t2", "complete", "filing")])).toEqual([]);
  });
});

describe("audit trail wording", () => {
  it("states what the saved event recorded", () => {
    expect(describeDirectiveEvent({ event_type: "plan_approved", detail: { via: "voice", version: 2 } })).toBe("Plan approved (spoken) — version 2");
    expect(describeDirectiveEvent({ event_type: "task_failed", detail: { reason: "The AI service is busy." } }, 3)).toBe(
      "Task 3 failed — The AI service is busy.",
    );
    expect(describeDirectiveEvent({ event_type: "directive_finished", detail: { completed: 4, total: 5 } })).toBe("Run finished — 4 of 5 tasks completed");
    expect(describeDirectiveEvent({ event_type: "retry_requested", detail: { tasks: 2 } })).toBe("Retry requested for 2 tasks");
  });

  it("names background work as the system and the viewer as You", () => {
    expect(eventActor(null, "u1", {})).toBe("System");
    expect(eventActor("u1", "u1", {})).toBe("You");
    expect(eventActor("u2", "u1", { u2: "Dana Lewis" })).toBe("Dana Lewis");
  });
});
