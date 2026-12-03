import {
  streamResponse,
  type ResponsesInputItem,
  type ResponsesResponse,
} from "@lovable.dev/ai-gateway";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { requiresOnScreenConfirmation } from "@/lib/office/tasks";

export type AgentStep = {
  chamber: string;
  tool: string;
  title: string;
  status: "done" | "awaiting_approval" | "cancelled";
  taskId?: string;
};

export type AgentTurnResult = {
  reply: string;
  steps: AgentStep[];
  citations: Array<{ id: string; title: string; kind: string }>;
};

const AGENT_MODEL = "openai/gpt-6-astra" as const;

const AGENT_TOOLS = [
  {
    type: "function" as const,
    name: "query_second_brain",
    description: "Search this country's Second Brain memory objects and KPIs for verified facts.",
    parameters: {
      type: "object",
      properties: {
        topic: { type: "string", description: "Short topic or keyword to search." },
      },
      required: ["topic"],
      additionalProperties: false,
    },
    strict: true,
  },
  {
    type: "function" as const,
    name: "list_work_board",
    description: "List tasks currently on this ministry's Work Board (needs approval, in flight, or done).",
    parameters: {
      type: "object",
      properties: {},
      required: [],
      additionalProperties: false,
    },
    strict: true,
  },
  {
    type: "function" as const,
    name: "deploy_chamber_draft",
    description:
      "Deploy a Chamber (01-10) to produce an internal draft, analysis, stress-test, or briefing and record it as Done on the Work Board.",
    parameters: {
      type: "object",
      properties: {
        chamber: { type: "string", description: "Two-digit Chamber code 01 through 10." },
        kind: {
          type: "string",
          description: "Kind: sector_brief, scenario, investor_brief, pledge_review, or brain_query.",
        },
        title: { type: "string", description: "Concise title for the Work Board." },
        summary: { type: "string", description: "1-2 sentence executive summary of the output." },
        draft_markdown: { type: "string", description: "The full structured draft or analysis." },
      },
      required: ["chamber", "kind", "title", "summary", "draft_markdown"],
      additionalProperties: false,
    },
    strict: true,
  },
  {
    type: "function" as const,
    name: "propose_approval_action",
    description:
      "Queue an external or record-changing action (Cabinet note submission, press statement, pledge change) on the Work Board as awaiting_approval. Never claim it is published or sent until the minister approves on screen.",
    parameters: {
      type: "object",
      properties: {
        chamber: { type: "string", description: "Two-digit Chamber code (e.g. 05 for Comms, 06 for Cabinet, 08 for Mandate)." },
        kind: { type: "string", description: "Kind: press_statement, cabinet_note, or external_action." },
        title: { type: "string", description: "Short action title." },
        summary: { type: "string", description: "What will happen when the minister clicks Approve." },
        draft_markdown: { type: "string", description: "Prepared text or note awaiting approval." },
      },
      required: ["chamber", "kind", "title", "summary", "draft_markdown"],
      additionalProperties: false,
    },
    strict: true,
  },
  {
    type: "function" as const,
    name: "cancel_open_task",
    description: "Cancel an open task on the Work Board by its task ID.",
    parameters: {
      type: "object",
      properties: {
        task_id: { type: "string", description: "UUID of the task to cancel." },
      },
      required: ["task_id"],
      additionalProperties: false,
    },
    strict: true,
  },
];

