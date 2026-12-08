// @domain office
// @tables office_directives,office_directive_plans,office_directive_tasks,office_chief_turns
// @ui src/components/office/DirectiveWorkspace.tsx

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { planLine, questionLine } from "./persona";

/**
 * The Chief of Staff says a line of a directive aloud. The text is read from
 * the saved directive the caller may see — never taken from the browser — so
 * she can only say what was actually recorded.
 */
export const speakDirectiveLine = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { directiveId?: string; kind: "clarification" | "question" | "summary" | "turn" | "plan"; taskId?: string; turnId?: string }) =>
    z
      .object({
        directiveId: z.string().uuid().optional(),
        kind: z.enum(["clarification", "question", "summary", "turn", "plan"]),
        taskId: z.string().uuid().optional(),
        turnId: z.string().uuid().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    if (data.kind === "turn") {
      // A line of the conversation: only what she said, as saved, and only to the person she said it to.
      if (!data.turnId) return { url: null as string | null, text: null as string | null };
      const { data: turn } = await supabase
        .from("office_chief_turns")
        .select("spoken_text, body")
        .eq("id", data.turnId)
        .eq("speaker", "chief")
        .maybeSingle();
      const line = turn?.spoken_text?.trim() || null;
      if (!line) return { url: null, text: null };
      const { chiefOfStaffSpeech } = await import("./voice.server");
      return { url: await chiefOfStaffSpeech(line), text: line };
    }
    if (!data.directiveId) return { url: null, text: null };
    const { data: d } = await supabase
      .from("office_directives")
      .select("id, user_role, clarifying_question, summary")
      .eq("id", data.directiveId)
      .maybeSingle();
    if (!d) return { url: null as string | null, text: null as string | null };
    let text: string | null = null;
    if (data.kind === "clarification") text = d.clarifying_question;
    if (data.kind === "summary") text = d.summary;
    if (data.kind === "plan") {
      // The drafted plan, read back from its saved tasks.
      const { data: plan } = await supabase
        .from("office_directive_plans")
        .select("id")
        .eq("directive_id", d.id)
        .eq("status", "draft")
        .order("version", { ascending: false })
        .limit(1)
        .maybeSingle();
      const { data: tasks } = plan
        ? await supabase.from("office_directive_tasks").select("title").eq("plan_id", plan.id).order("position")
        : { data: [] };
      if (tasks?.length) text = planLine(tasks.map((t) => t.title), d.user_role);
    }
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
