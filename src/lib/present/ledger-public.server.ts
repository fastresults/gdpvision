import { getRequestHeader } from "@tanstack/react-start/server";
import { getBriefingViewerPass, hashBriefingToken } from "@/lib/briefing-links/session.server";
import {
  briefingAccessDeniedMessage,
  briefingAskLimitMessage,
  evaluateBriefingLink,
  hasBriefingAsksLeft,
  parseProposalSlot,
  type BriefingLinkDenyReason,
  type ProposalSlot,
} from "@/lib/briefing-links/rules";
import type { InstanceOverview, LedgerAnswer, FigureCitation } from "@/lib/ledger.functions";
import type { VizOverview, SectorTile, MacroKpi, SectorKpiPoint } from "@/lib/country-viz/viz.functions";
import type { CapitalFlowsOverview, FlowNode, FlowValue } from "@/lib/country-viz/flows.functions";

const BRIEFING_COUNTRY_CODE = "ATG";
const DEFAULT_ASK_LIMIT = 50;

const HEADLINE_KPIS = [
  "gdp_nominal_usd_m",
  "gdp_real_growth_pct",
  "debt_to_gdp",
  "fiscal_balance_pct_gdp",
  "cpi_inflation_pct",
  "unemployment_pct",
];

const SECTOR_KPI_HINTS: Record<string, string[]> = {
  tourism: ["visitor", "arrival", "stayover", "cruise", "hotel", "tourism"],
  financial: ["bank", "credit", "deposit", "financial", "cbi"],
  construction: ["construct", "building", "permit", "housing"],
  agriculture: ["agri", "fish", "food", "crop"],
  manufacturing: ["manufactur", "industrial"],
  energy: ["energy", "electric", "renewable", "solar", "fuel"],
  transport: ["port", "airport", "cargo", "transport", "shipping"],
  ict: ["internet", "broadband", "telecom", "digital", "ict"],
  public_admin: ["fiscal", "revenue", "expenditure", "debt", "tax"],
  trade: ["export", "import", "trade", "retail", "wholesale"],
  real_estate: ["real_estate", "property", "housing"],
  creative: ["creative", "culture", "film", "music"],
};

function matchSectorKpi(sectorCode: string, kpiCode: string, label: string): boolean {
  const hints = SECTOR_KPI_HINTS[sectorCode] ?? [sectorCode];
  const hay = `${kpiCode} ${label}`.toLowerCase();
  return hints.some((h) => hay.includes(h));
}

export type BriefingAccess =
  | { kind: "briefing"; linkId: string; proposalSlot: ProposalSlot }
  | { kind: "admin"; userId: string };

export async function requireBriefingOrAdminAccess(optionalToken?: string): Promise<BriefingAccess> {
  const pass = await getBriefingViewerPass();
  if (pass) {
    return { kind: "briefing", linkId: pass.linkId, proposalSlot: pass.proposalSlot };
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  let denied: BriefingLinkDenyReason = "invalid";

  if (optionalToken && optionalToken.trim().length >= 6) {
    const tokenHash = await hashBriefingToken(optionalToken);
    const { data: row } = await supabaseAdmin
      .from("briefing_links")
      .select("id,expires_at,revoked_at,proposal_slot")
      .eq("token_hash", tokenHash)
      .maybeSingle();
    const check = evaluateBriefingLink(row);
    if (row && check.ok) {
      return {
        kind: "briefing",
        linkId: row.id,
        proposalSlot: parseProposalSlot(row.proposal_slot, 1),
      };
    }
    if (!check.ok) denied = check.reason;
  }

  const authHeader = getRequestHeader("authorization");
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const jwt = authHeader.slice(7).trim();
    if (jwt) {
      const { data: userRes } = await supabaseAdmin.auth.getUser(jwt);
      const userId = userRes.user?.id;
      if (userId) {
        const { data: isAdmin } = await supabaseAdmin.rpc("has_role", {
          _user_id: userId,
          _role: "admin",
        });
        if (isAdmin) return { kind: "admin", userId };
        const { data: hasCountry } = await supabaseAdmin.rpc("has_country_access", {
          _user_id: userId,
          _country_code: BRIEFING_COUNTRY_CODE,
        });
        if (hasCountry) return { kind: "admin", userId };
      }
    }
  }

  throw new Error(briefingAccessDeniedMessage(denied));
}

