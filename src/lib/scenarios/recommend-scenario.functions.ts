// @domain scenarios
// @tables countries,country_kpis,country_sectors,intake_items,ministries
// @ui src/components/scenarios/AiRecommendDrawer.tsx; src/routes/_authenticated/admin/countries.$code.scenarios.new.tsx

// AI Scenario Recommender — reads the country's second-brain context and
// returns a fully-configured scenario (title, horizon, playbooks, exact lever
// values, thesis, risks, citations) grounded in the current lever defs.

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const LeverDefInput = z.object({
  slug: z.string(),
  sector_code: z.string(),
  response_fn_ref: z.string(),
  bounds: z.object({
    min: z.number(),
    max: z.number(),
    default: z.number().optional(),
  }),
});

const RecommendInput = z.object({
  countryCode: z.string().min(3).max(4),
  ministrySlug: z.string().min(1).max(64).nullable().optional(),
  challenge: z.string().min(3).max(1200),
  horizonYearsHint: z.number().int().min(1).max(10).optional(),
  leverDefs: z.array(LeverDefInput).min(1).max(300),
});

export interface RecommendedScenario {
  title: string;
  thesis: string;
  horizonYears: number;
  playbook: {
    id: string;
    label: string;
    blurb: string;
    thesis: string;
    lever_moves: Array<{ slug: string; direction: "up" | "down"; magnitude: number }>;
  };
  levers: Record<string, number>;
  moves: Array<{
    slug: string;
    label: string;
    from: number;
    to: number;
    rationale: string;
  }>;
  risks: string[];
  assumptions: string[];
  citations: Array<{ label: string; kind: string; ref?: string }>;
}

export const recommendScenario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => RecommendInput.parse(data))
  .handler(async ({ data, context }): Promise<{ scenario: RecommendedScenario | null; note?: string }> => {
    const { recommendScenarioCore } = await import("./recommend-scenario-core.server");
    return recommendScenarioCore(data, context);
  });
