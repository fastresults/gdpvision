// @domain core
// @tables comms_artifacts,country_sectors,intake_items,narrative_lineage,strategy_statements
// @ui src/components/narrative/AddSignalDialog.tsx; src/components/narrative/DossierCard.tsx; src/components/narrative/DraftStudio.tsx

// Chamber 05 — Narrative Chamber: country-scoped signal → statement pipeline.
// Adds AI-grounded ingestion, triage recommendation, strategy drafting,
// channel drafting, publish + coverage — layered on top of the existing
// narrative.functions.ts (intake_items, strategy_statements, comms_artifacts).
import { perplexityFetch } from "@/lib/perplexity-agent";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";

// ─── Types ───────────────────────────────────────────────────────────────────

export type SignalScope = "local" | "regional" | "international";
export type SignalRecommendation = "lead" | "amplify" | "counter" | "monitor" | "ignore";

export interface SignalRow {
  id: string;
  scope_key: string;
  sector_code: string;
  topic: string;
  summary: string | null;
  url: string | null;
  proposed_weight: number;
  final_weight: number | null;
  state: string;
  scope: SignalScope | null;
  severity: number | null;
  reach: number | null;
  sentiment: number | null;
  recommendation: SignalRecommendation | null;
  metadata: Json;
  created_at: string;
  pinned_at?: string | null;
  flagged_at?: string | null;
  flag_note?: string | null;
  tags?: string[] | null;
  countries?: string[] | null;
  is_political?: boolean | null;
  is_economic?: boolean | null;
  link_status?: string | null;
  priority_score?: number | null;
  priority_override?: number | null;
  priority_raised_from?: number | null;
  priority_raised_reason?: string | null;
  source_tier?: number | null;
  source_feed_id?: string | null;
  first_to_report?: boolean | null;
  review_verdict?: "confirmed" | "noise" | null;
}

export const SignalFilterSchema = z.object({
  topic: z.enum(["politics", "gdp", "both"]).optional(),
  countries: z.array(z.string().max(8)).max(20).optional(),
  tiers: z.array(z.number().int().min(1).max(5)).max(5).optional(),
  scopes: z.array(z.enum(["local", "regional", "international"])).max(3).optional(),
  links: z.array(z.enum(["verified", "redirected", "broken", "unchecked"])).max(4).optional(),
  minScore: z.number().min(0).max(100).optional(),
  firstOnly: z.boolean().optional(),
  multiCountry: z.boolean().optional(),
  sourceFeedId: z.string().uuid().optional(),
});
export type SignalFilters = z.infer<typeof SignalFilterSchema>;

/** Newest 200 signals matching the advanced filters, plus the exact total. */
export const searchSignals = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ countryCode: z.string().min(2).max(16), filters: SignalFilterSchema }).parse(d),
  )
  .handler(async ({ data, context }): Promise<{ signals: SignalRow[]; total: number }> => {
    const f = data.filters;
    const build = (cols: string, head: boolean) => {
      let q = context.supabase
        .from("intake_items")
        .select(cols, head ? { count: "exact", head: true } : undefined)
        .eq("scope_key", data.countryCode)
        .or("story_primary.is.true,story_primary.is.null")
        .neq("state", "duplicate")
        .or(LIVE_OR_KEPT());
      if (f.topic === "politics" || f.topic === "both") q = q.eq("is_political", true);
      if (f.topic === "gdp" || f.topic === "both") q = q.eq("is_economic", true);
      if (f.countries?.length) q = q.overlaps("countries", f.countries);
      if (f.multiCountry) q = q.not("countries", "cd", `{${data.countryCode}}`);
      if (f.tiers?.length) q = q.in("source_tier", f.tiers);
      if (f.scopes?.length) q = q.in("scope", f.scopes);
      if (f.links?.length) q = q.in("link_status", f.links);
      if (f.minScore) q = q.gte("priority_score", f.minScore);
      if (f.firstOnly) q = q.eq("first_to_report", true);
      if (f.sourceFeedId) q = q.eq("source_feed_id", f.sourceFeedId);
      return q;
    };
    const [rows, cnt] = await Promise.all([
      build(SIGNAL_COLUMNS, false).order("created_at", { ascending: false }).limit(200),
      build("id", true),
    ]);
    if (rows.error) throw new Error(rows.error.message);
    return { signals: (rows.data ?? []) as unknown as SignalRow[], total: cnt.count ?? 0 };
  });

