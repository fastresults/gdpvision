// @domain office
// @tables minister_plans,minister_plan_sections,ministry_assets
// @ui src/components/office/plan/MinisterPlanPaper.tsx

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { canApprovePlan, canSubmitPlan, getPlanCompletionIssue, type KpiBriefSummary, type MinisterPlanDTO, type PlanStatus } from "./plan";
import { buildMinisterPlan, mapPlan } from "./plan.server";

const scopeSchema = z.object({
  countryCode: z.string().min(2).max(5),
  ministryId: z.string().uuid(),
});

export const getLatestMinisterPlan = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    scopeSchema
      .extend({
        kpiId: z.string().min(1).optional(),
        version: z.number().int().positive().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<{ plan: MinisterPlanDTO | null; versions: Array<{ id: string; version: number; status: string; createdAt: string }> }> => {
    let q = context.supabase
      .from("minister_plans")
      .select("*")
      .eq("country_code", data.countryCode)
      .eq("ministry_id", data.ministryId);
    q = data.kpiId ? q.eq("kpi_id", data.kpiId) : q.is("kpi_id", null);
    const { data: allPlans, error } = await q.order("version", { ascending: false }).limit(20);

    if (error) throw new Error(error.message);
    const rows = allPlans ?? [];
    const versions = rows.map((r) => ({
      id: r.id,
      version: r.version,
      status: r.status,
      createdAt: r.created_at,
    }));
    const target = data.version ? rows.find((r) => r.version === data.version) : rows[0];
    if (!target) return { plan: null, versions };

    const { data: sections } = await context.supabase
      .from("minister_plan_sections")
      .select("*")
      .eq("plan_id", target.id)
      .order("sort_order", { ascending: true });

    return { plan: mapPlan(target, sections ?? []), versions };
  });

export const getKpiBriefSummaries = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => scopeSchema.parse(d))
  .handler(async ({ data, context }): Promise<Record<string, KpiBriefSummary>> => {
    const { data: plans, error } = await context.supabase
      .from("minister_plans")
      .select("id, kpi_id, status, generation_status, updated_at, version")
      .eq("country_code", data.countryCode)
      .eq("ministry_id", data.ministryId)
      .not("kpi_id", "is", null)
      .order("version", { ascending: false })
      .limit(60);
    if (error) throw new Error(error.message);

    const latestByKpi = new Map<string, (typeof plans)[number]>();
    for (const p of plans ?? []) {
      if (p.kpi_id && !latestByKpi.has(p.kpi_id)) {
        latestByKpi.set(p.kpi_id, p);
      }
    }
    const planIds = [...latestByKpi.values()].map((p) => p.id);
    const targetByPlan = new Map<string, number | null>();
    if (planIds.length > 0) {
      const { data: sections } = await context.supabase
        .from("minister_plan_sections")
        .select("plan_id, proposed_target")
        .in("plan_id", planIds);
      for (const s of sections ?? []) {
        if (!targetByPlan.has(s.plan_id)) targetByPlan.set(s.plan_id, s.proposed_target);
      }
    }

    const out: Record<string, KpiBriefSummary> = {};
    for (const [kpiId, p] of latestByKpi) {
      out[kpiId] = {
        planId: p.id,
        status: (p.status as PlanStatus) || "draft",
        generationStatus:
          p.generation_status === "running" || p.generation_status === "completed" || p.generation_status === "failed"
            ? p.generation_status
            : "idle",
        proposedTarget: targetByPlan.get(p.id) ?? null,
        updatedAt: p.updated_at,
      };
    }
    return out;
  });

const generateSchema = scopeSchema.extend({
  planId: z.string().uuid().optional(),
  kpiId: z.string().min(1).optional(),
  countryName: z.string().min(1),
  ministrySlug: z.string().min(1),
  ministryName: z.string().min(1),
  kpis: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        unit: z.string().nullable(),
        latestValue: z.number().nullable(),
        target: z.number().nullable(),
      }),
    )
    .min(1)
    .max(6),
});

export const generateMinisterPlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => generateSchema.parse(d))
  .handler(async ({ data, context }): Promise<MinisterPlanDTO> => {
    return buildMinisterPlan({
      supabase: context.supabase,
      userId: context.userId,
      ...(data.kpiId ? { kpiId: data.kpiId } : {}),
      ...(data.planId ? { planId: data.planId } : {}),
      countryCode: data.countryCode,
      countryName: data.countryName,
      ministryId: data.ministryId,
      ministrySlug: data.ministrySlug,
      ministryName: data.ministryName,
      kpis: data.kpis,
    });
  });

