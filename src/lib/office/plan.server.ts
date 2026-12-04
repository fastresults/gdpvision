import { streamResponse } from "@lovable.dev/ai-gateway";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database, Json } from "@/integrations/supabase/types";
import { callSonar } from "@/lib/country-onboarding/perplexity.server";
import {
  computeSectionConfidence,
  inferKpiDirection,
  isPlanSectionContentComplete,
  numberCitations,
  pickIllustrationKey,
  proposeKpiTarget,
  type MinisterPlanDTO,
  type MinisterPlanSectionDTO,
  type PlanCitation,
  type PlanIllustrationKey,
  type PlanSectionContent,
  type PlanStatus,
  type PlanSummary,
} from "./plan";

type Client = SupabaseClient<Database>;
type PlanRow = Database["public"]["Tables"]["minister_plans"]["Row"];
type SectionRow = Database["public"]["Tables"]["minister_plan_sections"]["Row"];

const WRITER_MODEL = "openai/gpt-6-astra" as const;

export type PlanKpiInput = {
  id: string;
  label: string;
  unit: string | null;
  latestValue: number | null;
  target: number | null;
};

function sectionContent(row: SectionRow): Partial<PlanSectionContent> {
  return (row.content && typeof row.content === "object" ? row.content : {}) as Partial<PlanSectionContent>;
}

function sectionCitations(row: SectionRow): PlanCitation[] {
  return Array.isArray(row.citations) ? (row.citations as unknown as PlanCitation[]) : [];
}

function mapSection(row: SectionRow): MinisterPlanSectionDTO {
  const content = sectionContent(row);
  const citations = sectionCitations(row);
  return {
    id: row.id,
    planId: row.plan_id,
    kpiId: row.kpi_id,
    kpiLabel: row.kpi_label,
    kpiUnit: row.kpi_unit,
    sortOrder: row.sort_order,
    currentValue: row.current_value !== null ? Number(row.current_value) : null,
    targetValue: row.target_value !== null ? Number(row.target_value) : null,
    proposedTarget: row.proposed_target !== null ? Number(row.proposed_target) : null,
    direction: row.direction === "down" ? "down" : "up",
    confidence: row.confidence === "high" || row.confidence === "low" ? row.confidence : "medium",
    illustrationKey: (row.illustration_key as PlanIllustrationKey) || "cover",
    content: {
      whereWeStand: content.whereWeStand ?? "",
      regionalComparison: content.regionalComparison ?? "",
      growthOutcome: content.growthOutcome ?? "",
      progressMeasure: content.progressMeasure ?? "",
      recommendedIntention: content.recommendedIntention ?? "",
      moves: Array.isArray(content.moves) ? content.moves : [],
      talkingPoints: Array.isArray(content.talkingPoints) ? content.talkingPoints : [],
      risks: Array.isArray(content.risks) ? content.risks : [],
      whatWouldChangeOurMind: content.whatWouldChangeOurMind ?? "",
      exhibitTitle: content.exhibitTitle ?? `Exhibit — ${row.kpi_label}`,
      peerAverage: typeof content.peerAverage === "number" ? content.peerAverage : null,
      ...(content.researchSummary ? { researchSummary: content.researchSummary } : {}),
      ...(content.researchError ? { researchError: content.researchError } : {}),
    },
    citations,
    ministerIntention: row.minister_intention,
    status:
      row.status === "completed" || row.status === "running" || row.status === "failed"
        ? row.status
        : "pending",
  };
}