/** Admin verdict on a signal; feeds the source's accuracy score. */
export const setSignalVerdict = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ id: z.string().uuid(), verdict: z.enum(["confirmed", "noise"]).nullable() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("intake_items")
      .update({ review_verdict: data.verdict, review_verdict_at: data.verdict ? new Date().toISOString() : null })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const SIGNAL_WINDOW_DAYS = 30;
const LIVE_OR_KEPT = () =>
  `created_at.gte.${new Date(Date.now() - SIGNAL_WINDOW_DAYS * 86_400_000).toISOString()},pinned_at.not.is.null,flagged_at.not.is.null`;

export type PriorityCounts = Record<1 | 2 | 3 | 4 | 5, number>;

export interface SignalListResult {
  signals: SignalRow[];
  total: number;
  /** Counts per response-priority level across ALL active signals (not just the loaded 200). */
  priorityCounts?: PriorityCounts;
}

const SIGNAL_COLUMNS =
  "id,scope_key,sector_code,topic,summary,url,proposed_weight,final_weight,state,scope,severity,reach,sentiment,recommendation,metadata,created_at,pinned_at,flagged_at,flag_note,tags,countries,is_political,is_economic,link_status,priority_score,source_tier,source_feed_id,first_to_report,review_verdict";

export const listSignals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        countryCode: z.string().min(2).max(16),
        state: z.string().optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }): Promise<SignalListResult> => {
    let q = context.supabase
      .from("intake_items")
      .select(SIGNAL_COLUMNS)
      .eq("scope_key", data.countryCode)
      // Hide clustered siblings — only primary signals show in the rail.
      .or("story_primary.is.true,story_primary.is.null")
      .neq("state", "duplicate")
      .or(LIVE_OR_KEPT())
      .order("created_at", { ascending: false })
      .limit(200);
    let countQ = context.supabase
      .from("intake_items")
      .select("id", { count: "exact", head: true })
      .eq("scope_key", data.countryCode)
      .or("story_primary.is.true,story_primary.is.null")
      .neq("state", "duplicate")
      .or(LIVE_OR_KEPT());
    if (data.state) {
      q = q.eq("state", data.state);
      countQ = countQ.eq("state", data.state);
    }
    const [{ data: rows, error }, { count, error: countError }, prio] = await Promise.all([
      q,
      countQ,
      data.state
        ? Promise.resolve({ data: null, error: null })
        : context.supabase.rpc("narrative_priority_counts", { _country_code: data.countryCode }),
    ]);
    if (error) throw new Error(error.message);
    if (countError) throw new Error(countError.message);
    let priorityCounts: PriorityCounts | undefined;
    if (!prio.error && Array.isArray(prio.data)) {
      priorityCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      for (const r of prio.data as { level: number; n: number }[]) {
        if (r.level >= 1 && r.level <= 5) priorityCounts[r.level as 1] = Number(r.n) || 0;
      }
    }
    return {
      signals: (rows ?? []) as unknown as SignalRow[],
      total: count ?? 0,
      priorityCounts,
    };
  });

/** Newest signals at the chosen priority levels, across ALL active signals. */
export const listSignalsAtPriority = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        countryCode: z.string().min(2).max(16),
        levels: z.array(z.number().int().min(1).max(5)).min(1).max(5),
      })
      .parse(data),
  )
  .handler(async ({ data, context }): Promise<SignalRow[]> => {
    const { data: ids, error } = await context.supabase.rpc("narrative_signal_ids_at_priority", {
      _country_code: data.countryCode,
      _levels: data.levels,
      _limit: 200,
    });
    if (error) throw new Error(error.message);
    const idList = ((ids ?? []) as { id: string }[]).map((r) => r.id);
    if (idList.length === 0) return [];
    const { data: rows, error: rowsError } = await context.supabase
      .from("intake_items")
      .select(SIGNAL_COLUMNS)
      .in("id", idList)
      .order("created_at", { ascending: false });
    if (rowsError) throw new Error(rowsError.message);
    return (rows ?? []) as unknown as SignalRow[];
  });

