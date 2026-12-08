import { describe, expect, it } from "vitest";

import { conversationWindow, settleOutcome, spokenForm, unsupportedFigures } from "./converse-rules";

describe("unsupportedFigures", () => {
  const evidence = "Tourism arrivals: 1,154,236.00 visitors (2025). GDP growth 4.26 percent. Three tasks complete.";
  it("accepts figures that were looked up, including rounded forms", () => {
    expect(unsupportedFigures("Arrivals were 1,154,236 and growth was 4.3%.", evidence)).toEqual([]);
  });
  it("flags a figure that appears nowhere in what she looked up", () => {
    expect(unsupportedFigures("Occupancy stands at 71.5% this year.", evidence)).toEqual(["71.5%"]);
  });
  it("does not treat years, task numbers or small counts as figures", () => {
    expect(unsupportedFigures("In 2026, task 3 of 4 finished and 2 drafts were filed.", "")).toEqual([]);
  });
});

describe("settleOutcome", () => {
  const base = { reply: "x", spoken: "x" };
  const none = { planAwaitingApproval: false, questionBeforePlanning: false };
  it("a change to a plan becomes new work when no plan is awaiting approval", () => {
    expect(settleOutcome({ ...base, outcome: "revise", directive: "Drop the press release" }, none, "drop it").outcome).toBe("plan");
    expect(settleOutcome({ ...base, outcome: "revise", directive: "Drop the press release" }, { ...none, planAwaitingApproval: true }, "drop it").outcome).toBe("revise");
  });
  it("an answer to her question counts only while her question is open", () => {
    expect(settleOutcome({ ...base, outcome: "clarify", directive: "The tourism levy" }, none, "the levy").outcome).toBe("plan");
    expect(settleOutcome({ ...base, outcome: "clarify", directive: null }, { ...none, questionBeforePlanning: true }, " the levy ")).toEqual({ outcome: "clarify", directive: "the levy" });
  });
  it("work with no instruction falls back to the user's own words", () => {
    expect(settleOutcome({ ...base, outcome: "plan", directive: null }, none, " Draft a Cabinet note ").directive).toBe("Draft a Cabinet note");
  });
  it("an answer never carries an instruction", () => {
    expect(settleOutcome({ ...base, outcome: "answer", directive: "Do something" }, { planAwaitingApproval: true, questionBeforePlanning: true }, "q")).toEqual({ outcome: "answer", directive: null });
  });
});

describe("conversationWindow", () => {
  it("keeps only recent turns, newest twelve at most", () => {
    const now = Date.parse("2026-12-08T12:00:00Z");
    const old = { created_at: "2026-12-08T08:00:00Z" };
    const recent = Array.from({ length: 15 }, (_, i) => ({ created_at: new Date(now - (15 - i) * 60_000).toISOString(), i }));
    const kept = conversationWindow([old, ...recent], now);
    expect(kept).toHaveLength(12);
    expect(kept).not.toContain(old);
  });
});

describe("spokenForm", () => {
  it("strips markdown and citation markers", () => {
    expect(spokenForm("**Done.** Two drafts were filed [1].\n- One needs attention")).toBe("Done. Two drafts were filed. One needs attention");
  });
  it("caps length at a sentence end", () => {
    const long = `${"word ".repeat(40)}end. ${"more ".repeat(60)}`;
    expect(spokenForm(long).endsWith("end.")).toBe(true);
  });
});
