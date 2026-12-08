// @domain office
// @tables office_chief_turns,office_directives,office_directive_plans,office_directive_tasks,office_directive_outputs,ministries,country_kpis,memory_objects
// @ui src/components/office/DirectiveWorkspace.tsx

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Say something to the Chief of Staff. She answers a question or a check
 * herself, asks when she cannot tell what is wanted, or sets real work out as
 * a plan that still needs the user's go-ahead.
 */
export const converseWithChief = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      countryCode: string;
      ministryId: string;
      message: string;
      inputMode?: "keyboard" | "voice";
      audioPath?: string;
      priorities?: string[];
      activeDirectiveId?: string;
      speak?: boolean;
    }) =>
      z
        .object({
          countryCode: z.string().min(2).max(8),
          ministryId: z.string().uuid(),
          message: z.string().trim().min(1).max(8000),
          inputMode: z.enum(["keyboard", "voice"]).optional(),
          audioPath: z.string().max(400).optional(),
          priorities: z.array(z.string().max(200)).max(8).optional(),
          activeDirectiveId: z.string().uuid().optional(),
          speak: z.boolean().optional(),
        })
        .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { converseWithChiefCore } = await import("./converse.server");
    return converseWithChiefCore({
      supabase: context.supabase,
      userId: context.userId,
      countryCode: data.countryCode,
      ministryId: data.ministryId,
      message: data.message,
      inputMode: data.inputMode ?? "keyboard",
      ...(data.audioPath ? { audioPath: data.audioPath } : {}),
      priorities: data.priorities ?? [],
      ...(data.activeDirectiveId ? { activeDirectiveId: data.activeDirectiveId } : {}),
      speak: data.speak ?? true,
    });
  });

/** The signed-in user's recent conversation with her for one ministry, so a reload restores it. */
export const getChiefConversation = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { ministryId: string }) => z.object({ ministryId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { loadChiefConversation } = await import("./converse.server");
    return { turns: await loadChiefConversation(context.supabase, context.userId, data.ministryId) };
  });