/**
 * Runs one AI request (a question or a drafted document) against a client link's
 * question limit. The question is reserved with a compare-and-swap so two requests
 * sent together cannot share one slot, and it is handed back when the request fails,
 * so a visitor is only charged for answers they actually received.
 */
export async function withBriefingAskQuota<T>(access: BriefingAccess, run: () => Promise<T>): Promise<T> {
  if (access.kind !== "briefing") return run();
  await reserveBriefingAsk(access.linkId, access.proposalSlot);
  try {
    return await run();
  } catch (err) {
    await refundBriefingAsk(access.linkId);
    throw err;
  }
}

const QUOTA_ATTEMPTS = 5;

async function reserveBriefingAsk(linkId: string, proposalSlot: ProposalSlot): Promise<void> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: proposal } = await supabaseAdmin
    .from("briefing_proposals")
    .select("ask_limit")
    .eq("slot", proposalSlot)
    .maybeSingle();
  const limit = proposal?.ask_limit ?? DEFAULT_ASK_LIMIT;

  for (let attempt = 0; attempt < QUOTA_ATTEMPTS; attempt++) {
    const { data: link } = await supabaseAdmin
      .from("briefing_links")
      .select("ask_count")
      .eq("id", linkId)
      .maybeSingle();
    const used = link?.ask_count ?? 0;
    if (!hasBriefingAsksLeft(used, limit)) throw new Error(briefingAskLimitMessage(limit));
    const { data: updated, error } = await supabaseAdmin
      .from("briefing_links")
      .update({ ask_count: used + 1 })
      .eq("id", linkId)
      .eq("ask_count", used)
      .select("id");
    if (error) throw new Error("Ask the Ledger is unavailable right now — please try again shortly.");
    if (updated && updated.length > 0) return;
  }
  throw new Error("Ask the Ledger is busy — please try again shortly.");
}

async function refundBriefingAsk(linkId: string): Promise<void> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    for (let attempt = 0; attempt < QUOTA_ATTEMPTS; attempt++) {
      const { data: link } = await supabaseAdmin
        .from("briefing_links")
        .select("ask_count")
        .eq("id", linkId)
        .maybeSingle();
      const used = link?.ask_count ?? 0;
      if (used <= 0) return;
      const { data: updated } = await supabaseAdmin
        .from("briefing_links")
        .update({ ask_count: used - 1 })
        .eq("id", linkId)
        .eq("ask_count", used)
        .select("id");
      if (updated && updated.length > 0) return;
    }
  } catch {
    // Best effort: a missed refund only costs the visitor one question.
  }
}

export const BRIEFING_COUNTRY_NAME = "Antigua & Barbuda";