/** Pinned / flagged signals (any age) plus retention status for the rail. */
export const getSignalRetention = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ countryCode: z.string().min(2).max(16) }).parse(data))
  .handler(async ({ data, context }) => {
    const [{ data: kept, error }, { data: runs }] = await Promise.all([
      context.supabase
        .from("intake_items")
        .select(SIGNAL_COLUMNS)
        .eq("scope_key", data.countryCode)
        .or("pinned_at.not.is.null,flagged_at.not.is.null")
        .order("created_at", { ascending: false })
        .limit(500),
      context.supabase
        .from("narrative_retention_runs")
        .select("removed,ran_at")
        .eq("scope_key", data.countryCode)
        .order("ran_at", { ascending: false })
        .limit(50),
    ]);
    if (error) throw new Error(error.message);
    const lastAt = runs?.[0]?.ran_at ?? null;
    const lastDay = lastAt ? lastAt.slice(0, 10) : null;
    const lastRemoved = (runs ?? [])
      .filter((r) => r.ran_at.slice(0, 10) === lastDay)
      .reduce((n, r) => n + r.removed, 0);
    return { kept: (kept ?? []) as unknown as SignalRow[], lastCleanupAt: lastAt, lastRemoved };
  });

export const toggleSignalMark = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        mark: z.enum(["pin", "flag"]),
        on: z.boolean(),
        note: z.string().max(280).optional(),
        confirmLoss: z.boolean().optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("intake_items")
      .select("id,created_at,pinned_at,flagged_at")
      .eq("id", data.id)
      .single();
    if (error || !row) throw new Error(error?.message ?? "Signal not found");
    const old = Date.now() - new Date(row.created_at).getTime() > SIGNAL_WINDOW_DAYS * 86_400_000;
    const otherKeeps = data.mark === "pin" ? !!row.flagged_at : !!row.pinned_at;
    const willExpire = !data.on && old && !otherKeeps;
    if (willExpire && !data.confirmLoss) return { ok: false as const, willExpire: true };
    const now = new Date().toISOString();
    const patch =
      data.mark === "pin"
        ? { pinned_at: data.on ? now : null, pinned_by: data.on ? context.userId : null }
        : {
            flagged_at: data.on ? now : null,
            flagged_by: data.on ? context.userId : null,
            flag_note: data.on ? (data.note?.trim() || null) : null,
          };
    const { error: upErr } = await context.supabase.from("intake_items").update(patch).eq("id", data.id);
    if (upErr) throw new Error(upErr.message);
    return { ok: true as const, willExpire };
  });

export const getSignal = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }): Promise<SignalRow> => {
    const { data: row, error } = await context.supabase
      .from("intake_items")
      .select(
        SIGNAL_COLUMNS,
      )
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);
    return row as unknown as SignalRow;
  });

// ─── Ingest / classify from a URL or free-text ──────────────────────────────

const IngestInput = z.object({
  countryCode: z.string().min(2).max(16),
  url: z.string().url().optional(),
  raw: z.string().max(6000).optional(),
  hintSectorCode: z.string().optional(),
});

type Classification = {
  scope: SignalScope;
  sector_code: string;
  severity: number;
  reach: number;
  sentiment: number;
  topic: string;
  summary: string;
  dossier_bullets: string[];
  recommendation: SignalRecommendation;
  rationale: string;
};

