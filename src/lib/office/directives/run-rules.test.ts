import { describe, expect, it } from "vitest";

import {
  afterFailure,
  attemptLimitMs,
  directiveDeadline,
  findUncitedFigures,
  pickExpandKind,
  pickMinistryTemplate,
  planRunState,
  PLANNER_CALL_LIMIT_MS,
  tasksToRetry,
  TASK_TOTAL_LIMIT_MS,
  taskTimeLeftMs,
  type RunTask,
} from "./run-rules";

const t = (task_key: string, status: string, depends_on: string[] = [], stage = "analysis"): RunTask => ({ task_key, status, depends_on, stage });

describe("running a plan", () => {
  it("starts every task whose needs are met, in parallel", () => {
    const s = planRunState([t("t1", "complete"), t("t2", "queued", ["t1"]), t("t3", "queued", ["t1"]), t("t4", "queued", ["t2"])]);
    expect(s.ready).toEqual(["t2", "t3"]);
    expect(s.finished).toBe(false);
  });

  it("a failure blocks only the tasks that depend on it", () => {
    const s = planRunState([
      t("t1", "failed"),
      t("t2", "queued", ["t1"]),
      t("t3", "queued", ["t2"]),
      t("t4", "queued"),
      t("t5", "queued", ["t1", "t2", "t3", "t4"], "filing"),
    ]);
    expect(s.blocked).toEqual(["t2", "t3"]);
    expect(s.ready).toEqual(["t4"]);
  });

  it("filing waits for everything to end, then files what was produced", () => {
    const waiting = planRunState([t("t1", "failed"), t("t2", "running"), t("t3", "queued", ["t1", "t2"], "filing")]);
    expect(waiting.ready).toEqual([]);
    const go = planRunState([t("t1", "failed"), t("t2", "complete"), t("t3", "queued", ["t1", "t2"], "filing")]);
    expect(go.ready).toEqual(["t3"]);
    const nothing = planRunState([t("t1", "failed"), t("t2", "queued", ["t1"], "filing")]);
    expect(nothing.blocked).toEqual(["t2"]);
    expect(nothing.outcome).toBe("complete_with_failures");
  });

  it("reports the outcome once every task has ended", () => {
    expect(planRunState([t("t1", "complete"), t("t2", "complete", ["t1"], "filing")]).outcome).toBe("complete");
    expect(planRunState([t("t1", "complete"), t("t2", "failed"), t("t3", "complete", [], "filing")]).outcome).toBe("complete_with_failures");
  });

  it("retries a failed task twice, then stops", () => {
    expect(afterFailure(1, true)).toBe("queued");
    expect(afterFailure(2, true)).toBe("queued");
    expect(afterFailure(3, true)).toBe("failed");
    expect(afterFailure(1, false)).toBe("failed");
  });
});

describe("figures need a source", () => {
  it("flags a figure with no source marker and passes a cited one", () => {
    const md = "## Findings\n- Arrivals rose 12% this season.\n- Occupancy reached 74.5 percent [2].\n1. In 2026 the season opened early.";
    expect(findUncitedFigures(md)).toEqual(["Arrivals rose 12% this season."]);
  });

  it("treats currency and large counts as figures", () => {
    expect(findUncitedFigures("Receipts were $4.2 million. Visitors numbered 310,000 [C1].")).toEqual(["Receipts were $4.2 million."]);
  });
});

describe("choosing a document format", () => {
  it("maps drafting tasks to existing templates and formats", () => {
    expect(pickMinistryTemplate("Draft press release for the public")).toBe("press_statement");
    expect(pickMinistryTemplate("Cabinet briefing note")).toBe("cabinet_note");
    expect(pickMinistryTemplate("Sector update for staff")).toBe("sector_briefing");
    expect(pickExpandKind("talking_points")).toBe("talking_points");
    expect(pickExpandKind("policy memo")).toBe("policy_memo");
    expect(pickExpandKind("executive_brief")).toBe("exec_brief");
  });
});

describe("time limits", () => {
  const start = Date.parse("2026-12-07T12:00:00Z");
  const iso = (ms: number) => new Date(ms).toISOString();

  it("no task lasts more than five minutes, retries included", () => {
    expect(TASK_TOTAL_LIMIT_MS).toBe(5 * 60_000);
    // 4 minutes in: the next attempt gets only the minute that is left.
    expect(attemptLimitMs(iso(start), start + 4 * 60_000)).toBe(60_000);
    expect(attemptLimitMs(iso(start), start + 5 * 60_000)).toBe(0);
    // Out of time: a failure is final even with attempts left.
    expect(afterFailure(1, true, taskTimeLeftMs(iso(start), start + 5 * 60_000))).toBe("failed");
    expect(afterFailure(1, true, taskTimeLeftMs(iso(start), start + 60_000))).toBe("queued");
  });

  it("planning, with its one retry, stays inside five minutes", () => {
    expect(2 * PLANNER_CALL_LIMIT_MS).toBeLessThanOrEqual(TASK_TOTAL_LIMIT_MS);
  });

  it("approved work stops 30 minutes after it started", () => {
    expect(directiveDeadline({ status: "running", opened_at: iso(start), run_started_at: iso(start + 60_000) })).toBe(start + 31 * 60_000);
  });

  it("no directive is open more than 35 minutes after it was opened", () => {
    expect(directiveDeadline({ status: "awaiting_confirmation", opened_at: iso(start), run_started_at: null })).toBe(start + 35 * 60_000);
    // Approved late: the 35-minute limit cuts the run short.
    expect(directiveDeadline({ status: "running", opened_at: iso(start), run_started_at: iso(start + 20 * 60_000) })).toBe(start + 35 * 60_000);
    expect(directiveDeadline({ status: "complete", opened_at: iso(start), run_started_at: iso(start) })).toBeNull();
  });

  it("a retry also re-runs tasks that a time limit stopped", () => {
    expect(tasksToRetry([t("t1", "complete"), t("t2", "cancelled"), t("t3", "complete", [], "filing")])).toEqual(["t2", "t3"]);
  });
});
