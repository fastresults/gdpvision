// @domain scenarios
// @tables scenarios,levers,country_sectors,exposure_index,ministries
// @ui src/routes/_authenticated/admin/countries.$code.scenarios.index.tsx

// One-shot "What if…" entry point for Chamber 03 v3. Takes a plain-English
// question, runs the existing AI recommender, and persists a draft scenario
// via saveScenario. Returns the new scenario id so the UI can navigate to it.

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const AskInput = z.object({
  countryCode: z.string().min(3).max(4),
  question: z.string().min(3).max(1200),
  horizonYearsHint: z.number().int().min(1).max(10).optional(),
});

export const askAndCreateScenario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => AskInput.parse(data))
  .handler(async ({ data, context }): Promise<{ id: string | null; note?: string }> => {
    const { askAndCreateScenarioCore } = await import("./ask-core.server");
    return askAndCreateScenarioCore(data, context);
  });