async function classifyWithPerplexity(input: {
  countryCode: string;
  url?: string;
  raw?: string;
  hintSectorCode?: string;
  sectorMenu: string[];
}): Promise<Classification> {
  const key = process.env.PERPLEXITY_API_KEY;
  if (!key) throw new Error("PERPLEXITY_API_KEY not configured");

  const userPrompt = [
    `Country: ${input.countryCode}`,
    input.url ? `URL: ${input.url}` : "",
    input.raw ? `Raw signal:\n${input.raw}` : "",
    `Available sector codes: ${input.sectorMenu.join(", ") || "cross"}`,
    input.hintSectorCode ? `User hint sector_code: ${input.hintSectorCode}` : "",
    "",
    "Task: Read the URL (or raw text). Return a JSON object matching the schema.",
    "- scope: local|regional|international (relative to this country).",
    "- sector_code: pick the single best code from the available list; use 'cross' if none fit.",
    "- severity 1-5, reach 1-5, sentiment -2..+2 (negative → adverse to the country's interests).",
    "- topic: ≤ 90 chars headline for a PM's morning brief.",
    "- summary: 2 sentences.",
    "- dossier_bullets: 4 crisp bullets — what happened, why now, who's affected, likely blowback.",
    "- recommendation: lead | amplify | counter | monitor | ignore (McKinsey framing).",
    "- rationale: 1 sentence justifying the recommendation.",
  ]
    .filter(Boolean)
    .join("\n");

  const schema = {
    type: "object",
    properties: {
      scope: { type: "string" },
      sector_code: { type: "string" },
      severity: { type: "number" },
      reach: { type: "number" },
      sentiment: { type: "number" },
      topic: { type: "string" },
      summary: { type: "string" },
      dossier_bullets: { type: "array", items: { type: "string" } },
      recommendation: { type: "string" },
      rationale: { type: "string" },
    },
    required: [
      "scope",
      "sector_code",
      "severity",
      "reach",
      "sentiment",
      "topic",
      "summary",
      "dossier_bullets",
      "recommendation",
      "rationale",
    ],
  };

  const res = await perplexityFetch({
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "sonar-pro",
      messages: [
        {
          role: "system",
          content:
            "You are a McKinsey-grade GDP-sector narrative analyst. Return strict JSON, no prose.",
        },
        { role: "user", content: userPrompt },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: "signal_classification", schema },
      },
      temperature: 0.2,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    if (res.status === 401 && body.includes("insufficient_quota")) {
      throw new Error(
        "Perplexity API credits exhausted. Buy credits at https://console.perplexity.ai.",
      );
    }
    throw new Error(`Perplexity classify failed [${res.status}]: ${body}`);
  }
  const j = await res.json();
  const content: string = j?.choices?.[0]?.message?.content ?? "";
  const citations: string[] = Array.isArray(j?.citations) ? j.citations : [];
  let parsed: Classification;
  try {
    parsed = JSON.parse(content);
  } catch {
    const m = content.match(/\{[\s\S]*\}/);
    if (!m) throw new Error("Classifier returned no JSON.");
    parsed = JSON.parse(m[0]);
  }
  (parsed as unknown as { citations?: string[] }).citations = citations;
  return parsed;
}

