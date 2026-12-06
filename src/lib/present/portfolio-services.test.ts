import { describe, expect, it } from "vitest";
import {
  MINISTRY_OS_TOOLKIT,
  PORTFOLIO_TEMPLATES,
  UNCONFIRMED_MINISTER_LABEL,
  buildMinistryOsNode,
  formatMinistryName,
  matchPortfolioType,
  resolveMinisterDisplay,
} from "@/lib/present/portfolio-services";

describe("portfolio service system catalogue", () => {
  it("matches known ministry slugs and mandates to their service templates", () => {
    expect(matchPortfolioType("finance-corporate-governance-ppp").typeId).toBe("finance");
    expect(matchPortfolioType("health-wellness-environment-civil-service-affairs").typeId).toBe(
      "health",
    );
    expect(matchPortfolioType("education-creative-industries-sport").typeId).toBe("education");
    expect(matchPortfolioType("tourism-civil-aviation-transportation-investment").typeId).toBe(
      "tourism",
    );
    expect(matchPortfolioType("agriculture-land-fisheries-blue-economy").typeId).toBe(
      "agriculture",
    );
    expect(matchPortfolioType("housing-and-works").typeId).toBe("works");
    expect(matchPortfolioType("information-communication-technologies-utilities-energy").typeId).toBe(
      "ict_energy",
    );
    expect(matchPortfolioType("legal-affairs-public-safety-immigration-labour").typeId).toBe(
      "legal_labour",
    );
    expect(matchPortfolioType("foreign-affairs-trade-barbuda-affairs").typeId).toBe(
      "foreign_trade",
    );
    expect(matchPortfolioType("social-and-urban-transformation").typeId).toBe("social");
  });

  it("falls back to the general public-services template when a ministry is unmatched", () => {
    const fallback = matchPortfolioType("special-projects-office", "Cross-cutting coordination.");
    expect(fallback.typeId).toBe("general");
    expect(fallback.isGeneral).toBe(true);
    expect(fallback.label).toBe("Services to the public");
    expect(fallback.systemName).toBe("Public Service OS");
  });

  it("gives every Ministry OS template a unique name ending in OS and builds a 6-workspace schematic", () => {
    const templates = Object.values(PORTFOLIO_TEMPLATES);
    const names = templates.map((t) => t.systemName);
    expect(new Set(names).size).toBe(templates.length);
    for (const name of names) {
      expect(name.endsWith(" OS")).toBe(true);
    }

    expect(MINISTRY_OS_TOOLKIT).toHaveLength(6);
    const node = buildMinistryOsNode(PORTFOLIO_TEMPLATES.finance);
    expect(node.id).toBe("ministry-os-finance");
    expect(node.title).toBe("Finance OS");
    expect(node.parts.length).toBeGreaterThanOrEqual(6);
  });

  it("returns the explicit unconfirmed label when no minister is recorded in the Second Brain", () => {
    expect(resolveMinisterDisplay(null, null)).toEqual({
      confirmed: false,
      label: UNCONFIRMED_MINISTER_LABEL,
    });
    expect(resolveMinisterDisplay("   ", "")).toEqual({
      confirmed: false,
      label: UNCONFIRMED_MINISTER_LABEL,
    });
    expect(resolveMinisterDisplay("Gaston Browne", null)).toEqual({
      confirmed: true,
      label: "Gaston Browne",
    });
    expect(resolveMinisterDisplay("Old Name", "Hon. Daryll Sylvester Matthew")).toEqual({
      confirmed: true,
      label: "Hon. Daryll Sylvester Matthew",
    });
  });

  it("formats ministry slugs into readable titles", () => {
    expect(formatMinistryName("finance-corporate-governance-ppp")).toBe(
      "Finance Corporate Governance PPP",
    );
    expect(formatMinistryName("housing-and-works")).toBe("Housing and Works");
  });
});