// @domain office
// @tables office_directives,office_directive_plans,office_directive_tasks,office_directive_outputs,office_directive_events,ministries,ministry_profiles,ministry_assignments,country_sectors,country_kpis,memory_objects
// @ui src/components/office/DirectiveWorkspace.tsx

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { applyPlanEdit, type PlanEdit } from "./plan-edit";
import { tasksToRetry } from "./run-rules";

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
    // A recording may only be attached from the speaker's own folder for this ministry.
    if (data.audioPath && !data.audioPath.startsWith(`${code}/${data.ministryId}/${userId}/`)) {
      throw new Error("That recording does not belong to this directive.");
    }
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
    // Start the minute check that closes anything still open at the time limit.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: armErr } = await supabaseAdmin.rpc("arm_directive_sweep");
    if (armErr) console.error("[directives] time-limit check could not be started", armErr);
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
    // Apply the time limits before reading, so the limits hold whenever anyone looks, even if the minute check is late.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: applied, error: limitErr } = await supabaseAdmin.rpc("enforce_directive_limits");
    if (limitErr) console.error("[directives] time limits could not be applied", limitErr);
    // Local preview has no background runner: when a limit released a waiting task, carry the run on here.
    if (import.meta.env.DEV && (applied ?? 0) > 0) {
      const { runDirectiveInline } = await import("./executor.server");
      void runDirectiveInline(data.directiveId).catch((err) => console.error("[directives] inline run failed", err));
    }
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
      supabase
        .from("office_directive_outputs")
        .select("id, task_id, title, output_type, content_markdown, citations, missing_data, asset_id, created_at, qc_status, qc_notes")
        .eq("directive_id", directive.id),
      supabase.from("office_directive_events").select("id, event_type, detail, actor_id, task_id, created_at").eq("directive_id", directive.id).order("created_at"),
    ]);
    // Names for the audit trail. A name the viewer may not read is simply left out.
    const actorIds = [...new Set((events.data ?? []).map((e) => e.actor_id).filter((id): id is string => Boolean(id) && id !== context.userId))];
    const { data: people } = actorIds.length
      ? await supabase.from("profiles").select("id, display_name").in("id", actorIds)
      : { data: [] };
    const actors: Record<string, string> = {};
    for (const p of people ?? []) if (p.display_name) actors[p.id] = p.display_name;
    return {
      directive,
      plan: plan ?? null,
      tasks: tasks.data ?? [],
      outputs: outputs.data ?? [],
      events: events.data ?? [],
      actors,
      viewerId: context.userId,
    };
  });

const OPEN_STATUSES = ["planning", "needs_clarification", "awaiting_confirmation", "running", "plan_failed"] as const;

/** The signed-in user's most recent directive for a ministry from the last day (running or finished), so a reload restores it. */
export const getOpenDirective = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { countryCode: string; ministryId: string }) =>
    z.object({ countryCode: z.string().min(2).max(8), ministryId: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: row } = await context.supabase
      .from("office_directives")
      .select("id")
      .eq("country_code", data.countryCode.toUpperCase())
      .eq("ministry_id", data.ministryId)
      .eq("created_by", context.userId)
      .neq("status", "cancelled")
      .gte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return { directiveId: row?.id ?? null };
  });

const editSchema = z.discriminatedUnion("op", [
  z.object({ op: z.literal("remove"), taskKey: z.string().max(8) }),
  z.object({ op: z.literal("move"), taskKey: z.string().max(8), toPosition: z.number().int().min(1).max(20) }),
  z.object({ op: z.literal("reword"), taskKey: z.string().max(8), title: z.string().max(200), description: z.string().max(800) }),
]);

