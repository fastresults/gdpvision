// @domain office
// @tables office_tasks,office_task_events,ministries,memory_objects
// @ui src/components/office/ChiefOfStaffPanel.tsx

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const runChiefOfStaffTurn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      countryCode: string;
      ministryId: string;
      ministryName: string;
      ministerName?: string | null;
      prompt: string;
      history?: Array<{ role: "user" | "assistant"; text: string }>;
    }) =>
      z
        .object({
          countryCode: z.string().min(2).max(8),
          ministryId: z.string().uuid(),
          ministryName: z.string().min(1).max(200),
          ministerName: z.string().max(160).nullable().optional(),
          prompt: z.string().min(1).max(2000),
          history: z
            .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(2000) }))
            .max(12)
            .optional(),
        })
        .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { runChiefOfStaffAgent } = await import("@/lib/office/agent.server");
    const messages = [
      ...(data.history ?? []).map((m) => ({ role: m.role, content: m.text })),
      { role: "user" as const, content: data.prompt },
    ];
    return runChiefOfStaffAgent({
      supabase: context.supabase,
      userId: context.userId,
      countryCode: data.countryCode,
      ministryId: data.ministryId,
      ministryName: data.ministryName,
      ministerName: data.ministerName ?? null,
      messages,
      requestText: data.prompt,
    });
  });