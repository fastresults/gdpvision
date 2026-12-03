// @domain office
// @tables office_tasks,office_task_events
// @ui src/components/office/WorkBoardPanel.tsx

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  canTransitionTaskStatus,
  type OfficeTask,
  type OfficeTaskStatus,
} from "@/lib/office/tasks";

function mapTaskRow(row: Record<string, unknown>): OfficeTask {
  return {
    id: String(row["id"] ?? ""),
    countryCode: String(row["country_code"] ?? ""),
    ministryId: String(row["ministry_id"] ?? ""),
    chamber: String(row["chamber"] ?? "01"),
    kind: String(row["kind"] ?? "brain_query"),
    title: String(row["title"] ?? ""),
    status: (String(row["status"] ?? "proposed") as OfficeTaskStatus),
    requestText: String(row["request_text"] ?? ""),
    planSummary: typeof row["plan_summary"] === "string" ? row["plan_summary"] : null,
    resultSummary: typeof row["result_summary"] === "string" ? row["result_summary"] : null,
    resultPayload:
      row["result_payload"] &&
      typeof row["result_payload"] === "object" &&
      typeof (row["result_payload"] as Record<string, unknown>)["draft_markdown"] === "string"
        ? {
            draft_markdown: (row["result_payload"] as Record<string, unknown>)[
              "draft_markdown"
            ] as string,
          }
        : {},
    outputRef: typeof row["output_ref"] === "string" ? row["output_ref"] : null,
    requiresApproval: Boolean(row["requires_approval"]),
    approvedBy: typeof row["approved_by"] === "string" ? row["approved_by"] : null,
    approvedAt: typeof row["approved_at"] === "string" ? row["approved_at"] : null,
    createdBy: String(row["created_by"] ?? ""),
    createdAt: String(row["created_at"] ?? ""),
    updatedAt: String(row["updated_at"] ?? ""),
  };
}

export const listOfficeTasks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { countryCode: string; ministryId: string }) =>
    z
      .object({
        countryCode: z.string().min(2).max(8),
        ministryId: z.string().uuid(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: rows, error } = await supabase
      .from("office_tasks")
      .select("*")
      .eq("country_code", data.countryCode.toUpperCase())
      .eq("ministry_id", data.ministryId)
      .order("created_at", { ascending: false })
      .limit(40);
    if (error) throw new Error(error.message);
    return (rows ?? []).map((r) => mapTaskRow(r as unknown as Record<string, unknown>));
  });

export const approveOfficeTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { taskId: string }) => z.object({ taskId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: existing, error: readErr } = await supabase
      .from("office_tasks")
      .select("*")
      .eq("id", data.taskId)
      .maybeSingle();
    if (readErr) throw new Error(readErr.message);
    if (!existing) throw new Error("Task not found");

    const currentStatus = existing.status as OfficeTaskStatus;
    if (!canTransitionTaskStatus(currentStatus, "done")) {
      throw new Error(`Cannot approve task in status ${currentStatus}`);
    }

    const now = new Date().toISOString();
    const { data: updated, error: updateErr } = await supabase
      .from("office_tasks")
      .update({
        status: "done",
        approved_by: userId,
        approved_at: now,
        updated_at: now,
      })
      .eq("id", data.taskId)
      .select("*")
      .single();
    if (updateErr) throw new Error(updateErr.message);

    await supabase.from("office_task_events").insert({
      task_id: data.taskId,
      country_code: existing.country_code,
      ministry_id: existing.ministry_id,
      event_type: "approved",
      actor_id: userId,
      detail: { previous_status: currentStatus },
    });

    return mapTaskRow(updated as unknown as Record<string, unknown>);
  });

export const cancelOfficeTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { taskId: string }) => z.object({ taskId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: existing, error: readErr } = await supabase
      .from("office_tasks")
      .select("*")
      .eq("id", data.taskId)
      .maybeSingle();
    if (readErr) throw new Error(readErr.message);
    if (!existing) throw new Error("Task not found");

    const currentStatus = existing.status as OfficeTaskStatus;
    if (!canTransitionTaskStatus(currentStatus, "cancelled")) {
      throw new Error(`Cannot cancel task in status ${currentStatus}`);
    }

    const now = new Date().toISOString();
    const { data: updated, error: updateErr } = await supabase
      .from("office_tasks")
      .update({ status: "cancelled", updated_at: now })
      .eq("id", data.taskId)
      .select("*")
      .single();
    if (updateErr) throw new Error(updateErr.message);

    await supabase.from("office_task_events").insert({
      task_id: data.taskId,
      country_code: existing.country_code,
      ministry_id: existing.ministry_id,
      event_type: "cancelled",
      actor_id: userId,
      detail: { previous_status: currentStatus },
    });

    return mapTaskRow(updated as unknown as Record<string, unknown>);
  });