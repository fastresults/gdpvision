import { describe, expect, it } from "vitest";

import {
  bucketOfficeTasks,
  canTransitionTaskStatus,
  requiresOnScreenConfirmation,
  type OfficeTask,
} from "./tasks";

function makeTask(overrides: Partial<OfficeTask>): OfficeTask {
  return {
    id: "t-1",
    countryCode: "ATG",
    ministryId: "m-1",
    chamber: "06",
    kind: "cabinet_note",
    title: "Cabinet note on airlift",
    status: "awaiting_approval",
    requestText: "Draft a Cabinet note",
    planSummary: null,
    resultSummary: null,
    resultPayload: {},
    outputRef: null,
    requiresApproval: true,
    approvedBy: null,
    approvedAt: null,
    createdBy: "u-1",
    createdAt: "2026-12-03T10:00:00Z",
    updatedAt: "2026-12-03T10:00:00Z",
    ...overrides,
  };
}

describe("office task rules", () => {
  it("enforces valid status transitions", () => {
    expect(canTransitionTaskStatus("proposed", "running")).toBe(true);
    expect(canTransitionTaskStatus("awaiting_approval", "done")).toBe(true);
    expect(canTransitionTaskStatus("awaiting_approval", "cancelled")).toBe(true);
    expect(canTransitionTaskStatus("done", "running")).toBe(false);
    expect(canTransitionTaskStatus("cancelled", "running")).toBe(false);
  });

  it("requires on-screen confirmation for external/write kinds", () => {
    expect(requiresOnScreenConfirmation("press_statement")).toBe(true);
    expect(requiresOnScreenConfirmation("cabinet_note")).toBe(true);
    expect(requiresOnScreenConfirmation("external_action")).toBe(true);
    expect(requiresOnScreenConfirmation("brain_query")).toBe(false);
    expect(requiresOnScreenConfirmation("sector_brief", true)).toBe(true);
  });

  it("buckets tasks into Needs you, In flight, and Done", () => {
    const buckets = bucketOfficeTasks([
      makeTask({ id: "1", status: "awaiting_approval" }),
      makeTask({ id: "2", status: "running" }),
      makeTask({ id: "3", status: "done" }),
      makeTask({ id: "4", status: "cancelled" }),
    ]);
    expect(buckets.needsYou.map((t) => t.id)).toEqual(["1"]);
    expect(buckets.inFlight.map((t) => t.id)).toEqual(["2"]);
    expect(buckets.done.map((t) => t.id)).toEqual(["3", "4"]);
  });
});