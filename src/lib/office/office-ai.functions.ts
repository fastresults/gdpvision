// @domain office
// @tables ministries,ministry_profiles,country_kpis,comms_artifacts,memory_objects
// @ui src/components/office/MinisterWorkbench.tsx

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const askMinisterBrain = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { country_code: string; ministry_slug: string; question: string }) =>
    z
      .object({
        country_code: z.string().min(2).max(8),
        ministry_slug: z.string().min(1).max(120),
        question: z.string().min(2).max(1500),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { runAskMinisterBrain } = await import("./office-ai-core.server");
    return runAskMinisterBrain(data, context);
  });

export const generateMinisterArtifact = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      country_code: string;
      ministry_slug: string;
      template: string;
      focus: string;
      save_to_comms?: boolean;
    }) =>
      z
        .object({
          country_code: z.string().min(2).max(8),
          ministry_slug: z.string().min(1).max(120),
          template: z.enum([
            "cabinet_note",
            "quarterly_report",
            "investor_one_pager",
            "press_statement",
            "sector_briefing",
          ]),
          focus: z.string().min(2).max(1500),
          save_to_comms: z.boolean().optional(),
        })
        .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { runGenerateMinisterArtifact } = await import("./office-ai-core.server");
    return runGenerateMinisterArtifact(data, context);
  });