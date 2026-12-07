// Server-only core of ask.functions.ts: the same logic the signed-in functions run,
// callable with any database client so background runs (Chief of Staff directives) reuse it.
// One-shot "What if…" entry point for Chamber 03 v3. Takes a plain-English
// question, runs the existing AI recommender, and persists a draft scenario
// via saveScenario. Returns the new scenario id so the UI can navigate to it.

import { z } from "zod";

import type { CoreContext } from "@/lib/core-context";
import { runScenarioEngineCore, saveScenarioCore } from "@/lib/scenarios-core.server";
import { recommendScenarioCore } from "@/lib/scenarios/recommend-scenario-core.server";

const AskInput = z.object({
  countryCode: z.string().min(3).max(4),
  question: z.string().min(3).max(1200),
  horizonYearsHint: z.number().int().min(1).max(10).optional(),
});

export async function askAndCreateScenarioCore(
  data: z.infer<typeof AskInput>,
  context: CoreContext,
): Promise<{ id: string | null; note?: string }> {
  // 1. Hydrate lever defs via the engine (no persistence).
  const init = await runScenarioEngineCore(
    {
      countryCode: data.countryCode,
      horizonYears: data.horizonYearsHint ?? 5,
      levers: {},
    },
    context,
  );

  if (init.leverDefs.length === 0) {
    return {
      id: null,
      note: "This country has no policy levers configured yet. Complete Stage 12 of onboarding first.",
    };
  }

  // 2. Ask the AI to translate the question into a full scenario.
  const rec = await recommendScenarioCore(
    {
      countryCode: data.countryCode,
      challenge: data.question,
      horizonYearsHint: data.horizonYearsHint,
      leverDefs: init.leverDefs.map((d) => ({
        slug: d.slug,
        sector_code: d.sector_code,
        response_fn_ref: d.response_fn_ref,
        bounds: d.bounds,
      })),
    },
    context,
  );

  if (!rec.scenario) {
    return { id: null, note: rec.note ?? "AI could not shape this question into a scenario." };
  }

  // 3. Persist the draft with the original question in assumptions.
  const saved = await saveScenarioCore(
    {
      countryCode: data.countryCode,
      title: rec.scenario.title,
      horizonYears: rec.scenario.horizonYears,
      levers: rec.scenario.levers,
      assumptions: {
        question_text: data.question,
        thesis: rec.scenario.thesis,
        play: rec.scenario.playbook,
        moves: rec.scenario.moves,
        risks: rec.scenario.risks,
        assumptions_list: rec.scenario.assumptions,
        citations: rec.scenario.citations,
        source: "ask_v3",
      },
    },
    context,
  );

  return { id: saved.id };
}
