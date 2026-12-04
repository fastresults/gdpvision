// @domain office
// @tables ministries,ministry_profiles,ministry_sectors,ministry_assignments,country_sectors,country_kpis,country_kpi_points,sector_dossiers,compact_deliverables,compact_pledges,investment_projects,comms_artifacts,cabinet_agenda_items,cabinet_sessions,narrative_feed_items,peer_benchmarks
// @ui src/routes/_authenticated/console.$code.office.index.tsx; src/routes/_authenticated/console.$code.office.$ministry.tsx; src/components/office/MinisterOfficeView.tsx

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface MinisterProfileData {
  name?: string;
  party?: string;
  bio?: string;
  portrait_url?: string;
  email?: string;
  phone?: string;
  education?: string[];
  career?: string[];
}

export interface MinisterCardSummary {
  id: string;
  slug: string;
  name: string;
  ministerName: string | null;
  portraitUrl: string | null;
  party: string | null;
  mandate: string | null;
  sectorSharePct: number;
  sectorCodes: string[];
  deliverableCount: number;
}

export interface OfficeKpi {
  id: string;
  kpiCode: string;
  label: string;
  unit: string | null;
  latestValue: number | null;
  target: number | null;
  latestPeriod: string | null;
  direction: string | null;
  category: string | null;
  sourceUrl: string | null;
  rag: "green" | "amber" | "red" | "neutral";
  sparkline: Array<{ period: string; value: number }>;
}

export interface OfficeProblem {
  id: string;
  sectorCode: string;
  title: string;
  summary: string;
  evidenceCount: number;
  confidence: string | null;
}

export interface OfficeDeliverable {
  id: string;
  title: string;
  pledgeTitle: string | null;
  riskLevel: string | null;
  signedOff: boolean;
  budgetEnvelope: number | null;
  budgetCurrency: string | null;
  status: "on_track" | "at_risk" | "off_track";
}

export interface OfficeInvestment {
  id: string;
  title: string;
  sector: string | null;
  stage: string | null;
  capexUsd: number | null;
  approvalStatus: string | null;
  lenderReady: boolean;
  isSample: boolean;
}

export interface OfficeSignal {
  id: string;
  title: string;
  excerpt: string | null;
  url: string | null;
  publishedAt: string | null;
  state: string | null;
}

export interface OfficeCommsDraft {
  id: string;
  title: string | null;
  kind: string | null;
  channel: string | null;
  draftState: string | null;
  updatedAt: string;
  strategyId: string | null;
  signalId: string | null;
  audience: string | null;
  scheduledFor: string | null;
  publishedUrl: string | null;
  assignedReviewers: string[];
  body: string | null;
}

export interface OfficeCabinetItem {
  id: string;
  title: string;
  status: string | null;
  readinessScore: number | null;
  recommendation: string | null;
  sessionTitle: string | null;
  scheduledFor: string | null;
}

export interface OfficePeerBenchmark {
  id: string;
  kpiCode: string;
  peerCountry: string;
  countryValue: number | null;
  peerValue: number | null;
  gap: number | null;
}

export interface MinisterOfficePayload {
  countryCode: string;
  ministry: {
    id: string;
    slug: string;
    name: string;
    mandate: string | null;
    ministerName: string | null;
    profile: MinisterProfileData;
    programmes: string[];
    sectorCodes: string[];
    sectorSharePct: number;
  };
  brief: {
    urgentCount: number;
    signalCount: number;
    cabinetCount: number;
    highlights: string[];
  };
  kpis: OfficeKpi[];
  problems: OfficeProblem[];
  deliverables: OfficeDeliverable[];
  investments: OfficeInvestment[];
  signals: OfficeSignal[];
  commsDrafts: OfficeCommsDraft[];
  cabinetItems: OfficeCabinetItem[];
  benchmarks: OfficePeerBenchmark[];
  allMinistries: Array<{ slug: string; name: string }>;
}