export function mapPlan(row: PlanRow, sections: SectionRow[]): MinisterPlanDTO {
  const summary = (row.summary && typeof row.summary === "object" ? row.summary : {}) as Partial<PlanSummary>;
  return {
    id: row.id,
    countryCode: row.country_code,
    ministryId: row.ministry_id,
    ministrySlug: row.ministry_slug,
    kpiId: row.kpi_id ?? null,
    version: row.version,
    status: (row.status as PlanStatus) || "draft",
    governingMessage: row.governing_message,
    summary: {
      ...(summary.growthThesis ? { growthThesis: summary.growthThesis } : {}),
      headlineRecommendations: Array.isArray(summary.headlineRecommendations) ? summary.headlineRecommendations : [],
      ...(summary.generatedAt ? { generatedAt: summary.generatedAt } : {}),
      ...(summary.evidenceCounts ? { evidenceCounts: summary.evidenceCounts } : {}),
    },
    generationStatus:
      row.generation_status === "running" || row.generation_status === "completed" || row.generation_status === "failed"
        ? row.generation_status
        : "idle",
    generationStep: row.generation_step,
    createdBy: row.created_by,
    submittedBy: row.submitted_by,
    approvedBy: row.approved_by,
    approvedAt: row.approved_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    sections: sections.map(mapSection).sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

async function streamStructuredJson<T>(opts: {
  instructions: string;
  prompt: string;
  schemaName: string;
  schema: Record<string, unknown>;
}): Promise<T> {
  const stream = await streamResponse({
    model: WRITER_MODEL,
    instructions: opts.instructions,
    input: [{ role: "user", content: opts.prompt }],
    text: {
      format: {
        type: "json_schema",
        name: opts.schemaName,
        schema: opts.schema,
        strict: true,
      },
    },
  });

  let fullText = "";
  for await (const event of stream) {
    if (event.type === "response.output_text.delta" && typeof event.delta === "string") {
      fullText += event.delta;
    }
  }
  return JSON.parse(fullText) as T;
}

const SECTION_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: [
    "whereWeStand",
    "regionalComparison",
    "growthOutcome",
    "progressMeasure",
    "recommendedIntention",
    "moves",
    "talkingPoints",
    "risks",
    "whatWouldChangeOurMind",
    "exhibitTitle",
  ],
  properties: {
    whereWeStand: { type: "string" },
    regionalComparison: { type: "string" },
    growthOutcome: { type: "string" },
    progressMeasure: { type: "string" },
    recommendedIntention: { type: "string" },
    moves: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "owner", "milestone90d", "milestone1y", "milestone3y"],
        properties: {
          title: { type: "string" },
          owner: { type: "string" },
          milestone90d: { type: "string" },
          milestone1y: { type: "string" },
          milestone3y: { type: "string" },
        },
      },
    },
    talkingPoints: { type: "array", items: { type: "string" } },
    risks: { type: "array", items: { type: "string" } },
    whatWouldChangeOurMind: { type: "string" },
    exhibitTitle: { type: "string" },
  },
};

const SUMMARY_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["governingMessage", "growthThesis", "headlineRecommendations"],
  properties: {
    governingMessage: { type: "string" },
    growthThesis: { type: "string" },
    headlineRecommendations: { type: "array", items: { type: "string" } },
  },
};

async function readPlan(supabase: Client, planId: string): Promise<MinisterPlanDTO> {
  const [{ data: plan, error: planError }, { data: sections, error: sectionsError }] = await Promise.all([
    supabase.from("minister_plans").select("*").eq("id", planId).single(),
    supabase.from("minister_plan_sections").select("*").eq("plan_id", planId).order("sort_order", { ascending: true }),
  ]);
  if (planError || !plan) throw new Error("Plan not found.");
  if (sectionsError) throw new Error(sectionsError.message);
  return mapPlan(plan, sections ?? []);
}