/** Remove, reorder or reword one task of a drafted plan. Only possible before the plan is approved. */
export const editDirectivePlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { directiveId: string; edit: PlanEdit }) =>
    z.object({ directiveId: z.string().uuid(), edit: editSchema }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { logDirectiveEvent } = await import("./planner.server");
    const { supabase, userId } = context;
    const { data: d } = await supabase
      .from("office_directives")
      .select("id, country_code, ministry_id, status")
      .eq("id", data.directiveId)
      .maybeSingle();
    if (!d || d.status !== "awaiting_confirmation") return { ok: false as const, error: "This plan can no longer be changed." };
    const { data: plan } = await supabase
      .from("office_directive_plans")
      .select("id")
      .eq("directive_id", d.id)
      .eq("status", "draft")
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!plan) return { ok: false as const, error: "This plan can no longer be changed." };
    const { data: tasks } = await supabase
      .from("office_directive_tasks")
      .select("id, task_key, title, description, stage, depends_on, position")
      .eq("plan_id", plan.id)
      .order("position");
    const before = tasks ?? [];
    const result = applyPlanEdit(before, data.edit);
    if (!result.ok) return { ok: false as const, error: result.error };

    const keep = new Set(result.tasks.map((t) => t.id));
    for (const gone of before.filter((t) => !keep.has(t.id))) {
      const { error } = await supabase.from("office_directive_tasks").delete().eq("id", gone.id);
      if (error) throw new Error("The task could not be removed.");
    }
    for (const [i, t] of result.tasks.entries()) {
      const was = before.find((b) => b.id === t.id);
      const position = i + 1;
      const changed =
        !was ||
        was.position !== position ||
        was.title !== t.title ||
        was.description !== t.description ||
        was.depends_on.join() !== t.depends_on.join();
      if (!changed) continue;
      const { error } = await supabase
        .from("office_directive_tasks")
        .update({ position, title: t.title, description: t.description, depends_on: t.depends_on })
        .eq("id", t.id);
      if (error) throw new Error("The plan could not be updated.");
    }
    await logDirectiveEvent(supabase, {
      directiveId: d.id,
      countryCode: d.country_code,
      ministryId: d.ministry_id,
      actorId: userId,
      type: "plan_edited",
      detail: { op: data.edit.op, task: data.edit.taskKey, ...(data.edit.op === "move" ? { to: data.edit.toPosition } : {}) },
    });
    return { ok: true as const };
  });

/** Ask the planner to redraft the plan with a change. The earlier draft is kept as a superseded version. */
export const reviseDirectivePlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { directiveId: string; note: string; priorities?: string[] }) =>
    z.object({ directiveId: z.string().uuid(), note: z.string().trim().min(2).max(2000), priorities: prioritiesSchema }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { planAndSave, logDirectiveEvent } = await import("./planner.server");
    const { supabase, userId } = context;
    const { data: d } = await supabase
      .from("office_directives")
      .update({ status: "planning" })
      .eq("id", data.directiveId)
      .eq("status", "awaiting_confirmation")
      .select("id, country_code, ministry_id")
      .maybeSingle();
    if (!d) throw new Error("This plan can no longer be changed.");
    const { data: plan } = await supabase
      .from("office_directive_plans")
      .select("id")
      .eq("directive_id", d.id)
      .eq("status", "draft")
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { data: tasks } = plan
      ? await supabase.from("office_directive_tasks").select("position, title").eq("plan_id", plan.id).order("position")
      : { data: [] };
    const current = (tasks ?? []).map((t) => `${t.position}. ${t.title}`).join("\n");
    await logDirectiveEvent(supabase, {
      directiveId: d.id,
      countryCode: d.country_code,
      ministryId: d.ministry_id,
      actorId: userId,
      type: "plan_revision_requested",
      detail: { note: data.note },
    });
    await planAndSave({
      supabase,
      userId,
      directiveId: d.id,
      priorities: data.priorities ?? [],
      revision: `The plan you drafted was:\n${current}\nRequested change: ${data.note}`,
    });
    return { directiveId: d.id };
  });