function parseMinisterProfile(raw: unknown): MinisterProfileData {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const r = raw as Record<string, unknown>;
  return {
    name: typeof r["name"] === "string" ? r["name"] : undefined,
    party: typeof r["party"] === "string" ? r["party"] : undefined,
    bio: typeof r["bio"] === "string" ? r["bio"] : undefined,
    portrait_url: typeof r["portrait_url"] === "string" ? r["portrait_url"] : undefined,
    email: typeof r["email"] === "string" ? r["email"] : undefined,
    phone: typeof r["phone"] === "string" ? r["phone"] : undefined,
    education: Array.isArray(r["education"]) ? r["education"].filter((x): x is string => typeof x === "string") : undefined,
    career: Array.isArray(r["career"]) ? r["career"].filter((x): x is string => typeof x === "string") : undefined,
  };
}

function computeRag(
  latest: number | null,
  target: number | null,
  direction: string | null,
): "green" | "amber" | "red" | "neutral" {
  if (latest === null || target === null || target === 0) return "neutral";
  const lowerBetter = direction === "down" || direction === "lower_is_better";
  const ratio = lowerBetter ? target / latest : latest / target;
  if (ratio >= 0.95) return "green";
  if (ratio >= 0.8) return "amber";
  return "red";
}

export const listMinisterOffices = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { country_code: string }) =>
    z.object({ country_code: z.string().min(2).max(8) }).parse(input),
  )
  .handler(async ({ data, context }): Promise<MinisterCardSummary[]> => {
    const code = data.country_code.toUpperCase();
    const { supabase, userId } = context;

    const [minRes, profRes, msRes, csRes, delRes, assignRes] = await Promise.all([
      supabase
        .from("ministries")
        .select("id, slug, name, sort_order")
        .eq("country_code", code)
        .order("sort_order", { ascending: true })
        .limit(60),
      supabase
        .from("ministry_profiles")
        .select("ministry_slug, minister, mandate, minister_profile")
        .eq("country_code", code)
        .limit(60),
      supabase.from("ministry_sectors").select("ministry_id, sector_code").limit(300),
      supabase.from("country_sectors").select("sector_code, share_pct").eq("country_code", code).limit(100),
      supabase
        .from("compact_deliverables")
        .select("lead_ministry_id")
        .eq("country_code", code)
        .limit(500),
      supabase
        .from("ministry_assignments")
        .select("ministry_id")
        .eq("user_id", userId)
        .eq("country_code", code),
    ]);

    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "admin",
    });

    const assignedIds = new Set((assignRes.data ?? []).map((a) => a.ministry_id));
    const restrictToAssigned = !isAdmin && assignedIds.size > 0;

    const profBySlug = new Map((profRes.data ?? []).map((p) => [p.ministry_slug, p]));
    const shareBySector = new Map((csRes.data ?? []).map((s) => [s.sector_code, Number(s.share_pct ?? 0)]));
    const sectorsByMin = new Map<string, string[]>();
    for (const ms of msRes.data ?? []) {
      const list = sectorsByMin.get(ms.ministry_id) ?? [];
      list.push(ms.sector_code);
      sectorsByMin.set(ms.ministry_id, list);
    }
    const delCountByMin = new Map<string, number>();
    for (const d of delRes.data ?? []) {
      if (!d.lead_ministry_id) continue;
      delCountByMin.set(d.lead_ministry_id, (delCountByMin.get(d.lead_ministry_id) ?? 0) + 1);
    }

    return (minRes.data ?? [])
      .filter((m) => !restrictToAssigned || assignedIds.has(m.id))
      .map((m) => {
        const prof = profBySlug.get(m.slug);
        const mp = parseMinisterProfile(prof?.minister_profile);
        const sectors = sectorsByMin.get(m.id) ?? [];
        const share = sectors.reduce((acc, sc) => acc + (shareBySector.get(sc) ?? 0), 0);
        return {
          id: m.id,
          slug: m.slug,
          name: m.name,
          ministerName: mp.name ?? prof?.minister ?? null,
          portraitUrl: mp.portrait_url ?? null,
          party: mp.party ?? null,
          mandate: prof?.mandate ?? null,
          sectorSharePct: Math.round(share * 100) / 100,
          sectorCodes: sectors,
          deliverableCount: delCountByMin.get(m.id) ?? 0,
        };
      });
  });