export const ingestSignalFromUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => IngestInput.parse(data))
  .handler(async ({ data, context }) => {
    if (!data.url && !data.raw) throw new Error("Provide a URL or raw text.");

    const { data: sectors } = await context.supabase
      .from("country_sectors")
      .select("sector_code")
      .eq("country_code", data.countryCode);
    const sectorMenu = (sectors ?? []).map((r) => r.sector_code as string);

    const c = await classifyWithPerplexity({
      countryCode: data.countryCode,
      url: data.url,
      raw: data.raw,
      hintSectorCode: data.hintSectorCode,
      sectorMenu,
    });

    const cits = (c as unknown as { citations?: string[] }).citations ?? [];

    const { data: row, error } = await context.supabase
      .from("intake_items")
      .insert({
        scope_key: data.countryCode,
        sector_code: c.sector_code || "cross",
        topic: c.topic.slice(0, 240),
        summary: c.summary,
        url: data.url ?? null,
        proposed_weight: Math.max(1, Math.min(5, Math.round((c.severity + c.reach) / 2))),
        scope: c.scope,
        severity: Math.max(1, Math.min(5, c.severity)),
        reach: Math.max(1, Math.min(5, c.reach)),
        sentiment: Math.max(-2, Math.min(2, c.sentiment)),
        recommendation: c.recommendation,
        metadata: {
          dossier_bullets: c.dossier_bullets,
          rationale: c.rationale,
          citations: cits,
          ingested_at: new Date().toISOString(),
        } as unknown as NonNullable<Json>,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id };
  });

// ─── Deep-research redrive (enrich an existing signal) ──────────────────────

export const redriveSignal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: row } = await context.supabase
      .from("intake_items")
      .select("id,scope_key,sector_code,topic,summary,url")
      .eq("id", data.id)
      .single();
    if (!row) throw new Error("Signal not found.");

    const { data: sectors } = await context.supabase
      .from("country_sectors")
      .select("sector_code")
      .eq("country_code", row.scope_key);
    const sectorMenu = (sectors ?? []).map((r) => r.sector_code as string);

    const c = await classifyWithPerplexity({
      countryCode: row.scope_key,
      url: row.url ?? undefined,
      raw: `${row.topic}\n\n${row.summary ?? ""}`,
      hintSectorCode: row.sector_code,
      sectorMenu,
    });
    const cits = (c as unknown as { citations?: string[] }).citations ?? [];

    const { error } = await context.supabase
      .from("intake_items")
      .update({
        topic: c.topic.slice(0, 240),
        summary: c.summary,
        scope: c.scope,
        severity: c.severity,
        reach: c.reach,
        sentiment: c.sentiment,
        recommendation: c.recommendation,
        sector_code: c.sector_code || row.sector_code,
        metadata: {
          dossier_bullets: c.dossier_bullets,
          rationale: c.rationale,
          citations: cits,
          redriven_at: new Date().toISOString(),
        } as unknown as NonNullable<Json>,
      })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ─── Strategy draft (7-part, grounded) ──────────────────────────────────────

export const generateStrategyDraft = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ signalId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: sig } = await context.supabase
      .from("intake_items")
      .select("scope_key,sector_code,topic,summary,url,recommendation,metadata")
      .eq("id", data.signalId)
      .single();
    if (!sig) throw new Error("Signal not found.");

    const key = process.env.PERPLEXITY_API_KEY;
    if (!key) throw new Error("PERPLEXITY_API_KEY not configured");

    const prompt = [
      `Country: ${sig.scope_key} · Sector: ${sig.sector_code}`,
      `Signal: ${sig.topic}`,
      `Summary: ${sig.summary ?? ""}`,
      sig.url ? `Source URL: ${sig.url}` : "",
      `Recommended posture: ${sig.recommendation ?? "monitor"}`,
      "",
      "Draft a McKinsey Pyramid / SCQA 7-part strategy statement for the PM's press office.",
      "Every claim must be grounded in the country's actual economy — cite web sources.",
      "Keep each field 1-3 tight sentences. Return JSON only.",
    ]
      .filter(Boolean)
      .join("\n");

    const schema = {
      type: "object",
      properties: {
        title: { type: "string" },
        situation: { type: "string" },
        complication: { type: "string" },
        question: { type: "string" },
        answer: { type: "string" },
        grounds: { type: "string" },
        warrant: { type: "string" },
        call: { type: "string" },
        talking_points: { type: "array", items: { type: "string" } },
        risks: { type: "array", items: { type: "string" } },
      },
      required: [
        "title",
        "situation",
        "complication",
        "question",
        "answer",
        "grounds",
        "warrant",
        "call",
        "talking_points",
        "risks",
      ],
    };

    const res = await perplexityFetch({
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "sonar-reasoning-pro",
        messages: [
          {
            role: "system",
            content:
              "You are the Prime Minister's chief communications strategist. McKinsey tone. Return strict JSON.",
          },
          { role: "user", content: prompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: "strategy_seven_part", schema },
        },
        temperature: 0.3,
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      if (res.status === 401 && body.includes("insufficient_quota")) {
        throw new Error(
          "Perplexity API credits exhausted. Buy credits at https://console.perplexity.ai.",
        );
      }
      throw new Error(`Perplexity strategy failed [${res.status}]: ${body}`);
    }
    const j = await res.json();
    const content: string = j?.choices?.[0]?.message?.content ?? "";
    const citations: string[] = Array.isArray(j?.citations) ? j.citations : [];
    let parsed: {
      title: string;
      situation: string;
      complication: string;
      question: string;
      answer: string;
      grounds: string;
      warrant: string;
      call: string;
      talking_points: string[];
      risks: string[];
    };
    try {
      parsed = JSON.parse(content);
    } catch {
      const m = content.match(/\{[\s\S]*\}/);
      if (!m) throw new Error("Strategy model returned no JSON.");
      parsed = JSON.parse(m[0]);
    }

    const { data: row, error } = await context.supabase
      .from("strategy_statements")
      .insert({
        scope_key: sig.scope_key,
        sector_code: sig.sector_code,
        title: parsed.title.slice(0, 240),
        seven_part: {
          situation: parsed.situation,
          complication: parsed.complication,
          question: parsed.question,
          answer: parsed.answer,
          grounds: parsed.grounds,
          warrant: parsed.warrant,
          call: parsed.call,
          talking_points: parsed.talking_points,
          risks: parsed.risks,
        } as unknown as NonNullable<Json>,
        sources: citations.map((u, i) => ({ label: `Source ${i + 1}`, ref: u })) as unknown as NonNullable<Json>,
        status: "draft",
        version: 1,
        created_by: context.userId,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);

    // lineage
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("narrative_lineage").insert({
      signal_id: data.signalId,
      artifact_type: "strategy",
      artifact_id: row.id,
      scope_key: sig.scope_key,
      sector_code: sig.sector_code,
      created_by: context.userId,
    });

    await context.supabase
      .from("intake_items")
      .update({ state: "accepted" })
      .eq("id", data.signalId);

    return { id: row.id };
  });