/** Approve the drafted plan. This is the only step that releases tasks to run. */
export const confirmDirectivePlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { directiveId: string; via?: "keyboard" | "voice" }) =>
    z.object({ directiveId: z.string().uuid(), via: z.enum(["keyboard", "voice"]).optional() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { logDirectiveEvent } = await import("./planner.server");
    const { supabase, userId } = context;
    // A plan that has passed its time limit is closed before it can be approved.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.rpc("enforce_directive_limits");
    const { data: d } = await supabase
      .from("office_directives")
      .update({ status: "running", run_started_at: new Date().toISOString() })
      .eq("id", data.directiveId)
      .eq("status", "awaiting_confirmation")
      .select("id, country_code, ministry_id")
      .maybeSingle();
    if (!d) throw new Error("This plan is not waiting for approval. Plans that are not approved in time close automatically.");
    const { data: plan } = await supabase
      .from("office_directive_plans")
      .update({ status: "approved", approved_by: userId, approved_at: new Date().toISOString() })
      .eq("directive_id", d.id)
      .eq("status", "draft")
      .select("id, version")
      .maybeSingle();
    if (!plan) {
      await supabase.from("office_directives").update({ status: "awaiting_confirmation" }).eq("id", d.id);
      throw new Error("There is no drafted plan to approve.");
    }
    await logDirectiveEvent(supabase, {
      directiveId: d.id,
      countryCode: d.country_code,
      ministryId: d.ministry_id,
      actorId: userId,
      type: "plan_approved",
      detail: { plan_id: plan.id, version: plan.version, via: data.via ?? "keyboard" },
    });
    // Hand the plan to the server runner; from here it runs without this page.
    const { startDirectiveRun } = await import("./executor.server");
    const { getRequest } = await import("@tanstack/react-start/server");
    await startDirectiveRun(d.id, new URL(getRequest().url).hostname);
    return { directiveId: d.id };
  });

/** Cancel a directive. Tasks that have not started are cancelled with it. */
export const cancelDirective = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { directiveId: string }) => z.object({ directiveId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { logDirectiveEvent } = await import("./planner.server");
    const { supabase, userId } = context;
    const { data: d } = await supabase
      .from("office_directives")
      .update({ status: "cancelled" })
      .eq("id", data.directiveId)
      .in("status", [...OPEN_STATUSES])
      .select("id, country_code, ministry_id")
      .maybeSingle();
    if (!d) throw new Error("This directive has already finished.");
    await supabase.from("office_directive_plans").update({ status: "cancelled" }).eq("directive_id", d.id).in("status", ["draft", "approved"]);
    // Tasks in progress are stopped too: a result that arrives after this is not saved.
    await supabase
      .from("office_directive_tasks")
      .update({ status: "cancelled", finished_at: new Date().toISOString() })
      .eq("directive_id", d.id)
      .in("status", ["queued", "running", "needs_input"]);
    await logDirectiveEvent(supabase, {
      directiveId: d.id,
      countryCode: d.country_code,
      ministryId: d.ministry_id,
      actorId: userId,
      type: "directive_cancelled",
    });
    return { directiveId: d.id };
  });

/**
 * Run the failed and blocked tasks of a finished directive again. Completed
 * work is kept; the person who presses retry becomes the one the run acts for.
 */
