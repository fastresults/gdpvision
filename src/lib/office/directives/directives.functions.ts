// @domain office
// @tables office_directives,office_directive_plans,office_directive_tasks,office_directive_outputs,office_directive_events,ministries,ministry_profiles,ministry_assignments,country_sectors,country_kpis,memory_objects
// @ui src/components/office/ChiefOfStaffPanel.tsx

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const prioritiesSchema = z.array(z.string().max(200)).max(8).optional();

/** Store a directive verbatim, then plan it. Returns the directive id; read state with getDirective. */
export const issueDirective = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      countryCode: string;
      ministryId: string;
      directive: string;
      inputMode?: "keyboard" | "voice";
      transcript?: string;
      audioPath?: string;
      priorities?: string[];
    }) =>
      z
        .object({
          countryCode: z.string().min(2).max(8),
          ministryId: z.string().uuid(),
          directive: z.string().trim().min(3).max(8000),
          inputMode: z.enum(["keyboard", "voice"]).optional(),
          transcript: z.string().max(8000).optional(),
          audioPath: z.string().max(400).optional(),
          priorities: prioritiesSchema,
        })
        .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { planAndSave, resolveUserRole, logDirectiveEvent } = await import("./planner.server");
    const { supabase, userId } = context;
    const code = data.countryCode.toUpperCase();
    const userRole = await resolveUserRole(supabase, userId, code, data.ministryId);
    const { data: row, error } = await supabase
      .from("office_directives")
      .insert({
        country_code: code,
        ministry_id: data.ministryId,
        created_by: userId,
        user_role: userRole,
        input_mode: data.inputMode ?? "keyboard",
        directive_text: data.directive,
        ...(data.transcript ? { transcript: data.transcript } : {}),
        ...(data.audioPath ? { audio_path: data.audioPath } : {}),
      })
      .select("id")
      .single();
    if (error || !row) throw new Error("You do not have access to issue directives for this ministry.");
    await logDirectiveEvent(supabase, {
      directiveId: row.id,
      countryCode: code,
      ministryId: data.ministryId,
      actorId: userId,
      type: "directive_issued",
      detail: { role: userRole, input_mode: data.inputMode ?? "keyboard" },
    });
    await planAndSave({ supabase, userId, directiveId: row.id, priorities: data.priorities ?? [] });
    return { directiveId: row.id };
  });

/** Answer the planner's single clarifying question and plan again. */
export const answerDirectiveClarification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { directiveId: string; answer: string; priorities?: string[] }) =>
    z
      .object({ directiveId: z.string().uuid(), answer: z.string().trim().min(1).max(2000), priorities: prioritiesSchema })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { planAndSave, logDirectiveEvent } = await import("./planner.server");
    const { supabase, userId } = context;
    const { data: d } = await supabase
      .from("office_directives")
      .update({ clarification_answer: data.answer, status: "planning" })
      .eq("id", data.directiveId)
      .eq("status", "needs_clarification")
      .select("id, country_code, ministry_id")
      .maybeSingle();
    if (!d) throw new Error("This directive is not waiting for an answer.");
    await logDirectiveEvent(supabase, {
      directiveId: d.id,
      countryCode: d.country_code,
      ministryId: d.ministry_id,
      actorId: userId,
      type: "clarification_answered",
    });
    await planAndSave({ supabase, userId, directiveId: d.id, priorities: data.priorities ?? [] });
    return { directiveId: d.id };
  });

/** Full saved state of one directive: its latest plan, tasks, outputs and audit trail. */
export const getDirective = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { directiveId: string }) => z.object({ directiveId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: directive } = await supabase.from("office_directives").select("*").eq("id", data.directiveId).maybeSingle();
    if (!directive) throw new Error("Directive not found.");
    const { data: plan } = await supabase
      .from("office_directive_plans")
      .select("id, version, status, approved_by, approved_at, created_at")
      .eq("directive_id", directive.id)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();
    const [tasks, outputs, events] = await Promise.all([
      plan
        ? supabase.from("office_directive_tasks").select("*").eq("plan_id", plan.id).order("position")
        : Promise.resolve({ data: [] }),
      supabase.from("office_directive_outputs").select("id, task_id, title, output_type, asset_id, created_at").eq("directive_id", directive.id),
      supabase.from("office_directive_events").select("id, event_type, detail, actor_id, task_id, created_at").eq("directive_id", directive.id).order("created_at"),
    ]);
    return {
      directive,
      plan: plan ?? null,
      tasks: tasks.data ?? [],
      outputs: outputs.data ?? [],
      events: events.data ?? [],
    };
  });