export const getMinisterOffice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { country_code: string; ministry_slug: string }) =>
    z.object({ country_code: z.string().min(2).max(8), ministry_slug: z.string().min(1).max(120) }).parse(input),
  )
  .handler(async ({ data, context }): Promise<MinisterOfficePayload> => {
    const code = data.country_code.toUpperCase();
    const { supabase, userId } = context;

    const { data: minRow, error: minErr } = await supabase
      .from("ministries")
      .select("id, slug, name")
      .eq("country_code", code)
      .eq("slug", data.ministry_slug)
      .maybeSingle();

    if (minErr || !minRow) {
      throw new Error(`Ministry "${data.ministry_slug}" not found for ${code}.`);
    }

    const { data: allowed } = await supabase.rpc("has_ministry_access", {
      _user_id: userId,
      _country_code: code,
      _ministry_id: minRow.id,
    });
    if (!allowed) {
      throw new Error("You do not have access to this Minister's Office.");
    }

    const since30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

    const [
      profRes,
      msRes,
      csRes,
      kpiRes,
      delRes,
      invRes,
      sigRes,
      commsRes,
      cabRes,
      allMinRes,
      benchRes,
    ] = await Promise.all([
      supabase
        .from("ministry_profiles")
        .select("minister, mandate, programmes, minister_profile")
        .eq("country_code", code)
        .eq("ministry_slug", minRow.slug)
        .maybeSingle(),
      supabase.from("ministry_sectors").select("sector_code").eq("ministry_id", minRow.id),
      supabase.from("country_sectors").select("sector_code, share_pct").eq("country_code", code),
      supabase
        .from("country_kpis")
        .select("id, kpi_code, label, unit, latest_value, target, latest_period, direction, category, source_url")
        .eq("country_code", code)
        .order("updated_at", { ascending: false })
        .limit(40),
      supabase
        .from("compact_deliverables")
        .select("id, title, risk_level, signed_off_at, budget_envelope, budget_currency, pledge_id")
        .eq("country_code", code)
        .eq("lead_ministry_id", minRow.id)
        .limit(30),
      supabase
        .from("investment_projects")
        .select("id, title, sector, stage, capex_usd, approval_status, aml_cleared, feasibility_done, land_secured, is_sample")
        .eq("country_code", code)
        .order("capex_usd", { ascending: false })
        .limit(20),
      supabase
        .from("narrative_feed_items")
        .select("id, title, raw_excerpt, url, published_at, state")
        .eq("country_code", code)
        .gte("published_at", since30)
        .order("published_at", { ascending: false })
        .limit(20),
      supabase
        .from("comms_artifacts")
        .select(
          "id, title, kind, channel, draft_state, updated_at, strategy_id, signal_id, audience, scheduled_for, published_url, assigned_reviewers, body",
        )
        .eq("scope_key", code)
        .is("deleted_at", null)
        .order("updated_at", { ascending: false })
        .limit(40),
      supabase
        .from("cabinet_agenda_items")
        .select("id, title, status, readiness_score, recommendation, session_id")
        .eq("country_code", code)
        .eq("sponsor_ministry_id", minRow.id)
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("ministries")
        .select("slug, name")
        .eq("country_code", code)
        .order("sort_order", { ascending: true })
        .limit(60),
      supabase
        .from("peer_benchmarks")
        .select("id, kpi_code, label, value, median, gap")
        .eq("country_code", code)
        .limit(12),
    ]);

    const sectorCodes = (msRes.data ?? []).map((r) => r.sector_code);
    const shareBySector = new Map((csRes.data ?? []).map((s) => [s.sector_code, Number(s.share_pct ?? 0)]));
    const sectorSharePct = Math.round(
      sectorCodes.reduce((acc, sc) => acc + (shareBySector.get(sc) ?? 0), 0) * 100,
    ) / 100;

    // Fetch sector dossiers for mapped sectors (problems solved)
    const dossierRes = sectorCodes.length
      ? await supabase
          .from("sector_dossiers")
          .select("id, sector_code, kind, payload, confidence, citations")
          .eq("country_code", code)
          .in("sector_code", sectorCodes)
          .limit(12)
      : { data: [] };

    const problems: OfficeProblem[] = [];
    for (const d of dossierRes.data ?? []) {
      const payload = (d.payload ?? {}) as Record<string, unknown>;
      const list = (payload["challenges"] ?? payload["bottlenecks"] ?? payload["priorities"] ?? payload["risks"]) as unknown;
      const citCount = Array.isArray(d.citations) ? d.citations.length : 0;
      if (Array.isArray(list)) {
        for (let i = 0; i < Math.min(list.length, 3); i++) {
          const item = list[i];
          const title = typeof item === "string"
            ? item.slice(0, 90)
            : typeof item === "object" && item !== null && "title" in item
              ? String((item as Record<string, unknown>)["title"])
              : `${d.sector_code} priority ${i + 1}`;
          const summary = typeof item === "string"
            ? item
            : typeof item === "object" && item !== null && "summary" in item
              ? String((item as Record<string, unknown>)["summary"])
              : typeof item === "object" && item !== null && "description" in item
                ? String((item as Record<string, unknown>)["description"])
                : title;
          problems.push({
            id: `${d.id}-${i}`,
            sectorCode: d.sector_code,
            title,
            summary,
            evidenceCount: citCount,
            confidence: d.confidence,
          });
        }
      }
    }

    // Match KPIs relevant to ministry name/sectors, fallback to top 6 national KPIs
    const keywords = [
      ...sectorCodes.map((s) => s.toLowerCase()),
      ...minRow.name.toLowerCase().split(/\W+/).filter((w) => w.length > 3 && w !== "ministry"),
    ];
    const allKpis = kpiRes.data ?? [];
    const matchedKpis = allKpis.filter((k) => {
      const hay = `${k.label} ${k.category ?? ""} ${k.kpi_code}`.toLowerCase();
      return keywords.some((kw) => hay.includes(kw));
    });
    const chosenKpis = (matchedKpis.length >= 3 ? matchedKpis : allKpis).slice(0, 6);
    const kpiIds = chosenKpis.map((k) => k.id);

    const ptsRes = kpiIds.length
      ? await supabase
          .from("country_kpi_points")
          .select("country_kpi_id, period, value")
          .in("country_kpi_id", kpiIds)
          .order("period", { ascending: true })
          .limit(120)
      : { data: [] };

    const ptsByKpi = new Map<string, Array<{ period: string; value: number }>>();
    for (const p of ptsRes.data ?? []) {
      if (p.value === null) continue;
      const arr = ptsByKpi.get(p.country_kpi_id) ?? [];
      arr.push({ period: p.period, value: Number(p.value) });
      ptsByKpi.set(p.country_kpi_id, arr);
    }

    const kpis: OfficeKpi[] = chosenKpis.map((k) => {
      const latest = k.latest_value !== null ? Math.round(Number(k.latest_value) * 100) / 100 : null;
      const target = k.target !== null ? Math.round(Number(k.target) * 100) / 100 : null;
      return {
        id: k.id,
        kpiCode: k.kpi_code,
        label: k.label,
        unit: k.unit,
        latestValue: latest,
        target,
        latestPeriod: k.latest_period,
        direction: k.direction,
        category: k.category,
        sourceUrl: k.source_url,
        rag: computeRag(latest, target, k.direction),
        sparkline: (ptsByKpi.get(k.id) ?? []).slice(-8),
      };
    });

    // Pledge titles for deliverables
    const pledgeIds = [...new Set((delRes.data ?? []).map((d) => d.pledge_id).filter(Boolean))];
    const pledgeRes = pledgeIds.length
      ? await supabase.from("compact_pledges").select("id, title").in("id", pledgeIds)
      : { data: [] };
    const pledgeById = new Map((pledgeRes.data ?? []).map((p) => [p.id, p.title]));

    const deliverables: OfficeDeliverable[] = (delRes.data ?? []).map((d) => {
      const risk = (d.risk_level ?? "").toLowerCase();
      const status: OfficeDeliverable["status"] = d.signed_off_at
        ? "on_track"
        : risk === "high" || risk === "critical"
          ? "off_track"
          : risk === "medium"
            ? "at_risk"
            : "on_track";
      return {
        id: d.id,
        title: d.title,
        pledgeTitle: d.pledge_id ? pledgeById.get(d.pledge_id) ?? null : null,
        riskLevel: d.risk_level,
        signedOff: Boolean(d.signed_off_at),
        budgetEnvelope: d.budget_envelope !== null ? Number(d.budget_envelope) : null,
        budgetCurrency: d.budget_currency,
        status,
      };
    });

    // Filter investments by ministry sectors/keywords if possible, else show top 6
    const allInv = invRes.data ?? [];
    const matchedInv = allInv.filter((inv) => {
      const hay = `${inv.sector ?? ""} ${inv.title}`.toLowerCase();
      return keywords.some((kw) => hay.includes(kw));
    });
    const investments: OfficeInvestment[] = (matchedInv.length > 0 ? matchedInv : allInv).slice(0, 6).map((inv) => ({
      id: inv.id,
      title: inv.title,
      sector: inv.sector,
      stage: inv.stage,
      capexUsd: inv.capex_usd !== null ? Number(inv.capex_usd) : null,
      approvalStatus: inv.approval_status,
      lenderReady: Boolean(inv.aml_cleared && inv.feasibility_done && inv.land_secured),
      isSample: Boolean(inv.is_sample),
    }));

    // Signals & Comms
    const allSig = sigRes.data ?? [];
    const matchedSig = allSig.filter((s) => {
      const hay = `${s.title ?? ""} ${s.raw_excerpt ?? ""}`.toLowerCase();
      return keywords.some((kw) => hay.includes(kw));
    });
    const signals: OfficeSignal[] = (matchedSig.length > 0 ? matchedSig : allSig).slice(0, 6).map((s) => ({
      id: s.id,
      title: s.title ?? "Untitled signal",
      excerpt: s.raw_excerpt,
      url: s.url,
      publishedAt: s.published_at,
      state: s.state,
    }));

    const commsDrafts: OfficeCommsDraft[] = (commsRes.data ?? []).map((c) => ({
      id: c.id,
      title: c.title,
      kind: c.kind,
      channel: c.channel,
      draftState: c.draft_state,
      updatedAt: c.updated_at,
      strategyId: c.strategy_id ?? null,
      signalId: c.signal_id ?? null,
      audience: c.audience ?? null,
      scheduledFor: c.scheduled_for ?? null,
      publishedUrl: c.published_url ?? null,
      assignedReviewers: Array.isArray(c.assigned_reviewers) ? c.assigned_reviewers.filter((x): x is string => typeof x === "string") : [],
      body: c.body ?? null,
    }));

    // Cabinet items + session dates
    const sessionIds = [...new Set((cabRes.data ?? []).map((c) => c.session_id).filter(Boolean))];
    const sessRes = sessionIds.length
      ? await supabase.from("cabinet_sessions").select("id, title, scheduled_for").in("id", sessionIds)
      : { data: [] };
    const sessById = new Map((sessRes.data ?? []).map((s) => [s.id, s]));

    const cabinetItems: OfficeCabinetItem[] = (cabRes.data ?? []).map((c) => {
      const sess = c.session_id ? sessById.get(c.session_id) : undefined;
      return {
        id: c.id,
        title: c.title,
        status: c.status,
        readinessScore: c.readiness_score,
        recommendation: c.recommendation,
        sessionTitle: sess?.title ?? null,
        scheduledFor: sess?.scheduled_for ?? null,
      };
    });

    const benchmarks: OfficePeerBenchmark[] = (benchRes.data ?? []).slice(0, 6).map((b) => ({
      id: b.id,
      kpiCode: b.label || b.kpi_code,
      peerCountry: "Caribbean median",
      countryValue: b.value !== null ? Math.round(Number(b.value) * 100) / 100 : null,
      peerValue: b.median !== null ? Math.round(Number(b.median) * 100) / 100 : null,
      gap: b.gap !== null ? Math.round(Number(b.gap) * 100) / 100 : null,
    }));

    const mp = parseMinisterProfile(profRes.data?.minister_profile);
    const programmes = Array.isArray(profRes.data?.programmes)
      ? profRes.data.programmes.map((p) => (typeof p === "string" ? p : String((p as Record<string, unknown>)?.["name"] ?? "")))
          .filter(Boolean)
      : [];

    const offTrackCount = deliverables.filter((d) => d.status !== "on_track").length;
    const pendingDrafts = commsDrafts.filter((c) => c.draftState !== "released").length;
    const urgentCount = offTrackCount + pendingDrafts;
    const highlights: string[] = [];
    if (offTrackCount > 0) highlights.push(`${offTrackCount} mandate deliverable${offTrackCount === 1 ? "" : "s"} need attention.`);
    if (pendingDrafts > 0) highlights.push(`${pendingDrafts} communication draft${pendingDrafts === 1 ? "" : "s"} awaiting review.`);
    if (cabinetItems.length > 0) highlights.push(`${cabinetItems.length} Cabinet item${cabinetItems.length === 1 ? "" : "s"} sponsored by this ministry.`);
    if (highlights.length === 0) highlights.push("All tracked ministry deliverables and communications are current.");

    return {
      countryCode: code,
      ministry: {
        id: minRow.id,
        slug: minRow.slug,
        name: minRow.name,
        mandate: profRes.data?.mandate ?? null,
        ministerName: mp.name ?? profRes.data?.minister ?? null,
        profile: mp,
        programmes,
        sectorCodes,
        sectorSharePct,
      },
      brief: {
        urgentCount,
        signalCount: signals.length,
        cabinetCount: cabinetItems.length,
        highlights,
      },
      kpis,
      problems: problems.slice(0, 6),
      deliverables,
      investments,
      signals,
      commsDrafts,
      cabinetItems,
      benchmarks,
      allMinistries: allMinRes.data ?? [],
    };
  });

