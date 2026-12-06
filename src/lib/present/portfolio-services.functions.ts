// @domain present
// @tables ministry_profiles,egov_prds
// @ui src/components/present/EcosystemMap.tsx
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  formatMinistryName,
  matchPortfolioType,
  resolveMinisterDisplay,
  type PortfolioTypeId,
} from "@/lib/present/portfolio-services";

export interface PublicPortfolioShapeItem {
  index: number;
  ministryName: string;
  typeId: PortfolioTypeId;
  typeLabel: string;
  shortLabel: string;
  systemName: string;
  isGeneral: boolean;
}

export interface PublicPortfolioShape {
  countryCode: string;
  totalMinistries: number;
  confirmedMinisters: number;
  hasEgovBlueprint: boolean;
  portfolios: PublicPortfolioShapeItem[];
}

export interface AdminPortfolioItem {
  slug: string;
  ministryTitle: string;
  ministerLabel: string;
  ministerConfirmed: boolean;
  typeId: PortfolioTypeId;
  typeLabel: string;
  shortLabel: string;
  isGeneral: boolean;
  deskHref: string;
  egovHref: string | null;
}

export interface AdminPortfolioList {
  countryCode: string;
  egovPrdId: string | null;
  egovPrdTitle: string | null;
  portfolios: AdminPortfolioItem[];
}

function normalizeCountry(raw: unknown): string {
  const code = String(raw ?? "ATG")
    .trim()
    .toUpperCase()
    .slice(0, 4);
  return code || "ATG";
}

/**
 * Public, anonymous portfolio shape for /present: returns counts and ministry
 * portfolio names and service types — never minister names or private record text.
 */
export const getPortfolioShape = createServerFn({ method: "GET" })
  .inputValidator((d: { country?: string }) => ({
    country: normalizeCountry(d?.country),
  }))
  .handler(async ({ data }): Promise<PublicPortfolioShape> => {
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const [{ data: rows, error }, { count: prdCount }] = await Promise.all([
        supabaseAdmin
          .from("ministry_profiles")
          .select("ministry_slug,minister,mandate,minister_profile")
          .eq("country_code", data.country)
          .order("ministry_slug", { ascending: true })
          .limit(50),
        supabaseAdmin
          .from("egov_prds")
          .select("id", { count: "exact", head: true })
          .eq("country_code", data.country),
      ]);
      if (error) throw error;

      let confirmedMinisters = 0;
      const portfolios: PublicPortfolioShapeItem[] = (rows ?? []).map((row, idx) => {
        const profileObj =
          row.minister_profile && typeof row.minister_profile === "object"
            ? (row.minister_profile as { name?: string | null })
            : null;
        const resolved = resolveMinisterDisplay(row.minister, profileObj?.name ?? null);
        if (resolved.confirmed) confirmedMinisters += 1;
        const tpl = matchPortfolioType(row.ministry_slug, row.mandate);
        return {
          index: idx + 1,
          ministryName: formatMinistryName(row.ministry_slug),
          typeId: tpl.typeId,
          typeLabel: tpl.label,
          shortLabel: tpl.shortLabel,
          systemName: tpl.systemName,
          isGeneral: Boolean(tpl.isGeneral),
        };
      });

      return {
        countryCode: data.country,
        totalMinistries: portfolios.length,
        confirmedMinisters,
        hasEgovBlueprint: (prdCount ?? 0) > 0,
        portfolios,
      };
    } catch (e) {
      console.error("getPortfolioShape failed", e);
      return {
        countryCode: data.country,
        totalMinistries: 0,
        confirmedMinisters: 0,
        hasEgovBlueprint: false,
        portfolios: [],
      };
    }
  });

/**
 * Signed-in view of actual ministries & ministers from the Second Brain,
 * paired with each portfolio's desk link and e-government blueprint link.
 */
export const getPortfolioMinisters = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { country?: string }) => ({
    country: normalizeCountry(d?.country),
  }))
  .handler(async ({ data, context }): Promise<AdminPortfolioList> => {
    const [{ data: rows, error }, { data: prds }] = await Promise.all([
      context.supabase
        .from("ministry_profiles")
        .select("ministry_slug,minister,mandate,minister_profile")
        .eq("country_code", data.country)
        .order("ministry_slug", { ascending: true })
        .limit(50),
      context.supabase
        .from("egov_prds")
        .select("id,title")
        .eq("country_code", data.country)
        .order("updated_at", { ascending: false })
        .limit(1),
    ]);
    if (error) throw error;

    const latestPrd = prds?.[0] ?? null;
    const egovHref = latestPrd
      ? `/admin/countries/${data.country}/egov/${latestPrd.id}`
      : null;

    const portfolios: AdminPortfolioItem[] = (rows ?? []).map((row) => {
      const profileObj =
        row.minister_profile && typeof row.minister_profile === "object"
          ? (row.minister_profile as { name?: string | null })
          : null;
      const resolved = resolveMinisterDisplay(row.minister, profileObj?.name ?? null);
      const tpl = matchPortfolioType(row.ministry_slug, row.mandate);
      return {
        slug: row.ministry_slug,
        ministryTitle: formatMinistryName(row.ministry_slug),
        ministerLabel: resolved.label,
        ministerConfirmed: resolved.confirmed,
        typeId: tpl.typeId,
        typeLabel: tpl.label,
        shortLabel: tpl.shortLabel,
        isGeneral: Boolean(tpl.isGeneral),
        deskHref: `/console/${data.country}/office/${row.ministry_slug}`,
        egovHref,
      };
    });

    return {
      countryCode: data.country,
      egovPrdId: latestPrd?.id ?? null,
      egovPrdTitle: latestPrd?.title ?? null,
      portfolios,
    };
  });