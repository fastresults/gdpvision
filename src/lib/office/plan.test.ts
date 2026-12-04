import { describe, expect, it } from "vitest";

import {
  canApprovePlan,
  computeSectionConfidence,
  inferKpiDirection,
  numberCitations,
  pickIllustrationKey,
  proposeKpiTarget,
} from "./plan";

describe("Minister Growth Plan pure rules", () => {
  it("maps KPI labels to engraved illustration themes", () => {
    expect(pickIllustrationKey("Renewable energy in final consumption", "%")).toBe("energy");
    expect(pickIllustrationKey("CO2 emissions per capita", "metric tons")).toBe("emissions");
    expect(pickIllustrationKey("Poverty headcount ratio (national line)", "%")).toBe("poverty");
    expect(pickIllustrationKey("Life expectancy at birth", "years")).toBe("health");
    expect(pickIllustrationKey("Human Development Index", "index (0-1)")).toBe("human_dev");
    expect(pickIllustrationKey("Unemployment rate", "%")).toBe("jobs");
    expect(pickIllustrationKey("Merchandise exports", "USD")).toBe("trade");
    expect(pickIllustrationKey("Unclassified metric")).toBe("cover");
  });

  it("infers direction correctly for lower-is-better vs higher-is-better KPIs", () => {
    expect(inferKpiDirection("Unemployment rate")).toBe("down");
    expect(inferKpiDirection("CO2 emissions per capita")).toBe("down");
    expect(inferKpiDirection("Poverty headcount ratio")).toBe("down");
    expect(inferKpiDirection("Renewable energy in final consumption")).toBe("up");
    expect(inferKpiDirection("Life expectancy at birth")).toBe("up");
  });

  it("proposes realistic 2-decimal targets when none is set and preserves official targets", () => {
    const official = proposeKpiTarget(7.82, 5.5, "down", "%");
    expect(official.target).toBe(5.5);
    expect(official.isProposed).toBe(false);

    const unemp = proposeKpiTarget(7.82, null, "down", "%");
    expect(unemp.isProposed).toBe(true);
    expect(unemp.target).toBe(6.65);

    const renew = proposeKpiTarget(0.9, null, "up", "% of final consumption");
    expect(renew.isProposed).toBe(true);
    expect(renew.target).toBe(5.9);

    const hdi = proposeKpiTarget(0.79, null, "up", "index (0-1)");
    expect(hdi.isProposed).toBe(true);
    expect(hdi.target).toBe(0.83);
  });

  it("computes confidence from evidence breadth and baseline availability", () => {
    expect(computeSectionConfidence({ brain: 2, library: 1, research: 2, hasCurrentValue: true })).toBe("high");
    expect(computeSectionConfidence({ brain: 1, library: 0, research: 0, hasCurrentValue: true })).toBe("medium");
    expect(computeSectionConfidence({ brain: 0, library: 0, research: 0, hasCurrentValue: false })).toBe("low");
  });

  it("deduplicates and numbers citations 1-based", () => {
    const numbered = numberCitations([
      { sourceType: "second_brain", title: "World Bank WDI" },
      { sourceType: "deep_research", title: "OECS Energy Outlook", url: "https://oecs.org/energy" },
      { sourceType: "deep_research", title: "Duplicate URL", url: "https://oecs.org/energy" },
    ]);
    expect(numbered).toHaveLength(2);
    expect(numbered[0]?.index).toBe(1);
    expect(numbered[1]?.index).toBe(2);
  });

  it("enforces two-person release before approval", () => {
    expect(canApprovePlan({ createdBy: "u1", submittedBy: "u1", status: "draft" }, "u2").allowed).toBe(false);
    expect(canApprovePlan({ createdBy: "u1", submittedBy: "u1", status: "in_review" }, "u1").allowed).toBe(false);
    expect(canApprovePlan({ createdBy: "u1", submittedBy: "u1", status: "in_review" }, "u2").allowed).toBe(true);
  });
});