export const updatePlanSection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        sectionId: z.string().uuid(),
        ministerIntention: z.string().max(1500).optional(),
        proposedTarget: z.number().nullable().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const patch: Database["public"]["Tables"]["minister_plan_sections"]["Update"] = {
      updated_at: new Date().toISOString(),
    };
    if (data.ministerIntention !== undefined) patch.minister_intention = data.ministerIntention;
    if (data.proposedTarget !== undefined) patch.proposed_target = data.proposedTarget;

    const { error } = await context.supabase
      .from("minister_plan_sections")
      .update(patch)
      .eq("id", data.sectionId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const submitPlanForApproval = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ planId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error: readErr } = await context.supabase
      .from("minister_plans")
      .select("*")
      .eq("id", data.planId)
      .single();
    if (readErr || !row) throw new Error("Plan not found.");
    const { data: sections } = await context.supabase
      .from("minister_plan_sections")
      .select("*")
      .eq("plan_id", data.planId)
      .order("sort_order", { ascending: true });
    const completionIssue = getPlanCompletionIssue(mapPlan(row, sections ?? []));
    if (completionIssue) throw new Error(`${completionIssue} Repair the plan before approval.`);
    const check = canSubmitPlan({
      status: row.status as "draft" | "in_review" | "approved" | "archived",
      generationStatus: row.generation_status as MinisterPlanDTO["generationStatus"],
    });
    if (!check.allowed) throw new Error(check.reason ?? "This plan cannot be submitted.");

    const { error } = await context.supabase
      .from("minister_plans")
      .update({
        status: "in_review",
        submitted_by: context.userId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.planId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const approveMinisterPlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ planId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error: readErr } = await context.supabase
      .from("minister_plans")
      .select("*")
      .eq("id", data.planId)
      .single();
    if (readErr || !row) throw new Error("Plan not found.");
    const { data: sections } = await context.supabase
      .from("minister_plan_sections")
      .select("*")
      .eq("plan_id", data.planId)
      .order("sort_order", { ascending: true });
    const completionIssue = getPlanCompletionIssue(mapPlan(row, sections ?? []));
    if (completionIssue) throw new Error(`${completionIssue} Repair the plan before approval.`);

    const check = canApprovePlan(
      {
        createdBy: row.created_by,
        submittedBy: row.submitted_by,
        status: row.status as "draft" | "in_review" | "approved" | "archived",
        generationStatus: row.generation_status as MinisterPlanDTO["generationStatus"],
      },
      context.userId,
    );
    if (!check.allowed) throw new Error(check.reason ?? "Approval not allowed.");

    const { error } = await context.supabase
      .from("minister_plans")
      .update({
        status: "approved",
        approved_by: context.userId,
        approved_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.planId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const savePlanToLibrary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        planId: z.string().uuid(),
        countryCode: z.string().min(2).max(5),
        ministryId: z.string().uuid(),
        ministrySlug: z.string().min(1),
        ministryName: z.string().min(1),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: planRow } = await context.supabase
      .from("minister_plans")
      .select("*")
      .eq("id", data.planId)
      .single();
    if (!planRow) throw new Error("Plan not found.");

    const { data: sections } = await context.supabase
      .from("minister_plan_sections")
      .select("*")
      .eq("plan_id", data.planId)
      .order("sort_order", { ascending: true });

    const dto = mapPlan(planRow, sections ?? []);
    const completionIssue = getPlanCompletionIssue(dto);
    if (completionIssue) throw new Error(`${completionIssue} Repair the plan before saving it to the Library.`);
    const markdown = [
      `# ${data.ministryName} — Growth & Progress Plan (v${dto.version})`,
      "",
      `## Governing Message`,
      dto.governingMessage,
      "",
      `## Headline Recommendations`,
      ...dto.summary.headlineRecommendations.map((r, i) => `${i + 1}. ${r}`),
      "",
      ...dto.sections.flatMap((s) => [
        `## ${s.kpiLabel}`,
        `- Current: ${s.currentValue ?? "—"} ${s.kpiUnit ?? ""}`,
        `- Target: ${s.targetValue ?? s.proposedTarget ?? "—"} ${s.kpiUnit ?? ""}`,
        `- Intention: ${s.ministerIntention || s.content.recommendedIntention}`,
        `- Growth outcome: ${s.content.growthOutcome || "Not stated in this version"}`,
        `- Progress measure: ${s.content.progressMeasure || "Not stated in this version"}`,
        `- Talking points:`,
        ...s.content.talkingPoints.map((tp) => `  - ${tp}`),
        "",
      ]),
    ].join("\n");

    const bytes = new TextEncoder().encode(markdown);
    const hashBuf = await crypto.subtle.digest("SHA-256", bytes);
    const sha256 = Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    const fileName = `growth-plan-v${dto.version}.md`;
    const storagePath = `${data.countryCode}/${data.ministryId}/plans/${fileName}`;

    const { error } = await context.supabase.from("ministry_assets").upsert(
      {
        country_code: data.countryCode,
        ministry_id: data.ministryId,
        ministry_slug: data.ministrySlug,
        folder: "plans",
        title: `${data.ministryName} — Growth Plan v${dto.version}`,
        file_name: fileName,
        storage_path: storagePath,
        mime_type: "text/markdown",
        kind: "document",
        size_bytes: bytes.byteLength,
        sha256,
        sensitivity: "internal",
        tags: ["growth-plan", `v${dto.version}`],
        uploaded_by: context.userId,
        notes: dto.governingMessage.slice(0, 280),
        extracted_text: markdown,
      },
      { onConflict: "country_code,ministry_id,sha256" },
    );
    if (error) throw new Error(error.message);
    return { ok: true, fileName };
  });