// ─── Channel draft (press release, X, PM statement, memo, radio, op-ed) ────

const CHANNEL_SPECS: Record<string, { kind: string; audience: string; instructions: string }> = {
  press_release: {
    kind: "press_release",
    audience: "National + international media",
    instructions: "One-page press release, dateline, quote from PM, boilerplate.",
  },
  pm_statement: {
    kind: "speech",
    audience: "General public",
    instructions: "PM's spoken statement, ≤ 240 words, first-person, calm and confident.",
  },
  x_thread: {
    kind: "social",
    audience: "Digital-native public",
    instructions: "Numbered thread of 5 posts, each ≤ 260 chars, plain text.",
  },
  linkedin: {
    kind: "social",
    audience: "Investors + regional leaders",
    instructions: "Single LinkedIn post, ≤ 220 words, professional tone, one call to action.",
  },
  cabinet_memo: {
    kind: "memo",
    audience: "Cabinet + senior officials",
    instructions: "Confidential memo — situation, decision needed, options, recommendation.",
  },
  radio_60: {
    kind: "speech",
    audience: "Local radio listeners",
    instructions: "60-second radio script, conversational, one big idea.",
  },
  op_ed_lede: {
    kind: "op_ed",
    audience: "Regional broadsheet",
    instructions: "First 200 words of an op-ed under the PM's byline — hook + thesis.",
  },
};

