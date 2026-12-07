// Server-only core of scenarios.functions.ts: the same logic the signed-in functions run,
// callable with any database client so background runs (Chief of Staff directives) reuse it.
// Engine + scenario workspace server functions (PRD §7.2).
// All authed via requireSupabaseAuth so RLS scopes reads to the caller.

import { z } from "zod";
import type {
  Ministry,
  PortfolioOverview,
  ScenarioSummary,
  ScenarioArtifact,
  EngineRunResult,
  NarrateInput,
} from "./scenarios.functions";

import type { CoreContext } from "@/lib/core-context";
import {
  ENGINE_VERSION,
  runEngine,
  type EngineInput,
  type EngineOutput,
} from "@/lib/engine/v1_macro";

type JsonValue = string | number | boolean | null | JsonValue[] | { [k: string]: JsonValue };
type JsonObject = { [k: string]: JsonValue };

// ─── Ministry portfolio ──────────────────────────────────────────────────────

const CountryInput = z.object({ countryCode: z.string().min(3).max(4) });
const MinistryInput = z.object({
  countryCode: z.string().min(3).max(4),
  slug: z.string().min(1).max(64),
});

// ─── Scenarios ───────────────────────────────────────────────────────────────

const IdInput = z.object({ id: z.string().uuid() });

// Run the engine live for the Scenario Builder (no persistence).
const RunInput = z.object({
  countryCode: z.string().min(3).max(4),
  horizonYears: z.number().int().min(1).max(20),
  levers: z.record(z.string(), z.number()),
});

export async function runScenarioEngineCore(
  data: z.infer<typeof RunInput>,
  context: CoreContext,
): Promise<EngineRunResult> {
  const { supabase } = context;

  const [{ data: comp }, { data: exp }, { data: leverRows }] = await Promise.all([
    supabase
      .from("country_sectors")
      .select("sector_code,share_pct")
      .eq("country_code", data.countryCode),
    supabase
      .from("exposure_index")
      .select("value")
      .eq("country_code", data.countryCode)
      .order("period", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("levers")
      .select("slug,sector_code,response_fn_ref,bounds")
      .eq("country_code", data.countryCode),
  ]);

  const composition: Record<string, number> = {};
  for (const r of comp ?? []) composition[r.sector_code] = Number(r.share_pct);

  const leverDefs: EngineInput["leverDefs"] = (leverRows ?? []).map((l) => ({
    slug: l.slug,
    sector_code: l.sector_code,
    response_fn_ref: l.response_fn_ref,
    bounds: (l.bounds ?? { min: 0, max: 100 }) as EngineInput["leverDefs"][number]["bounds"],
  }));

  const baseline = { composition, exposureIndex: exp ? Number(exp.value) : null };
  const output = runEngine({
    baseline,
    horizonYears: data.horizonYears,
    levers: data.levers,
    leverDefs,
  });
  return { output, baseline, leverDefs };
}

// Save a scenario snapshot (pinned model_version).
const SaveInput = z.object({
  countryCode: z.string().min(3).max(4),
  ministrySlug: z.string().min(1).max(64).nullable().optional(),
  sectorCode: z.string().min(2).max(64).nullable().optional(),
  title: z.string().min(1).max(200),
  horizonYears: z.number().int().min(1).max(20),
  levers: z.record(z.string(), z.number()),
  assumptions: z.record(z.string(), z.any()).default({}),
});

export async function saveScenarioCore(
  data: z.infer<typeof SaveInput>,
  context: CoreContext,
): Promise<{ id: string }> {
  const { supabase, userId } = context;

  let ministryId: string | null = null;
  if (data.ministrySlug) {
    const { data: m } = await supabase
      .from("ministries")
      .select("id")
      .eq("country_code", data.countryCode)
      .eq("slug", data.ministrySlug)
      .maybeSingle();
    ministryId = m?.id ?? null;
  }

  // Recompute results once so the artifact is self-contained.
  const run = await runScenarioEngineCore(
    {
      countryCode: data.countryCode,
      horizonYears: data.horizonYears,
      levers: data.levers,
    },
    context,
  );

  const { data: inserted, error } = await supabase
    .from("scenarios")
    .insert({
      country_code: data.countryCode,
      sector_code: data.sectorCode ?? null,
      ministry_id: ministryId,
      author_id: userId,
      title: data.title,
      horizon_years: data.horizonYears,
      model_version: ENGINE_VERSION,
      status: "draft",
      lever_settings: data.levers as unknown as JsonObject,
      assumptions: data.assumptions as unknown as JsonObject,
      results: run.output as unknown as JsonObject,
      attribution: { attribution: run.output.attribution } as unknown as JsonObject,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return { id: inserted.id };
}

// Promote a scenario (draft → shared → adopted). Only cabinet_secretary/admin
// can insert into scenario_promotions, so this is doubly gated.
const PromoteInput = z.object({
  id: z.string().uuid(),
  toStatus: z.enum(["draft", "shared", "adopted", "archived"]),
  note: z.string().max(2000).optional(),
});

// ─── AI executive narrative ──────────────────────────────────────────────────

const NarrateSchema = z.object({
  scenarioId: z.string().uuid().optional(),
  livePayload: z
    .object({
      countryCode: z.string().min(3).max(4),
      title: z.string().min(1).max(200),
      horizonYears: z.number().int().min(1).max(20),
      levers: z.record(z.string(), z.number()),
      engineOutput: z.record(z.string(), z.any()),
    })
    .optional(),
});