export async function runChiefOfStaffAgent(params: {
  supabase: SupabaseClient<Database>;
  userId: string;
  countryCode: string;
  ministryId: string;
  ministryName: string;
  ministerName: string | null;
  messages: ResponsesInputItem[];
  requestText: string;
  signal?: AbortSignal;
  runId?: string;
  metadata?: Record<string, string>;
}): Promise<AgentTurnResult> {
  const { supabase, userId, countryCode, ministryId, ministryName, ministerName } = params;
  const code = countryCode.toUpperCase();
  const steps: AgentStep[] = [];
  const citations: Array<{ id: string; title: string; kind: string }> = [];
  const workingMessages: ResponsesInputItem[] = [...params.messages];

  const instructions = [
    `You are the Chief of Staff agent for ${ministerName ? `${ministerName}, ` : ""}${ministryName} (${code}).`,
    "Be concise, decisive, and minister-ready. Deploy the right Chambers (01 Ledger, 02 Sectors, 03 Scenarios, 04 Investment, 05 Comms, 06 Cabinet, 07 Personas, 08 Mandate, 09 eGov, 10 Studio) to answer or draft work.",
    "Rules:",
    "- Always cite Second Brain memory objects when available; if no record exists, state that clearly and label any illustrative figures.",
    "- Use deploy_chamber_draft for internal analyses, scenarios, investor briefs, and sector briefings.",
    "- Use propose_approval_action for anything that goes outside or changes records (press statements, Cabinet submissions, pledge changes). Tell the minister it is waiting on their Work Board for on-screen approval.",
    "- Keep your final spoken/written reply under 140 words.",
  ].join("\n");

  for (let step = 0; step < 8; step++) {
    params.signal?.throwIfAborted();
    const stream = await streamResponse(
      {
        model: AGENT_MODEL,
        input: workingMessages,
        instructions,
        reasoning: { effort: "low", summary: "auto" },
        include: ["reasoning.encrypted_content"],
        tools: AGENT_TOOLS,
      },
      {
        ...(params.signal ? { signal: params.signal } : {}),
        ...(params.runId ? { runId: params.runId } : {}),
        ...(params.metadata ? { metadata: params.metadata } : {}),
      },
    );

    let completed: ResponsesResponse | undefined;
    let incomplete = false;
    for await (const event of stream) {
      if (event.type === "response.completed") completed = event.response;
      if (event.type === "response.incomplete") incomplete = true;
    }
    params.signal?.throwIfAborted();
    if (incomplete || !completed || completed.status !== "completed") {
      throw new Error("Chief of Staff response did not complete.");
    }

    for (const item of completed.output) {
      if (item.type === "message" || item.type === "reasoning" || item.type === "function_call") {
        workingMessages.push(item);
      }
    }

    const calls = completed.output.filter((item) => item.type === "function_call");
    if (!calls.length) {
      const reply = completed.output
        .flatMap((item) =>
          item.type === "message"
            ? item.content.flatMap((part) => (part.type === "output_text" ? [part.text] : []))
            : [],
        )
        .join("\n")
        .trim();
      return { reply: reply || "Done.", steps, citations };
    }

    for (const call of calls) {
      params.signal?.throwIfAborted();
      const args = JSON.parse(call.arguments || "{}") as Record<string, unknown>;
      let output: unknown = { ok: false };

      if (call.name === "query_second_brain") {
        const topic = String(args["topic"] ?? "").trim();
        const q = supabase
          .from("memory_objects")
          .select("id, title, kind, payload")
          .eq("scope_key", code)
          .order("updated_at", { ascending: false })
          .limit(6);
        const { data: hits } = topic ? await q.ilike("title", `%${topic}%`) : await q;
        const rows = hits ?? [];
        for (const r of rows) {
          if (!citations.some((c) => c.id === r.id)) {
            citations.push({ id: r.id, title: r.title, kind: r.kind });
          }
        }
        steps.push({ chamber: "01", tool: call.name, title: `Checked Second Brain: ${topic || "ministry"}`, status: "done" });
        output = {
          count: rows.length,
          records: rows.map((r) => ({
            id: r.id,
            title: r.title,
            kind: r.kind,
            excerpt: JSON.stringify(r.payload ?? {}).slice(0, 320),
          })),
        };
      } else if (call.name === "list_work_board") {
        const { data: tasks } = await supabase
          .from("office_tasks")
          .select("id, chamber, kind, title, status, result_summary, created_at")
          .eq("country_code", code)
          .eq("ministry_id", ministryId)
          .order("created_at", { ascending: false })
          .limit(15);
        steps.push({ chamber: "06", tool: call.name, title: "Reviewed Work Board", status: "done" });
        output = { tasks: tasks ?? [] };
      } else if (call.name === "deploy_chamber_draft" || call.name === "propose_approval_action") {
        const chamber = String(args["chamber"] ?? "02").slice(0, 4);
        const kind = String(args["kind"] ?? "sector_brief").slice(0, 40);
        const title = String(args["title"] ?? "Ministry brief").slice(0, 160);
        const summary = String(args["summary"] ?? "").slice(0, 500);
        const draftMarkdown = String(args["draft_markdown"] ?? "");
        const needsApproval =
          call.name === "propose_approval_action" || requiresOnScreenConfirmation(kind, false);
        const status = needsApproval ? "awaiting_approval" : "done";

        const { data: inserted, error } = await supabase
          .from("office_tasks")
          .insert({
            country_code: code,
            ministry_id: ministryId,
            chamber,
            kind,
            title,
            status,
            request_text: params.requestText,
            plan_summary: `Chamber ${chamber} · ${kind}`,
            result_summary: summary,
            result_payload: { draft_markdown: draftMarkdown },
            requires_approval: needsApproval,
            created_by: userId,
          })
          .select("id")
          .single();
        if (error) throw new Error(error.message);

        await supabase.from("office_task_events").insert({
          task_id: inserted.id,
          country_code: code,
          ministry_id: ministryId,
          event_type: needsApproval ? "awaiting_approval" : "completed",
          actor_id: userId,
          detail: { chamber, kind, title },
        });

        steps.push({ chamber, tool: call.name, title, status, taskId: inserted.id });
        output = { task_id: inserted.id, status, chamber, title, requires_approval: needsApproval };
      } else if (call.name === "cancel_open_task") {
        const taskId = String(args["task_id"] ?? "");
        const { data: updated, error } = await supabase
          .from("office_tasks")
          .update({ status: "cancelled", updated_at: new Date().toISOString() })
          .eq("id", taskId)
          .eq("ministry_id", ministryId)
          .in("status", ["proposed", "awaiting_approval", "running"])
          .select("id, title, chamber")
          .maybeSingle();
        if (error) throw new Error(error.message);
        if (updated) {
          await supabase.from("office_task_events").insert({
            task_id: updated.id,
            country_code: code,
            ministry_id: ministryId,
            event_type: "cancelled",
            actor_id: userId,
            detail: { via: "agent" },
          });
          steps.push({ chamber: updated.chamber, tool: call.name, title: `Cancelled: ${updated.title}`, status: "cancelled", taskId: updated.id });
          output = { cancelled: true, task_id: updated.id, title: updated.title };
        } else {
          output = { cancelled: false, reason: "Task not found or already closed." };
        }
      }

      workingMessages.push({
        type: "function_call_output",
        call_id: call.call_id,
        output: JSON.stringify(output),
      });
    }
  }

  throw new Error("Chief of Staff reached its step limit.");
}