export const generateChannelDraft = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        strategyId: z.string().uuid(),
        signalId: z.string().uuid().optional(),
        channel: z.enum([
          "press_release",
          "pm_statement",
          "x_thread",
          "linkedin",
          "cabinet_memo",
          "radio_60",
          "op_ed_lede",
        ]),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { data: strat } = await context.supabase
      .from("strategy_statements")
      .select("id,scope_key,sector_code,title,seven_part,sources")
      .eq("id", data.strategyId)
      .single();
    if (!strat) throw new Error("Strategy not found.");

    const spec = CHANNEL_SPECS[data.channel];
    const seven = strat.seven_part as Record<string, unknown>;
    const key = process.env.PERPLEXITY_API_KEY;
    if (!key) throw new Error("PERPLEXITY_API_KEY not configured");

    const prompt = [
      `Country: ${strat.scope_key} · Sector: ${strat.sector_code}`,
      `Strategy title: ${strat.title}`,
      `Seven-part frame:\n${JSON.stringify(seven, null, 2)}`,
      "",
      `Channel: ${data.channel}`,
      `Audience: ${spec.audience}`,
      `Instructions: ${spec.instructions}`,
      "",
      "Write the artifact as plain markdown. Do not include commentary. Ground in the strategy — no invented figures.",
    ].join("\n");

    const res = await perplexityFetch({
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "sonar-pro",
        messages: [
          {
            role: "system",
            content: "You are the PM's senior speechwriter. Deliver publishable copy.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.4,
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Perplexity channel draft failed [${res.status}]: ${body}`);
    }
    const j = await res.json();
    const body: string = j?.choices?.[0]?.message?.content ?? "";

    const CHANNEL_LABELS: Record<string, string> = {
      press_release: "Press release",
      pm_statement: "PM statement",
      x_thread: "X thread",
      linkedin: "LinkedIn post",
      cabinet_memo: "Cabinet memo",
      radio_60: "Radio 60s",
      op_ed_lede: "Op-ed lede",
    };
    const stratTitle = (strat.title ?? "").trim();
    const channelLabel = CHANNEL_LABELS[data.channel] ?? data.channel;
    const autoTitle = (
      stratTitle ? `${stratTitle} — ${channelLabel}` : `${channelLabel} draft`
    ).slice(0, 140);

    const { data: existing } = await context.supabase
      .from("comms_artifacts")
      .select("id")
      .eq("strategy_id", strat.id)
      .eq("channel", data.channel)
      .is("deleted_at", null)
      .maybeSingle();

    let row: { id: string };
    if (existing) {
      const { data: updated, error } = await context.supabase
        .from("comms_artifacts")
        .update({
          body,
          title: autoTitle,
          audience: spec.audience,
          kind: spec.kind,
          signal_id: data.signalId ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id)
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      row = updated;
    } else {
      const { data: inserted, error } = await context.supabase
        .from("comms_artifacts")
        .insert({
          scope_key: strat.scope_key,
          strategy_id: strat.id,
          signal_id: data.signalId ?? null,
          kind: spec.kind,
          audience: spec.audience,
          channel: data.channel,
          body,
          title: autoTitle,
          draft_state: "draft",
          created_by: context.userId,
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      row = inserted;
    }

    if (data.signalId) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("narrative_lineage").insert({
        signal_id: data.signalId,
        artifact_type: "comms",
        artifact_id: row.id,
        scope_key: strat.scope_key,
        sector_code: strat.sector_code,
        created_by: context.userId,
      });
    }

    return { id: row.id };
  });

// ─── Publish (mark released + record URL) ───────────────────────────────────

export const publishArtifact = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ id: z.string().uuid(), publishedUrl: z.string().url().optional() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("comms_artifacts")
      .update({
        draft_state: "released",
        released_at: new Date().toISOString(),
        published_at: new Date().toISOString(),
        published_url: data.publishedUrl ?? null,
      })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ─── Artifacts for a signal ─────────────────────────────────────────────────

export const listArtifactsForSignal = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ signalId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: lineage } = await context.supabase
      .from("narrative_lineage")
      .select("artifact_type,artifact_id,created_at")
      .eq("signal_id", data.signalId);

    const stratIds = (lineage ?? [])
      .filter((l) => l.artifact_type === "strategy")
      .map((l) => l.artifact_id);
    const commsIds = (lineage ?? [])
      .filter((l) => l.artifact_type === "comms")
      .map((l) => l.artifact_id);

    const [{ data: strategies }, { data: comms }] = await Promise.all([
      stratIds.length
        ? context.supabase
            .from("strategy_statements")
            .select("id,title,status,version,updated_at")
            .in("id", stratIds)
        : Promise.resolve({
            data: [] as Array<{
              id: string;
              title: string;
              status: string;
              version: number;
              updated_at: string;
            }>,
          }),
      commsIds.length
        ? context.supabase
            .from("comms_artifacts")
            .select("id,channel,kind,audience,draft_state,released_at,published_url,updated_at")
            .in("id", commsIds)
        : Promise.resolve({
            data: [] as Array<{
              id: string;
              channel: string | null;
              kind: string;
              audience: string;
              draft_state: string;
              released_at: string | null;
              published_url: string | null;
              updated_at: string;
            }>,
          }),
    ]);

    return { strategies: strategies ?? [], comms: comms ?? [] };
  });
