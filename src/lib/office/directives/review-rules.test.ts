import { describe, expect, it } from "vitest";

import { mechanicalIssues, needsReadThrough, needsReview, qcVerdict, shouldRevise } from "./review-rules";

const LONG = "The sector grew steadily over the period under review, according to the national record. ".repeat(4);
const facts = (over: Partial<Parameters<typeof mechanicalIssues>[0]> = {}) => ({
  stage: "analysis",
  outputType: "analysis",
  markdown: `${LONG} Arrivals rose 12% [1].`,
  citations: 1,
  missingData: [],
  questionUnanswered: false,
  ...over,
});

describe("quality control", () => {
  it("passes a sourced draft with nothing wrong", () => {
    expect(mechanicalIssues(facts())).toEqual([]);
    expect(qcVerdict([], [], false)).toEqual({ status: "checked", notes: [] });
  });
  it("flags a figure with no source", () => {
    const issues = mechanicalIssues(facts({ markdown: `${LONG} Arrivals rose 12% last year.` }));
    expect(issues.some((i) => i.includes("no source"))).toBe(true);
  });
  it("flags a source marker that matches no listed source", () => {
    expect(mechanicalIssues(facts({ markdown: `${LONG} Arrivals rose 12% [4].` })).some((i) => i.includes("[4]"))).toBe(true);
  });
  it("flags placeholders, gaps and an unanswered question", () => {
    const issues = mechanicalIssues(facts({ markdown: `${LONG} Contact [insert name].`, missingData: ["No 2025 figure on record."], questionUnanswered: true }));
    expect(issues.some((i) => i.includes("placeholders"))).toBe(true);
    expect(issues).toContain("Data gap: No 2025 figure on record.");
    expect(issues.some((i) => i.includes("unanswered"))).toBe(true);
  });
  it("marks anything with a remaining point as needing attention", () => {
    expect(qcVerdict(["A figure has no source."], [], false).status).toBe("needs_attention");
    expect(qcVerdict([], ["Wrong audience."], true).status).toBe("needs_attention");
    expect(qcVerdict([], [], true)).toEqual({ status: "checked", notes: ["Corrected once after review, then passed."] });
  });
  it("sends a failed draft back once, and only with time to redo it", () => {
    expect(shouldRevise("revise", false, 120_000)).toBe(true);
    expect(shouldRevise("revise", true, 120_000)).toBe(false);
    expect(shouldRevise("revise", false, 60_000)).toBe(false);
    expect(shouldRevise("pass", false, 120_000)).toBe(false);
  });
  it("reviews work but not filing receipts; reads through written drafts only", () => {
    expect(needsReview("filing", "filing_receipt")).toBe(false);
    expect(needsReview("retrieval", "evidence_pack")).toBe(true);
    expect(needsReadThrough("retrieval", "evidence_pack")).toBe(false);
    expect(needsReadThrough("communication", "press_release")).toBe(true);
  });
});