export async function buildMinisterPlan(opts: {
  supabase: Client;
  userId: string;
  countryCode: string;
  countryName: string;
  ministryId: string;
  ministrySlug: string;
  ministryName: string;
  kpis: PlanKpiInput[];
  kpiId?: string;
  planId?: string;
}): Promise<MinisterPlanDTO> {
  const { supabase, userId, countryCode, countryName, ministryId, ministrySlug, ministryName, kpis, kpiId } = opts;
  const selectedKpis = kpiId
    ? kpis.filter((k) => k.id === kpiId).slice(0, 1)
    : kpis.slice(0, 6);
  let planRow: PlanRow;

  if (opts.planId) {
    const { data, error } = await supabase.from("minister_plans").select("*").eq("id", opts.planId).single();
    if (error || !data) throw new Error("Plan not found.");
    if (data.country_code !== countryCode || data.ministry_id !== ministryId) {
      throw new Error("The plan does not belong to this ministry.");
    }
    planRow = data;
  } else {
    let prevQuery = supabase
      .from("minister_plans")
      .select("version")
      .eq("country_code", countryCode)
      .eq("ministry_id", ministryId);
    prevQuery = kpiId ? prevQuery.eq("kpi_id", kpiId) : prevQuery.is("kpi_id", null);
    const { data: prevPlans } = await prevQuery.order("version", { ascending: false }).limit(1);
    const nextVersion = (prevPlans?.[0]?.version ?? 0) + 1;

    const { data, error: createErr } = await supabase
      .from("minister_plans")
      .insert({
        country_code: countryCode,
        ministry_id: ministryId,
        ministry_slug: ministrySlug,
        kpi_id: kpiId ?? null,
        version: nextVersion,
        status: "draft",
        governing_message: "",
        summary: {} as NonNullable<Json>,
        generation_status: "running",
        generation_step: "Reading Second Brain and Ministry Library…",
        created_by: userId,
      })
      .select()
      .single();
    if (createErr || !data) throw new Error(createErr?.message ?? "Could not create plan record.");
    planRow = data;

    const sectionSeeds = selectedKpis.map((k, idx) => {
      const direction = inferKpiDirection(k.label);
      const targetInfo = proposeKpiTarget(k.latestValue, k.target, direction, k.unit);
      return {
        plan_id: planRow.id,
        country_code: countryCode,
        ministry_id: ministryId,
        kpi_id: k.id,
        kpi_label: k.label,
        kpi_unit: k.unit,
        sort_order: idx,
        current_value: k.latestValue,
        target_value: k.target,
        proposed_target: targetInfo.target,
        direction,
        confidence: "medium",
        illustration_key: pickIllustrationKey(k.label, k.unit),
        status: "pending",
      };
    });
    if (sectionSeeds.length > 0) {
      const { error } = await supabase.from("minister_plan_sections").insert(sectionSeeds);
      if (error) throw new Error(error.message);
    }
  }

  try {
    const [{ data: brainRows }, { data: libraryRows }, { data: sectionRows, error: sectionsError }] = await Promise.all([
      supabase
        .from("memory_objects")
        .select("id, title, payload, kind")
        .eq("owner_country_code", countryCode)
        .order("updated_at", { ascending: false })
        .limit(18),
      supabase
        .from("ministry_assets")
        .select("id, title, notes, tags, extracted_text")
        .eq("country_code", countryCode)
        .eq("ministry_id", ministryId)
        .is("archived_at", null)
        .order("created_at", { ascending: false })
        .limit(12),
      supabase.from("minister_plan_sections").select("*").eq("plan_id", planRow.id).order("sort_order", { ascending: true }),
    ]);
    if (sectionsError) throw new Error(sectionsError.message);

    const brainItems = brainRows ?? [];
    const libraryItems = libraryRows ?? [];
    const sections = sectionRows ?? [];
    if (sections.length === 0) throw new Error("No KPIs are available for this plan. Add KPIs on the Minister's Desk first.");

    // One invocation completes at most one KPI. Completed, fully evidenced sections are never repeated.
    const nextSection = sections.find(
      (section) => !isPlanSectionContentComplete(sectionContent(section), sectionCitations(section)),
    );

    if (nextSection) {
      const kpi: PlanKpiInput = {
        id: nextSection.kpi_id,
        label: nextSection.kpi_label,
        unit: nextSection.kpi_unit,
        latestValue: nextSection.current_value !== null ? Number(nextSection.current_value) : null,
        target: nextSection.target_value !== null ? Number(nextSection.target_value) : null,
      };
      const sectionIndex = sections.findIndex((section) => section.id === nextSection.id);
      const direction = inferKpiDirection(kpi.label);
      const targetInfo = proposeKpiTarget(kpi.latestValue, kpi.target, direction, kpi.unit);
      const existingContent = sectionContent(nextSection);
      const priorCitations = sectionCitations(nextSection);
      const rawCitations: Array<Omit<PlanCitation, "index">> = priorCitations.map(({ index: _index, ...citation }) => citation);
      let researchSummary = existingContent.researchSummary?.trim() ?? "";
      const hasIndependentResearch = priorCitations.some((citation) => citation.sourceType === "deep_research");

      await supabase
        .from("minister_plans")
        .update({
          generation_status: "running",
          generation_step: `Researching ${kpi.label} (${sectionIndex + 1}/${sections.length})…`,
          updated_at: new Date().toISOString(),
        })
        .eq("id", planRow.id);
      await supabase.from("minister_plan_sections").update({ status: "running" }).eq("id", nextSection.id);

      if (!hasIndependentResearch) {
        try {
          const sonar = await callSonar({
            model: "sonar-pro",
            system:
              "You are an independent economic policy researcher. Provide concise, factual peer-country benchmarks and proven policy programmes for the given national KPI. Cite real sources.",
            user: `Country: ${countryName} (${countryCode}). Ministry: ${ministryName}. KPI: ${kpi.label} (current: ${kpi.latestValue ?? "not recorded"} ${kpi.unit ?? ""}). Find Caribbean/OECS peer benchmarks and 2–3 proven government programmes that improved this indicator.`,
            recency: "year",
            noDomainFilter: true,
            maxTokens: 700,
            timeoutMs: 45_000,
          });
          researchSummary = sonar.content.slice(0, 1800);
          for (const citation of sonar.citations.slice(0, 4)) {
            rawCitations.push({ sourceType: "deep_research", title: citation.title || citation.url, url: citation.url });
          }
          if (!researchSummary || !rawCitations.some((citation) => citation.sourceType === "deep_research")) {
            throw new Error("Research returned no usable sources.");
          }
        } catch {
          const message = "Independent research could not be completed. Select Resume plan to retry; completed sections are saved.";
          await supabase
            .from("minister_plan_sections")
            .update({
              status: "failed",
              content: { ...existingContent, researchError: message } as unknown as NonNullable<Json>,
              updated_at: new Date().toISOString(),
            })
            .eq("id", nextSection.id);
          throw new Error(`${kpi.label}: ${message}`);
        }
      } else if (!researchSummary) {
        researchSummary = [
          "Independent research and its sources were saved in an earlier attempt. Reuse those sources without inventing findings.",
          ...priorCitations
            .filter((citation) => citation.sourceType === "deep_research")
            .map((citation) => `- ${citation.title}${citation.url ? ` — ${citation.url}` : ""}`),
          existingContent.whereWeStand ? `Earlier baseline analysis: ${existingContent.whereWeStand}` : "",
          existingContent.regionalComparison ? `Earlier peer comparison: ${existingContent.regionalComparison}` : "",
        ]
          .filter(Boolean)
          .join("\n");
      }

      const keywords = kpi.label
        .toLowerCase()
        .split(/\W+/)
        .filter((word) => word.length > 3);
      const summarizePayload = (payload: Json | null): string => {
        if (!payload || typeof payload !== "object") return "";
        const record = payload as Record<string, unknown>;
        const value = record["summary"] ?? record["description"] ?? record["text"] ?? record["note"];
        return typeof value === "string" ? value : JSON.stringify(payload).slice(0, 260);
      };
      const matchedBrain = brainItems
        .filter((item) =>
          keywords.some((keyword) => `${item.title} ${summarizePayload(item.payload)}`.toLowerCase().includes(keyword)),
        )
        .slice(0, 4);
      const brainContext = (matchedBrain.length > 0 ? matchedBrain : brainItems.slice(0, 3)).map((item) => {
        const snippet = summarizePayload(item.payload);
        rawCitations.push({
          sourceType: "second_brain",
          title: item.title,
          ...(snippet ? { snippet: snippet.slice(0, 180) } : {}),
        });
        return `- [Second Brain] ${item.title}: ${snippet.slice(0, 260)}`;
      });
      const matchedLibrary = libraryItems
        .filter((item) =>
          keywords.some((keyword) =>
            `${item.title} ${item.notes ?? ""} ${item.extracted_text ?? ""}`.toLowerCase().includes(keyword),
          ),
        )
        .slice(0, 3);
      const libraryContext = (matchedLibrary.length > 0 ? matchedLibrary : libraryItems.slice(0, 2)).map((item) => {
        rawCitations.push({
          sourceType: "library",
          title: item.title,
          ...(item.notes ? { snippet: item.notes.slice(0, 180) } : {}),
        });
        const body = (item.extracted_text ?? item.notes ?? "").slice(0, 400);
        return `- [Ministry Library] ${item.title}${body ? `: ${body}` : ""}`;
      });

      const numberedCitations = numberCitations(rawCitations);
      const confidence = computeSectionConfidence({
        brain: brainContext.length,
        library: libraryContext.length,
        research: numberedCitations.filter((citation) => citation.sourceType === "deep_research").length,
        hasCurrentValue: kpi.latestValue !== null,
      });

      // Persist research and citations before drafting so an interrupted writer never causes another research call.
      await supabase
        .from("minister_plan_sections")
        .update({
          content: { ...existingContent, researchSummary, researchError: "" } as unknown as NonNullable<Json>,
          citations: numberedCitations as unknown as NonNullable<Json>,
          confidence,
          status: "running",
          updated_at: new Date().toISOString(),
        })
        .eq("id", nextSection.id);
      await supabase
        .from("minister_plans")
        .update({ generation_step: `Drafting ${kpi.label} (${sectionIndex + 1}/${sections.length})…` })
        .eq("id", planRow.id);

      let generated: PlanSectionContent;
      try {
        generated = await streamStructuredJson<PlanSectionContent>({
          instructions:
            "You are a senior McKinsey partner drafting an executive ministerial plan for inclusive economic growth, national development, and demonstrable progress. This must be an action plan, not a status report. For every KPI, name the economic or social growth outcome it should advance, the measurable improvement sought, and how leadership will review progress. Write in crisp, decisive, plain-language prose (answer first, then support). Never invent statistics; use only the provided baseline, proposed target, and evidence. Reference evidence inline using [1], [2], etc. matching the provided citation list. Provide exactly 3 concrete moves with owners and measurable 90-day, 1-year, and 3-year milestones, plus exactly 5 sharp talking points. In growthOutcome, explain the intended benefit for growth, jobs, livelihoods, resilience, or service delivery as appropriate. In progressMeasure, state the indicator movement, evidence to review, and a monthly or quarterly review cadence. Treat targets as proposals to test and adjust, never as forecasts or guaranteed outcomes.",
          prompt: [
            `Country: ${countryName} (${countryCode})`,
            `Ministry: ${ministryName}`,
            `KPI: ${kpi.label}`,
            `Current baseline: ${kpi.latestValue !== null ? `${kpi.latestValue} ${kpi.unit ?? ""}` : "Not recorded"}`,
            `Target: ${targetInfo.target !== null ? `${targetInfo.target} ${kpi.unit ?? ""} (${targetInfo.isProposed ? "Proposed 3-year recommendation" : "Official ledger target"})` : "None"}`,
            `Desired direction: ${direction === "down" ? "Reduce" : "Increase"}`,
            "",
            "Citations available (use [index] inline):",
            ...numberedCitations.map(
              (citation) =>
                `[${citation.index}] (${citation.sourceType}) ${citation.title}${citation.url ? ` — ${citation.url}` : ""}`,
            ),
            "",
            "Second Brain notes:",
            ...(brainContext.length > 0 ? brainContext : ["None recorded."]),
            "",
            "Ministry Library documents:",
            ...(libraryContext.length > 0 ? libraryContext : ["No library documents uploaded yet."]),
            "",
            "Independent deep research:",
            researchSummary,
            "",
            ...(existingContent.whereWeStand
              ? ["Existing draft to upgrade with explicit growth outcomes and progress measurement:", JSON.stringify(existingContent)]
              : []),
          ].join("\n"),
          schemaName: "minister_plan_section",
          schema: SECTION_SCHEMA,
        });
      } catch {
        await supabase
          .from("minister_plan_sections")
          .update({
            status: "failed",
            content: { ...existingContent, researchSummary, researchError: "Writing paused; research is saved." } as unknown as NonNullable<Json>,
            citations: numberedCitations as unknown as NonNullable<Json>,
            updated_at: new Date().toISOString(),
          })
          .eq("id", nextSection.id);
        throw new Error(`${kpi.label}: Writing was interrupted. Research is saved; select Resume plan to continue.`);
      }

      if (!isPlanSectionContentComplete(generated, numberedCitations)) {
        await supabase.from("minister_plan_sections").update({ status: "failed" }).eq("id", nextSection.id);
        throw new Error(`${kpi.label}: The draft was incomplete. Research is saved; select Resume plan to retry.`);
      }

      await supabase
        .from("minister_plan_sections")
        .update({
          content: { ...existingContent, ...generated, researchSummary, researchError: "" } as unknown as NonNullable<Json>,
          citations: numberedCitations as unknown as NonNullable<Json>,
          confidence,
          status: "completed",
          updated_at: new Date().toISOString(),
        })
        .eq("id", nextSection.id);
      await supabase
        .from("minister_plans")
        .update({
          generation_status: "running",
          generation_step: `Completed ${kpi.label} (${sectionIndex + 1}/${sections.length}).`,
          updated_at: new Date().toISOString(),
        })
        .eq("id", planRow.id);
      return readPlan(supabase, planRow.id);
    }

    // The summary is a separate resumable step and runs only when every KPI is complete and researched.
    await supabase
      .from("minister_plans")
      .update({ generation_status: "running", generation_step: "Synthesising executive summary…" })
      .eq("id", planRow.id);
    const completedSummaries = sections.map((section) => {
      const content = sectionContent(section);
      return `${section.kpi_label}: ${content.recommendedIntention ?? ""} Growth outcome: ${content.growthOutcome ?? ""} Progress measure: ${content.progressMeasure ?? ""} Moves: ${(content.moves ?? []).map((move) => move.title).join("; ")}`;
    });

    let summaryOut: { governingMessage: string; growthThesis: string; headlineRecommendations: string[] };
    try {
      summaryOut = await streamStructuredJson<{
        governingMessage: string;
        growthThesis: string;
        headlineRecommendations: string[];
      }>({
        instructions:
          "You are a senior McKinsey partner writing the governing message, growth thesis, and 3 to 5 headline recommendations for a Minister's Growth and Progress Plan. Lead with how the ministry will convert evidence into measurable economic and social progress through the selected KPIs. Make the growthThesis a concise, integrated explanation of the ministry's contribution to growth, livelihoods, resilience, and delivery. Every recommendation must name an action and the progress it is intended to produce. Answer first, use decisive plain language with zero jargon, and never promise or forecast guaranteed growth.",
        prompt: [`Country: ${countryName}`, `Ministry: ${ministryName}`, "Completed KPI plans:", ...completedSummaries].join("\n"),
        schemaName: "minister_plan_summary",
        schema: SUMMARY_SCHEMA,
      });
    } catch {
      throw new Error("The executive summary was interrupted. All KPI research and plans are saved; select Resume plan to finish.");
    }

    if (
      !summaryOut.governingMessage.trim() ||
      !summaryOut.growthThesis.trim() ||
      summaryOut.headlineRecommendations.length < 3
    ) {
      throw new Error("The executive summary was incomplete. All KPI sections are saved; select Resume plan to finish.");
    }

    const summaryPayload: PlanSummary = {
      growthThesis: summaryOut.growthThesis,
      headlineRecommendations: summaryOut.headlineRecommendations.slice(0, 5),
      generatedAt: new Date().toISOString(),
      evidenceCounts: {
        secondBrain: brainItems.length,
        library: libraryItems.length,
        deepResearch: sections.reduce(
          (total, section) => total + sectionCitations(section).filter((citation) => citation.sourceType === "deep_research").length,
          0,
        ),
      },
    };
    await supabase
      .from("minister_plans")
      .update({
        governing_message: summaryOut.governingMessage,
        summary: summaryPayload as unknown as NonNullable<Json>,
        generation_status: "completed",
        generation_step: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", planRow.id);
    return readPlan(supabase, planRow.id);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Plan generation paused. Completed work is saved.";
    await supabase
      .from("minister_plans")
      .update({ generation_status: "failed", generation_step: message.slice(0, 240), updated_at: new Date().toISOString() })
      .eq("id", planRow.id);
    throw error;
  }
}