const OutgoingStatusInput = z.object({
  countryCode: z.string().min(2).max(16),
  ids: z.array(z.string().uuid()).min(1).max(50),
  draftState: z.enum(["draft", "review", "released"]).optional(),
  scheduledFor: z.string().nullable().optional(),
  publishedUrl: z.string().url().nullable().optional(),
});

export const updateOutgoingStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => OutgoingStatusInput.parse(data))
  .handler(async ({ data, context }) => {
    const code = data.countryCode.toUpperCase();
    const now = new Date().toISOString();
    const patch: {
      updated_at: string;
      draft_state?: string;
      released_at?: string;
      published_at?: string;
      scheduled_for?: string | null;
      published_url?: string | null;
    } = { updated_at: now };
    if (data.draftState) {
      patch.draft_state = data.draftState;
      if (data.draftState === "released") {
        patch.released_at = now;
        patch.published_at = now;
      }
    }
    if (data.scheduledFor !== undefined) patch.scheduled_for = data.scheduledFor;
    if (data.publishedUrl !== undefined) patch.published_url = data.publishedUrl;

    const { error } = await context.supabase
      .from("comms_artifacts")
      .update(patch)
      .eq("scope_key", code)
      .in("id", data.ids)
      .is("deleted_at", null);
    if (error) throw new Error(error.message);
    return { updated: data.ids.length };
  });

const ArchiveOutgoingInput = z.object({
  countryCode: z.string().min(2).max(16),
  ids: z.array(z.string().uuid()).min(1).max(50),
});

export const archiveOutgoing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => ArchiveOutgoingInput.parse(data))
  .handler(async ({ data, context }) => {
    const code = data.countryCode.toUpperCase();
    const now = new Date().toISOString();
    const { error } = await context.supabase
      .from("comms_artifacts")
      .update({ deleted_at: now, updated_at: now })
      .eq("scope_key", code)
      .in("id", data.ids)
      .is("deleted_at", null);
    if (error) throw new Error(error.message);
    return { archived: data.ids.length };
  });

export const archiveDuplicateVersions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => ArchiveOutgoingInput.parse(data))
  .handler(async ({ data, context }) => {
    const code = data.countryCode.toUpperCase();
    const now = new Date().toISOString();
    const { error } = await context.supabase
      .from("comms_artifacts")
      .update({ deleted_at: now, updated_at: now })
      .eq("scope_key", code)
      .in("id", data.ids)
      .is("deleted_at", null);
    if (error) throw new Error(error.message);
    return { archived: data.ids.length };
  });