export async function loadAtgInstanceOverview(): Promise<InstanceOverview> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [{ data: country, error: countryErr }, { data: comp, error: compErr }, { data: exp }] =
    await Promise.all([
      supabaseAdmin
        .from("countries")
        .select("code,name,currency,fiscal_year_start_month,is_cbi_state,country_pack")
        .eq("code", BRIEFING_COUNTRY_CODE)
        .maybeSingle(),
      supabaseAdmin
        .from("country_sectors")
        .select("sector_code,share_pct,confidence_grade")
        .eq("country_code", BRIEFING_COUNTRY_CODE),
      supabaseAdmin
        .from("exposure_index")
        .select("period,value,confidence_grade")
        .eq("country_code", BRIEFING_COUNTRY_CODE)
        .order("period", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  if (countryErr) throw new Error(countryErr.message);
  if (compErr) throw new Error(compErr.message);
  if (!country) throw new Error("Country ATG not found");

  return {
    country: {
      code: country.code,
      name: country.name,
      currency: country.currency,
      fiscalYearStartMonth: country.fiscal_year_start_month,
      isCbiState: country.is_cbi_state,
      countryPack: (country.country_pack ?? {}) as InstanceOverview["country"]["countryPack"],
    },
    composition: (comp ?? []).map((row) => ({
      sector_code: row.sector_code,
      share_pct: Number(row.share_pct),
      confidence_grade: row.confidence_grade,
    })),
    exposureIndex: exp
      ? { period: exp.period, value: Number(exp.value), confidence_grade: exp.confidence_grade }
      : null,
  };
}

export async function loadAtgVizOverview(): Promise<VizOverview> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const cc = BRIEFING_COUNTRY_CODE;
  const [
    { data: country },
    { data: sectorsReg },
    { data: countrySectors },
    { data: kpis },
    { data: ministries },
    { data: ministryProfiles },
  ] = await Promise.all([
    supabaseAdmin.from("countries").select("code, name").eq("code", cc).maybeSingle(),
    supabaseAdmin.from("sectors").select("code, label, hue_token, sort_order").order("sort_order"),
    supabaseAdmin.from("country_sectors").select("*").eq("country_code", cc),
    supabaseAdmin
      .from("country_kpis")
      .select("id, kpi_code, label, unit, latest_value, latest_period, target, direction, category, freshness_status, provenance, updated_at")
      .eq("country_code", cc),
    supabaseAdmin.from("ministries").select("id, slug, name, sort_order").eq("country_code", cc).order("sort_order"),
    supabaseAdmin.from("ministry_profiles").select("ministry_slug, minister").eq("country_code", cc),
  ]);

  const ministryIds = (ministries ?? []).map((m) => m.id);
  const ministrySectors = ministryIds.length
    ? (await supabaseAdmin.from("ministry_sectors").select("ministry_id, sector_code, weight").in("ministry_id", ministryIds)).data ?? []
    : [];

  const regByCode = new Map<string, { label: string; hue_token: string }>();
  for (const s of sectorsReg ?? []) regByCode.set(s.code, { label: s.label, hue_token: s.hue_token });

  const minProfBySlug = new Map<string, string | null>();
  for (const p of ministryProfiles ?? []) minProfBySlug.set(p.ministry_slug, p.minister ?? null);

  const ministryById = new Map<string, { slug: string; name: string; minister: string | null }>();
  for (const m of ministries ?? []) {
    ministryById.set(m.id, { slug: m.slug, name: m.name, minister: minProfBySlug.get(m.slug) ?? null });
  }

  const sectorTiles: SectorTile[] = (countrySectors ?? [])
    .map((cs) => {
      const reg = regByCode.get(cs.sector_code);
      const minList = ministrySectors
        .filter((ms) => ms.sector_code === cs.sector_code)
        .map((ms) => {
          const m = ministryById.get(ms.ministry_id);
          return {
            ministry_slug: m?.slug ?? "",
            ministry_name: m?.name ?? "Unknown ministry",
            minister: m?.minister ?? null,
            weight: Number(ms.weight ?? 1),
          };
        })
        .sort((a, b) => b.weight - a.weight);
      return {
        code: cs.sector_code,
        label: reg?.label ?? cs.sector_code,
        hue_token: reg?.hue_token ?? "sector-default",
        share_pct: Number(cs.share_pct ?? 0),
        confidence_grade: cs.confidence_grade ?? "C",
        ministers: minList,
      };
    })
    .sort((a, b) => b.share_pct - a.share_pct);

  const allKpis: MacroKpi[] = (kpis ?? []).map((k) => ({
    kpi_code: k.kpi_code,
    label: k.label,
    unit: k.unit,
    latest_value: k.latest_value == null ? null : Number(k.latest_value),
    latest_period: k.latest_period ?? null,
    target: k.target == null ? null : Number(k.target),
    direction: k.direction ?? "higher_is_better",
    category: k.category ?? null,
    freshness_status: k.freshness_status ?? "unknown",
    provenance: k.provenance ?? "unknown",
  }));

  const macro = HEADLINE_KPIS.map((code) => allKpis.find((k) => k.kpi_code === code)).filter(
    (k): k is MacroKpi => !!k,
  );

  const macroKpiIds = (kpis ?? []).filter((k) => HEADLINE_KPIS.includes(k.kpi_code)).map((k) => k.id);
  const sectorKpiPick: Array<{ sector: string; id: string; code: string; unit: string; label: string; target: number | null; latest: number | null }> = [];
  for (const s of sectorTiles) {
    const match = (kpis ?? []).find((k) => matchSectorKpi(s.code, k.kpi_code, k.label));
    if (match) {
      sectorKpiPick.push({
        sector: s.code,
        id: match.id,
        code: match.kpi_code,
        unit: match.unit,
        label: match.label,
        target: match.target == null ? null : Number(match.target),
        latest: match.latest_value == null ? null : Number(match.latest_value),
      });
    }
  }
  const allInterestIds = Array.from(new Set([...macroKpiIds, ...sectorKpiPick.map((s) => s.id)]));
  const pointsByKpi = new Map<string, SectorKpiPoint[]>();
  if (allInterestIds.length) {
    const { data: pts } = await supabaseAdmin
      .from("country_kpi_points")
      .select("country_kpi_id, period, value")
      .in("country_kpi_id", allInterestIds)
      .order("period", { ascending: true });
    for (const p of pts ?? []) {
      const arr = pointsByKpi.get(p.country_kpi_id) ?? [];
      arr.push({ period: p.period, value: Number(p.value) });
      pointsByKpi.set(p.country_kpi_id, arr);
    }
  }

  const sectorKpiSeries = sectorKpiPick.map((s) => ({
    sector_code: s.sector,
    kpi_code: s.code,
    unit: s.unit,
    label: s.label,
    points: pointsByKpi.get(s.id) ?? [],
    latest: s.latest,
    target: s.target,
  }));

  const fiscalDebtId = (kpis ?? []).find((k) => k.kpi_code === "debt_to_gdp")?.id;
  const fiscalBalId = (kpis ?? []).find((k) => k.kpi_code === "fiscal_balance_pct_gdp")?.id;

  return {
    country: country ?? null,
    updated_at: new Date().toISOString(),
    sectors: sectorTiles,
    macro,
    allKpis,
    ministries: (ministries ?? []).map((m) => ({
      slug: m.slug,
      name: m.name,
      minister: minProfBySlug.get(m.slug) ?? null,
    })),
    ministrySectorMatrix: ministrySectors
      .map((ms) => ({
        ministry_slug: ministryById.get(ms.ministry_id)?.slug ?? "",
        sector_code: ms.sector_code,
        weight: Number(ms.weight ?? 1),
      }))
      .filter((r) => r.ministry_slug),
    sectorKpiSeries,
    fiscalSeries: {
      debtToGdp: fiscalDebtId ? pointsByKpi.get(fiscalDebtId) ?? [] : [],
      fiscalBalance: fiscalBalId ? pointsByKpi.get(fiscalBalId) ?? [] : [],
    },
    diagnostics: {
      hasSectors: sectorTiles.length > 0,
      hasKpis: allKpis.length > 0,
      hasMinistries: (ministries ?? []).length > 0,
      hasMinistrySectors: ministrySectors.length > 0,
      missing: [],
    },
  };
}

export async function loadAtgSectorEvidence(sectorCode: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [{ data: dossiers }, { data: memory }] = await Promise.all([
    supabaseAdmin
      .from("sector_dossiers")
      .select("kind, payload, citations, updated_at")
      .eq("country_code", BRIEFING_COUNTRY_CODE)
      .eq("sector_code", sectorCode)
      .order("updated_at", { ascending: false }),
    supabaseAdmin
      .from("memory_objects")
      .select("kind, title, content, scope_key, updated_at")
      .ilike("scope_key", `country:${BRIEFING_COUNTRY_CODE}%`)
      .ilike("content", `%${sectorCode}%`)
      .limit(8),
  ]);
  return { dossiers: dossiers ?? [], memory: memory ?? [] };
}

export async function loadAtgCapitalFlows(requestedPeriod?: string): Promise<CapitalFlowsOverview> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const cc = BRIEFING_COUNTRY_CODE;
  const [{ data: country }, { data: registry }, { data: allValues }] = await Promise.all([
    supabaseAdmin.from("countries").select("code, name").eq("code", cc).maybeSingle(),
    supabaseAdmin.from("capital_flow_nodes").select("*").order("sort_order"),
    supabaseAdmin
      .from("country_capital_flows")
      .select("node_key, period, value_usd_m, method, confidence_grade, notes, citations, updated_at")
      .eq("country_code", cc)
      .order("period", { ascending: false }),
  ]);

  const nodes: FlowNode[] = (registry ?? []).map((r) => ({
    node_key: r.node_key,
    label: r.label,
    side: r.side as FlowNode["side"],
    sort_order: r.sort_order,
    hue_token: r.hue_token ?? null,
    sector_code: r.sector_code ?? null,
    preferred_sources: Array.isArray(r.preferred_sources) ? (r.preferred_sources as string[]) : [],
  }));

  const availablePeriods = Array.from(new Set((allValues ?? []).map((v) => v.period))).sort((a, b) =>
    b.localeCompare(a),
  );
  const period =
    requestedPeriod && availablePeriods.includes(requestedPeriod)
      ? requestedPeriod
      : availablePeriods[0] ?? null;

  const values: FlowValue[] = period
    ? (allValues ?? [])
        .filter((v) => v.period === period)
        .map((v) => ({
          node_key: v.node_key,
          period: v.period,
          value_usd_m: Number(v.value_usd_m),
          method: v.method,
          confidence_grade: v.confidence_grade,
          notes: v.notes ?? null,
          citations: Array.isArray(v.citations) ? (v.citations as FlowValue["citations"]) : [],
          updated_at: v.updated_at,
        }))
    : [];

  const sideOf = new Map(nodes.map((n) => [n.node_key, n.side]));
  let sumIn = 0;
  let sumOut = 0;
  const residualNodeKeys = new Set(["RECONCILIATION_RESIDUAL", "RECONCILIATION_INFLOW_RESIDUAL"]);
  for (const v of values) {
    const s = sideOf.get(v.node_key);
    if (s === "input") sumIn += v.value_usd_m;
    else if (s === "output") sumOut += v.value_usd_m;
  }
  const residual = sumIn - sumOut;
  const residual_pct = sumIn > 0 ? Math.abs(residual) / sumIn : 0;
  const presentKeys = new Set(values.map((v) => v.node_key));
  const missingNodes = nodes
    .filter((n) => !residualNodeKeys.has(n.node_key) && !presentKeys.has(n.node_key))
    .map((n) => n.label);
  const lowConfidence = values.filter((v) => v.confidence_grade === "C").map((v) => v.node_key);
  const latestUpdate = values.reduce((max, v) => (v.updated_at > max ? v.updated_at : max), "");
  const staleUpdate = latestUpdate
    ? Date.now() - new Date(latestUpdate).getTime() > 365 * 24 * 3600 * 1000
    : false;

  return {
    country: country ?? null,
    period,
    availablePeriods,
    nodes,
    values,
    totals: { inputs: sumIn, outputs: sumOut, residual, residual_pct },
    diagnostics: {
      hasData: values.length > 0,
      missingNodes,
      lowConfidence,
      staleUpdate,
      reconciliationWarn: residual_pct > 0.1,
    },
  };
}

