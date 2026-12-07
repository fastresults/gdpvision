import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ADMIN_HIDDEN_ROUTE_PATTERNS,
  ADMIN_NAV_GROUPS,
  buildAdminSearchItems,
  CHAMBER_NAV_ITEMS,
  COUNTRY_WORKSPACE_EXTRA,
  COUNTRY_WORKSPACE_PRIMARY,
  findAdminNavMatch,
} from "./nav";

describe("admin navigation catalogue", () => {
  it("keeps every top-level group to at most 6 links", () => {
    for (const group of ADMIN_NAV_GROUPS) {
      expect(group.links.length).toBeLessThanOrEqual(6);
      expect(group.links.length).toBeGreaterThan(0);
    }
  });

  it("includes all 10 Chambers in the country workspace sub-list", () => {
    expect(CHAMBER_NAV_ITEMS).toHaveLength(10);
    expect(CHAMBER_NAV_ITEMS.map((c) => c.chamber)).toEqual([
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
      "07",
      "08",
      "09",
      "10",
    ]);
  });

  it("covers every top-level admin route file in the catalogue or hidden list", () => {
    const adminDir = resolve(process.cwd(), "src/routes/_authenticated/admin");
    const files = readdirSync(adminDir).filter((f) => f.endsWith(".tsx"));
    const cataloguedPaths = new Set<string>([
      ...ADMIN_NAV_GROUPS.flatMap((g) => g.links.map((l) => l.to)),
      ...COUNTRY_WORKSPACE_PRIMARY.map((l) => l.to),
      ...CHAMBER_NAV_ITEMS.map((l) => l.to),
      ...COUNTRY_WORKSPACE_EXTRA.map((l) => l.to),
    ]);

    const missing: string[] = [];
    for (const file of files) {
      if (ADMIN_HIDDEN_ROUTE_PATTERNS.includes(file)) continue;
      if (file.startsWith("countries.$code.")) {
        const rest = file.slice("countries.$code.".length).replace(/\.tsx$/, "");
        const section = rest.split(".")[0]?.replace(/_$/, "");
        const expected = `/admin/countries/$code/${section}`;
        if (!cataloguedPaths.has(expected)) {
          missing.push(`${file} (expected ${expected})`);
        }
        continue;
      }

      const routePath = `/admin/${file.replace(/\.tsx$/, "").replace(/\./g, "/")}`;
      if (!cataloguedPaths.has(routePath)) {
        missing.push(`${file} (expected ${routePath})`);
      }
    }

    expect(missing).toEqual([]);
  });

  it("resolves breadcrumbs and search items for proposals, chambers, and ledger", () => {
    expect(findAdminNavMatch("/admin/proposals")?.groupLabel).toBe("Sell & Present");
    expect(findAdminNavMatch("/admin/users")?.groupLabel).toBe("People & Access");
    expect(findAdminNavMatch("/admin/countries/ATG/ledger")?.countryCode).toBe("ATG");

    const search = buildAdminSearchItems("ATG");
    expect(search.some((i) => i.keywords.includes("proposal 3"))).toBe(true);
    expect(search.some((i) => i.keywords.includes("chamber 7"))).toBe(true);
    expect(search.some((i) => i.keywords.includes("ledger"))).toBe(true);
  });
});