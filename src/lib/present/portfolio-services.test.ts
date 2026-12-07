import { describe, expect, it } from "vitest";
import { CHAMBERS } from "@/lib/chambers";
import {
  MINISTRY_OS_TOOLKIT,
  PORTFOLIO_TEMPLATES,
  UNCONFIRMED_MINISTER_LABEL,
  buildMinistryOsNode,
  buildPortfolioWiringNode,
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

  it("maps all ten Antigua ministries with mandates to ten unique Ministry OS templates", () => {
    const antigueMinistries: { slug: string; mandate: string; expected: string; os: string }[] = [
      {
        slug: "agriculture-land-fisheries-blue-economy",
        mandate: "Responsible for agriculture, land, fisheries and the blue economy.",
        expected: "agriculture",
        os: "Agriculture OS",
      },
      {
        slug: "education-creative-industries-sport",
        mandate: "Responsible for education, creative industries and sport.",
        expected: "education",
        os: "Education OS",
      },
      {
        slug: "finance-corporate-governance-ppp",
        mandate: "Responsible for public finance, corporate governance and investment planning.",
        expected: "finance",
        os: "Finance OS",
      },
      {
        slug: "foreign-affairs-trade-barbuda-affairs",
        mandate: "Manages foreign relations, international trade and investment promotion.",
        expected: "foreign_trade",
        os: "Foreign OS",
      },
      {
        slug: "health-wellness-environment-civil-service-affairs",
        mandate: "Responsible for public health policy and service delivery.",
        expected: "health",
        os: "Health OS",
      },
      {
        slug: "housing-and-works",
        mandate: "Planning, development, land allocation and maintenance of public housing.",
        expected: "works",
        os: "Works OS",
      },
      {
        slug: "information-communication-technologies-utilities-energy",
        mandate: "Cabinet-level agency for national ICT policy, planning, utilities and energy.",
        expected: "ict_energy",
        os: "Digital OS",
      },
      {
        slug: "legal-affairs-public-safety-immigration-labour",
        mandate: "Provides legal counsel, public safety, immigration and labour oversight.",
        expected: "legal_labour",
        os: "Justice OS",
      },
      {
        slug: "social-and-urban-transformation",
        mandate: "Leads social welfare, youth community development and urban renewal policy.",
        expected: "social",
        os: "Social OS",
      },
      {
        slug: "tourism-civil-aviation-transportation-investment",
        mandate: "Executes national policy on tourism, land transport, aviation and investment.",
        expected: "tourism",
        os: "Tourism OS",
      },
    ];

    const matchedIds = antigueMinistries.map((m) => {
      const tpl = matchPortfolioType(m.slug, m.mandate);
      expect(tpl.typeId).toBe(m.expected);
      expect(tpl.systemName).toBe(m.os);
      return tpl.typeId;
    });
    expect(new Set(matchedIds).size).toBe(10);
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

  it("gives every Ministry OS template a unique icon and 2-3 valid Chamber connections", () => {
    const validChambers = new Set(CHAMBERS.map((c) => c.index));
    const templates = Object.values(PORTFOLIO_TEMPLATES);
    const icons = templates.map((t) => t.icon);
    expect(new Set(icons).size).toBe(templates.length);

    for (const tpl of templates) {
      expect(tpl.chambers.length).toBeGreaterThanOrEqual(2);
      expect(tpl.chambers.length).toBeLessThanOrEqual(3);
      for (const ch of tpl.chambers) {
        expect(validChambers.has(ch)).toBe(true);
      }
    }

    const wiring = buildPortfolioWiringNode({
      id: "finance-corporate-governance-ppp",
      title: "Finance Corporate Governance PPP",
      subtitle: "Gaston Browne",
      template: PORTFOLIO_TEMPLATES.finance,
      countryCode: "ATG",
    });
    expect(wiring.parts[0]?.label).toContain("Connected Chambers");
    expect(wiring.parts[0]?.detail).toContain("01 National Data Ledger");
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