export async function runAtgAskTheLedger(question: string, sectorCode?: string): Promise<LedgerAnswer> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new Error("AI gateway unavailable.");

  const cc = BRIEFING_COUNTRY_CODE;
  const tokens = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3)
    .slice(0, 6);

  const [{ data: sectors }, { data: kpis }, { data: sources }] = await Promise.all([
    supabaseAdmin
      .from("country_sectors")
      .select("sector_code, share_pct, confidence_grade")
      .eq("country_code", cc)
      .order("share_pct", { ascending: false }),
    supabaseAdmin
      .from("country_kpis")
      .select("kpi_code, label, unit, latest_value, latest_period, provenance")
      .eq("country_code", cc)
      .limit(40),
    supabaseAdmin
      .from("country_sources")
      .select("id, title, url, org")
      .eq("country_code", cc)
      .limit(15),
  ]);

  let chunkHits: Array<{ content: string; title: string; url: string | null; org: string | null }> = [];
  if (tokens.length > 0) {
    const orFilter = tokens.map((t) => `content.ilike.%${t.replace(/[%_]/g, "")}%`).join(",");
    const { data: rows } = await supabaseAdmin
      .from("country_source_chunks")
      .select("content, country_source_documents!inner(title, country_sources!inner(url, title, org))")
      .eq("country_code", cc)
      .or(orFilter)
      .limit(10);
    chunkHits = (rows ?? []).map((r: any) => ({
      content: String(r.content ?? "").slice(0, 500),
      title: r.country_source_documents?.country_sources?.title ?? r.country_source_documents?.title ?? "National corpus",
      url: r.country_source_documents?.country_sources?.url ?? null,
      org: r.country_source_documents?.country_sources?.org ?? null,
    }));
  }

  const citations: FigureCitation[] = [];
  const seenUrl = new Set<string>();
  const addCitation = (title: string, url: string | null, org: string | null): number => {
    const k = url ?? title;
    const existing = citations.findIndex((c) => (c.url ?? c.title) === k);
    if (existing >= 0) return citations[existing]!.n;
    seenUrl.add(k);
    const n = citations.length + 1;
    citations.push({ n, kind: "chunk", source_id: null, title, url, org, excerpt: "" });
    return n;
  };

  const chunkContext = chunkHits
    .map((h) => `[${addCitation(h.title, h.url, h.org)}] ${h.content}`)
    .join("\n\n");

  const sectorContext = (sectors ?? [])
    .map((s) => `${s.sector_code}: ${s.share_pct}% (grade ${s.confidence_grade ?? "C"})`)
    .join(", ");

  const kpiContext = (kpis ?? [])
    .filter((k) => k.latest_value != null)
    .map((k) => `${k.label} (${k.kpi_code}): ${k.latest_value} ${k.unit ?? ""} [${k.latest_period ?? "latest"}]`)
    .join("\n");

  if (citations.length === 0) {
    for (const s of (sources ?? []).slice(0, 5)) {
      addCitation(s.title ?? "National source", s.url ?? null, s.org ?? null);
    }
  }

  const systemPrompt = [
    "You are Ask the Ledger for Antigua & Barbuda (ATG) inside GDPVision.",
    "Answer concisely, accurately, and in plain executive language using the provided Second Brain corpus and ledger figures.",
    "Cite sources inline using [N] matching the numbered citations provided. Never fabricate figures; if evidence is thin, say so.",
    "Return JSON with keys: direct_answer (string), key_evidence (string[]), caveats (string[]), confidence ('high'|'medium'|'low').",
  ].join(" ");

  const userPrompt = [
    `Question: ${question}`,
    sectorCode ? `Focused sector: ${sectorCode}` : "",
    `\nGDP Sector Shares:\n${sectorContext || "None"}`,
    `\nMacro & Sector KPIs:\n${kpiContext || "None"}`,
    chunkContext ? `\nCorpus Excerpts:\n${chunkContext}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-3.8-flash",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!resp.ok) {
    if (resp.status === 429) throw new Error("Ask the Ledger is busy — please try again shortly.");
    if (resp.status === 402) throw new Error("AI credits exhausted.");
    throw new Error(`Ask the Ledger failed (${resp.status}).`);
  }

  const json = (await resp.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const raw = json.choices?.[0]?.message?.content ?? "";
  let parsed: {
    direct_answer?: string;
    key_evidence?: string[];
    caveats?: string[];
    confidence?: "high" | "medium" | "low";
  } = {};
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = { direct_answer: raw || "No answer returned." };
  }

  const direct = parsed.direct_answer?.trim() || "No answer returned.";
  const keyEvidence = Array.isArray(parsed.key_evidence) ? parsed.key_evidence.map(String) : [];
  const caveats = Array.isArray(parsed.caveats) ? parsed.caveats.map(String) : [];

  return {
    answer: direct,
    citations,
    grounded: citations.length > 0,
    sources_used: {
      corpus: chunkHits.length,
      country_context: (sectors?.length ?? 0) + (kpis?.length ?? 0),
      web: 0,
    },
    structured: {
      direct_answer: direct,
      key_evidence: keyEvidence,
      caveats,
      confidence: parsed.confidence ?? (chunkHits.length > 0 ? "high" : "medium"),
    },
  };
}

export async function runAtgTranscribeAudio(base64: string, mime: string): Promise<{ text: string }> {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new Error("AI gateway unavailable.");

  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const blob = new Blob([bytes], { type: mime });

  const extMap: Record<string, string> = {
    "audio/webm": "webm",
    "audio/webm;codecs=opus": "webm",
    "audio/mp4": "mp4",
    "audio/mpeg": "mp3",
    "audio/wav": "wav",
    "audio/mp3": "mp3",
  };
  const ext = extMap[mime.split(";")[0] ?? ""] ?? "webm";

  const form = new FormData();
  form.append("model", "google/gemini-3.5-transcribe");
  form.append("file", blob, `voice.${ext}`);

  const resp = await fetch("https://ai.gateway.lovable.dev/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: form,
  });
  if (!resp.ok) {
    if (resp.status === 429) throw new Error("Transcription rate limit — try again shortly.");
    if (resp.status === 402) throw new Error("AI credits exhausted.");
    throw new Error(`Transcription failed (${resp.status}).`);
  }
  const json = (await resp.json()) as { text?: string };
  return { text: (json.text ?? "").trim() };
}