export const retryFailedDirectiveTasks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { directiveId: string }) => z.object({ directiveId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { logDirectiveEvent } = await import("./planner.server");
    const { supabase, userId } = context;
    // Atomic: only one retry can reopen a finished run.
    const { data: d } = await supabase
      .from("office_directives")
      // A retry is a new run with its own clock: 30 minutes of work, closed by minute 35.
      .update({ status: "running", opened_at: new Date().toISOString(), run_started_at: new Date().toISOString() })
      .eq("id", data.directiveId)
      .eq("status", "complete_with_failures")
      .select("id, country_code, ministry_id")
      .maybeSingle();
    if (!d) throw new Error("This directive has no failed tasks to retry.");
    const reopen = async (message: string): Promise<never> => {
      await supabase.from("office_directives").update({ status: "complete_with_failures" }).eq("id", d.id).eq("status", "running");
      throw new Error(message);
    };
    const { data: plan } = await supabase
      .from("office_directive_plans")
      .update({ approved_by: userId })
      .eq("directive_id", d.id)
      .eq("status", "approved")
      .select("id")
      .maybeSingle();
    if (!plan) return reopen("There is no approved plan to retry.");
    const { data: tasks } = await supabase
      .from("office_directive_tasks")
      .select("id, task_key, stage, depends_on, status")
      .eq("plan_id", plan.id)
      .order("position");
    const keys = new Set(tasksToRetry(tasks ?? []));
    const ids = (tasks ?? []).filter((t) => keys.has(t.task_key)).map((t) => t.id);
    if (!ids.length) return reopen("This directive has no failed tasks to retry.");
    const { error } = await supabase
      .from("office_directive_tasks")
      .update({ status: "queued", attempts: 0, failure_reason: null, started_at: null, first_started_at: null, finished_at: null })
      .in("id", ids);
    if (error) return reopen("The tasks could not be queued again.");
    const failed = (tasks ?? []).filter((t) => t.status === "failed" || t.status === "blocked" || t.status === "cancelled").length;
    await logDirectiveEvent(supabase, {
      directiveId: d.id,
      countryCode: d.country_code,
      ministryId: d.ministry_id,
      actorId: userId,
      type: "retry_requested",
      detail: { tasks: failed },
    });
    const { startDirectiveRun } = await import("./executor.server");
    const { getRequest } = await import("@tanstack/react-start/server");
    await startDirectiveRun(d.id, new URL(getRequest().url).hostname);
    return { directiveId: d.id };
  });

/** The ministries in a country the signed-in user may issue directives for (same rule the directive tables enforce). */
export const listDirectiveMinistries = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { countryCode: string }) => z.object({ countryCode: z.string().min(2).max(8) }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const code = data.countryCode.toUpperCase();
    const { data: rows, error } = await supabase
      .from("ministries")
      .select("id, name, slug")
      .eq("country_code", code)
      .order("sort_order", { ascending: true });
    if (error) throw new Error("The ministries could not be loaded.");
    const checks = await Promise.all(
      (rows ?? []).map((m) => supabase.rpc("has_ministry_access", { _user_id: userId, _country_code: code, _ministry_id: m.id })),
    );
    return { ministries: (rows ?? []).filter((_, i) => checks[i]?.data === true) };
  });

/** Answer the Chief of Staff's question on a paused task; the task goes back in the queue and the run carries on. */
export const answerDirectiveTaskQuestion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { directiveId: string; taskId: string; answer: string }) =>
    z.object({ directiveId: z.string().uuid(), taskId: z.string().uuid(), answer: z.string().trim().min(1).max(2000) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { logDirectiveEvent } = await import("./planner.server");
    const { supabase, userId } = context;
    // The database only releases a waiting task when an answer is given, and stops counting its waiting time.
    const { data: task } = await supabase
      .from("office_directive_tasks")
      .update({ status: "queued", answer: data.answer })
      .eq("id", data.taskId)
      .eq("directive_id", data.directiveId)
      .eq("status", "needs_input")
      .select("id, country_code, ministry_id")
      .maybeSingle();
    if (!task) throw new Error("This task is no longer waiting for an answer.");
    await logDirectiveEvent(supabase, {
      directiveId: data.directiveId,
      countryCode: task.country_code,
      ministryId: task.ministry_id,
      actorId: userId,
      type: "task_question_answered",
      taskId: task.id,
      detail: { answer: data.answer.slice(0, 300) },
    });
    const { startDirectiveRun } = await import("./executor.server");
    const { getRequest } = await import("@tanstack/react-start/server");
    await startDirectiveRun(data.directiveId, new URL(getRequest().url).hostname);
    return { directiveId: data.directiveId };
  });
