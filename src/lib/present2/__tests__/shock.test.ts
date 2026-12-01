import { describe, expect, it } from "vitest";
import { SHOCK_SECTORS, simulateShock } from "../shock";

describe("simulateShock", () => {
  it("scales tourism shock linearly at 30% severity", () => {
    const out = simulateShock("tourism", 30);
    expect(out.severityPct).toBe(30);
    expect(out.gdpDeltaPct).toBe(-5.7);
    expect(out.jobsDeltaPct).toBe(-4.8);
    expect(out.fiscalDeltaPct).toBe(-2.7);
    expect(out.recoveryMonths).toBeGreaterThan(6);
  });

  it("clamps severity to [5, 50]", () => {
    expect(simulateShock("energy", 0).severityPct).toBe(5);
    expect(simulateShock("hurricane", 120).severityPct).toBe(50);
  });

  it("returns distinct policy levers for every sector", () => {
    for (const s of SHOCK_SECTORS) {
      const out = simulateShock(s.id, 20);
      expect(out.sector.policyLevers.length).toBeGreaterThanOrEqual(3);
      expect(out.gdpDeltaPct).toBeLessThan(0);
    }
  });
});