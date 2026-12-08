// @domain office
// @tables office_directives,office_directive_tasks
// @ui src/components/office/DirectiveWorkspace.tsx

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { questionLine } from "./persona";

/**
 * The Chief of Staff says a line of a directive aloud. The text is read from
 * the saved directive the caller may see — never taken from the browser — so
 * she can only say what was actually recorded.
 */
export const speakDirectiveLine = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { directiveId: string; kind: "clarification" | "question" | "summary"; taskId?: string }) =>
    z
      .object({ directiveId: z.string().uuid(), kind: z.enum(["clarification", "question", "summary"]), taskId: z.string().uuid().optional() })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: d } = await supabase
      .from("office_directives")
      .select("id, user_role, clarifying_question, summary")
      .eq("id", data.directiveId)
      .maybeSingle();
    if (!d) return { url: null as string | null, text: null as string | null };
    let text: string | null = null;
    if (data.kind === "clarification") text = d.clarifying_question;
    if (data.kind === "summary") text = d.summary;
    if (data.kind === "question" && data.taskId) {
      const { data: t } = await supabase
        .from("office_directive_tasks")
        .select("position, question")
        .eq("id", data.taskId)
        .eq("directive_id", d.id)
        .maybeSingle();
      if (t?.question) text = questionLine(t.position, t.question, d.user_role);
    }
    if (!text?.trim()) return { url: null, text: null };
    const { chiefOfStaffSpeech } = await import("./voice.server");
    return { url: await chiefOfStaffSpeech(text), text };
  });
