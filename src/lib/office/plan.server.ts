import { streamResponse } from "@lovable.dev/ai-gateway";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database, Json } from "@/integrations/supabase/types";
import { callSonar } from "@/lib/country-onboarding/perplexity.server";
import {
  computeSectionConfidence,
  inferKpiDirection,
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

function mapSection(row: SectionRow): MinisterPlanSectionDTO {
  const content = (row.content && typeof row.content === "object" ? row.content : {}) as Partial<PlanSectionContent>;
  const citations = Array.isArray(row.citations) ? (row.citations as unknown as PlanCitation[]) : [];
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
  const result: MinisterPlanDTO = {
    id: row.id,
    countryCode: row.country_code,
    ministryId: row.ministry_id,
    ministrySlug: row.ministry_slug,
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
  return result;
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

export async function buildMinisterPlan(opts: {
  supabase: Client;
  userId: string;
  countryCode: string;
  countryName: string;
  ministryId: string;
  ministrySlug: string;
  ministryName: string;
  kpis: PlanKpiInput[];
}): Promise<MinisterPlanDTO> {
  const { supabase, userId, countryCode, countryName, ministryId, ministrySlug, ministryName, kpis } = opts;
  const selectedKpis = kpis.slice(0, 6);

  // Determine next version number
  const { data: prevPlans } = await supabase
    .from("minister_plans")
    .select("version")
    .eq("country_code", countryCode)
    .eq("ministry_id", ministryId)
    .order("version", { ascending: false })
    .limit(1);
  const nextVersion = (prevPlans?.[0]?.version ?? 0) + 1;

  const { data: planRow, error: createErr } = await supabase
    .from("minister_plans")
    .insert({
      country_code: countryCode,
      ministry_id: ministryId,
      ministry_slug: ministrySlug,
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

  if (createErr || !planRow) {
    throw new Error(createErr?.message ?? "Could not create plan record.");
  }

  try {
    // 1. Gather Second Brain memory objects + Ministry Library documents
    const [{ data: brainRows }, { data: libraryRows }] = await Promise.all([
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
    ]);

    const brainItems = brainRows ?? [];
    const libraryItems = libraryRows ?? [];

    // Pre-create pending section rows so progress is visible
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
      await supabase.from("minister_plan_sections").insert(sectionSeeds);
    }

    let totalResearchCitations = 0;
    const completedSummaries: string[] = [];

    // 2. Process each KPI sequentially and save immediately
    for (let i = 0; i < selectedKpis.length; i++) {
      const kpi = selectedKpis[i];
      if (!kpi) continue;
      const direction = inferKpiDirection(kpi.label);
      const targetInfo = proposeKpiTarget(kpi.latestValue, kpi.target, direction, kpi.unit);

      await supabase
        .from("minister_plans")
        .update({ generation_step: `Researching ${kpi.label} (${i + 1}/${selectedKpis.length})…` })
        .eq("id", planRow.id);

      await supabase
        .from("minister_plan_sections")
        .update({ status: "running" })
        .eq("plan_id", planRow.id)
        .eq("kpi_id", kpi.id);

      // Independent deep research via Perplexity Sonar (graceful fallback if unavailable)
      let researchSummary = "";
      const rawCitations: Array<Omit<PlanCitation, "index">> = [];

      try {
        const sonar = await callSonar({
          model: "sonar-pro",
          system:
            "You are an independent economic policy researcher. Provide concise, factual peer-country benchmarks and proven policy programmes for the given national KPI. Cite real sources.",
          user: `Country: ${countryName} (${countryCode}). Ministry: ${ministryName}. KPI: ${kpi.label} (current: ${kpi.latestValue ?? "not recorded"} ${kpi.unit ?? ""}). Find Caribbean/OECS peer benchmarks and 2–3 proven government programmes that improved this indicator.`,
          recency: "year",
          noDomainFilter: true,
          maxTokens: 700,
        });
        researchSummary = sonar.content.slice(0, 1800);
        for (const c of sonar.citations.slice(0, 4)) {
          rawCitations.push({
            sourceType: "deep_research",
            title: c.title || c.url,
            url: c.url,
          });
        }
        totalResearchCitations += sonar.citations.length;
      } catch {
        researchSummary = "Independent web search unavailable for this run; relying on Second Brain and Ministry Library.";
      }

      // Match relevant Second Brain & Library items
      const keywords = kpi.label
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length > 3);
      const summarizePayload = (p: Json | null): string => {
        if (!p || typeof p !== "object") return "";
        const rec = p as Record<string, unknown>;
        const s = rec["summary"] ?? rec["description"] ?? rec["text"] ?? rec["note"];
        return typeof s === "string" ? s : JSON.stringify(p).slice(0, 260);
      };
      const matchedBrain = brainItems
        .filter((b) => keywords.some((kw) => `${b.title} ${summarizePayload(b.payload)}`.toLowerCase().includes(kw)))
        .slice(0, 4);
      const brainContext = (matchedBrain.length > 0 ? matchedBrain : brainItems.slice(0, 3)).map((b) => {
        const snippet = summarizePayload(b.payload);
        rawCitations.push({
          sourceType: "second_brain",
          title: b.title,
          ...(snippet ? { snippet: snippet.slice(0, 180) } : {}),
        });
        return `- [Second Brain] ${b.title}: ${snippet.slice(0, 260)}`;
      });

      const matchedLibrary = libraryItems
        .filter((l) =>
          keywords.some((kw) => `${l.title} ${l.notes ?? ""} ${l.extracted_text ?? ""}`.toLowerCase().includes(kw)),
        )
        .slice(0, 3);
      const libraryContext = (matchedLibrary.length > 0 ? matchedLibrary : libraryItems.slice(0, 2)).map((l) => {
        rawCitations.push({
          sourceType: "library",
          title: l.title,
          ...(l.notes ? { snippet: l.notes.slice(0, 180) } : {}),
        });
        const body = (l.extracted_text ?? l.notes ?? "").slice(0, 400);
        return `- [Ministry Library] ${l.title}${body ? `: ${body}` : ""}`;
      });

      const numberedCitations = numberCitations(rawCitations);
      const confidence = computeSectionConfidence({
        brain: brainContext.length,
        library: libraryContext.length,
        research: numberedCitations.filter((c) => c.sourceType === "deep_research").length,
        hasCurrentValue: kpi.latestValue !== null,
      });

      await supabase
        .from("minister_plans")
        .update({ generation_step: `Drafting plan for ${kpi.label} (${i + 1}/${selectedKpis.length})…` })
        .eq("id", planRow.id);

      const sectionContent = await streamStructuredJson<PlanSectionContent>({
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
          ...numberedCitations.map((c) => `[${c.index}] (${c.sourceType}) ${c.title}${c.url ? ` — ${c.url}` : ""}`),
          "",
          "Second Brain notes:",
          ...(brainContext.length > 0 ? brainContext : ["None recorded."]),
          "",
          "Ministry Library documents:",
          ...(libraryContext.length > 0 ? libraryContext : ["No library documents uploaded yet."]),
          "",
          "Independent deep research:",
          researchSummary,
        ].join("\n"),
        schemaName: "minister_plan_section",
        schema: SECTION_SCHEMA,
      });

      await supabase
        .from("minister_plan_sections")
        .update({
          content: sectionContent as unknown as NonNullable<Json>,
          citations: numberedCitations as unknown as NonNullable<Json>,
          confidence,
          status: "completed",
          updated_at: new Date().toISOString(),
        })
        .eq("plan_id", planRow.id)
        .eq("kpi_id", kpi.id);

      completedSummaries.push(
        `${kpi.label}: ${sectionContent.recommendedIntention} Growth outcome: ${sectionContent.growthOutcome} Progress measure: ${sectionContent.progressMeasure} Moves: ${sectionContent.moves.map((m) => m.title).join("; ")}`,
      );
    }

    // 3. Draft Executive Summary
    await supabase
      .from("minister_plans")
      .update({ generation_step: "Synthesising executive summary…" })
      .eq("id", planRow.id);

    const summaryOut = await streamStructuredJson<{
      governingMessage: string;
      growthThesis: string;
      headlineRecommendations: string[];
    }>({
      instructions:
        "You are a senior McKinsey partner writing the governing message, growth thesis, and 3 to 5 headline recommendations for a Minister's Growth and Progress Plan. Lead with how the ministry will convert evidence into measurable economic and social progress through the selected KPIs. Make the growthThesis a concise, integrated explanation of the ministry's contribution to growth, livelihoods, resilience, and delivery. Every recommendation must name an action and the progress it is intended to produce. Answer first, use decisive plain language with zero jargon, and never promise or forecast guaranteed growth.",
      prompt: [
        `Country: ${countryName}`,
        `Ministry: ${ministryName}`,
        "Completed KPI plans:",
        ...completedSummaries,
      ].join("\n"),
      schemaName: "minister_plan_summary",
      schema: SUMMARY_SCHEMA,
    });

    const summaryPayload: PlanSummary = {
      growthThesis: summaryOut.growthThesis,
      headlineRecommendations: summaryOut.headlineRecommendations.slice(0, 5),
      generatedAt: new Date().toISOString(),
      evidenceCounts: {
        secondBrain: brainItems.length,
        library: libraryItems.length,
        deepResearch: totalResearchCitations,
      },
    };

    const { data: updatedPlan } = await supabase
      .from("minister_plans")
      .update({
        governing_message: summaryOut.governingMessage,
        summary: summaryPayload as unknown as NonNullable<Json>,
        generation_status: "completed",
        generation_step: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", planRow.id)
      .select()
      .single();

    const { data: finalSections } = await supabase
      .from("minister_plan_sections")
      .select("*")
      .eq("plan_id", planRow.id)
      .order("sort_order", { ascending: true });

    return mapPlan(updatedPlan ?? planRow, finalSections ?? []);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Plan generation failed.";
    await supabase
      .from("minister_plans")
      .update({
        generation_status: "failed",
        generation_step: message.slice(0, 240),
        updated_at: new Date().toISOString(),
      })
      .eq("id", planRow.id);
    throw err;
  }
}