import { CHAMBERS } from "@/lib/chambers";
import {
  PORTFOLIO_TEMPLATES,
  buildMinistryOsNode,
} from "@/lib/present/portfolio-services";

export interface WiringStage {
  key: "brain" | "chambers" | "desk" | "systems" | "comms";
  step: string;
  title: string;
  caption: string;
  items: readonly string[];
}

export const WIRING_STAGES: readonly WiringStage[] = [
  {
    key: "brain",
    step: "01",
    title: "Second Brain",
    caption: "One living national record of sources, figures and documents.",
    items: [
      "Official statistics & central bank",
      "Global measuring bodies",
      "Ministries & sector dossiers",
      "Traceable, sovereign record",
    ],
  },
  {
    key: "chambers",
    step: "02",
    title: "Ten Chambers",
    caption: "Each Chamber tests a distinct type of national decision before money is spent.",
    items: [], // Populated live from CHAMBERS so names never drift.
  },
  {
    key: "desk",
    step: "03",
    title: "Minister’s Desk",
    caption: "One working screen per ministry — Finance, Tourism, Trade, Health and more.",
    items: [
      "Finance & Economic Development",
      "Tourism & Aviation",
      "Trade, Energy & Infrastructure",
      "Cabinet & Prime Minister’s Office",
    ],
  },
  {
    key: "systems",
    step: "04",
    title: "Systems off each desk",
    caption: "The daily working tools wired directly into every minister’s screen.",
    items: [
      "Incoming · Outgoing",
      "My numbers · Diary & to-do",
      "Reputation · Tools",
      "Ask bar (live Second Brain)",
    ],
  },
  {
    key: "comms",
    step: "05",
    title: "Effective comms",
    caption: "Clear, consistent national messaging to citizens, investors and the region.",
    items: [
      "Comms Centre & press office",
      "Outgoing ministry campaigns",
      "Public releases (2 officials)",
      "Investor & regional answers",
    ],
  },
] as const;

export interface GovernanceBullet {
  title: string;
  body: string;
}

export type GrowthPathIcon =
  | "shield-check"
  | "scale"
  | "landmark"
  | "route"
  | "globe"
  | "trending-up";

export interface GrowthPathStep extends GovernanceBullet {
  icon: GrowthPathIcon;
}

export const GOVERNANCE_SHIFT_BULLETS: readonly GovernanceBullet[] = [
  {
    title: "From scattered spreadsheets → one trusted national record.",
    body: "Every ministry works from the same verified figures, updated as the economy moves.",
  },
  {
    title: "From guesswork → decisions tested before money is spent.",
    body: "Cabinet sees the effect on jobs, revenue and debt before it commits public funds.",
  },
  {
    title: "From a thin civil service → institutional capacity at scale.",
    body: "Ten Chambers give a small team the analysis, forecasting and delivery tools of a G20 finance ministry.",
  },
  {
    title: "From invisible to globally measured.",
    body: "The indicators global indexes rely on are kept, sourced and published, so the country is judged on facts rather than gaps.",
  },
  {
    title: "Sovereign by design.",
    body: "Private data stays behind the government firewall; every public figure traces to its source and is released by two named officials.",
  },
];

export const GDP_GROWTH_PATH_BULLETS: readonly GrowthPathStep[] = [
  {
    title: "Trust.",
    body: "One sourced national record earns credibility with citizens, lenders and rating bodies.",
    icon: "shield-check",
  },
  {
    title: "Discipline.",
    body: "Ten Chambers turn that record into tested policy, budgets and sector plans.",
    icon: "scale",
  },
  {
    title: "Investment.",
    body: "Investor-ready evidence and answers on demand shorten due diligence from months to days.",
    icon: "landmark",
  },
  {
    title: "Delivery.",
    body: "Decisions land on each Minister’s Desk and run through that ministry’s Ministry OS into e-government services, with follow-through tracked.",
    icon: "route",
  },
  {
    title: "Activation.",
    body: "GDP Events and investor forums carry the country’s verified story to national, regional and global capital.",
    icon: "globe",
  },
  {
    title: "Growth.",
    body: "When every core sector runs efficiently and capital flows to where evidence points, sustained GDP growth becomes achievable.",
    icon: "trending-up",
  },
];

export interface WiringPart {
  label: string;
  detail: string;
  techName?: string;
}

export interface WiringNode {
  id: string;
  level: 1 | 2;
  parentId: string | null;
  step?: string;
  title: string;
  caption: string;
  decision?: string;
  parts: readonly WiringPart[];
  outputs: readonly string[];
  feedsFrom: readonly string[];
  feedsTo: readonly string[];
  techNames?: readonly string[];
}

const CHAMBER_TITLE_BY_INDEX = new Map(CHAMBERS.map((c) => [c.index, c.title]));

function chamberTitle(index: string, fallback: string): string {
  return CHAMBER_TITLE_BY_INDEX.get(index) ?? fallback;
}

const LEVEL_1_NODES: readonly WiringNode[] = [
  {
    id: "brain",
    level: 1,
    parentId: null,
    step: "01",
    title: "Second Brain",
    caption: "One living national record of sources, figures and documents.",
    decision: "What is the verified, up-to-date national truth before anyone decides?",
    parts: [
      { label: "Official & global sources", detail: "Central bank, statistics office and global measuring bodies." },
      { label: "Documents & press signals", detail: "Reports, manifestos, cabinet papers and daily media." },
      { label: "National figures & trends", detail: "Verified KPIs and historical series rounded and cited." },
      { label: "Ministry & sector dossiers", detail: "Mandates, ministers, sector profiles and capital flows." },
    ],
    outputs: ["Verified national baseline", "Cited evidence packs for every Chamber"],
    feedsFrom: ["comms"],
    feedsTo: ["chambers", "systems"],
    techNames: ["corpus/gateway.server.ts", "country_sources", "memory_objects"],
  },
  {
    id: "chambers",
    level: 1,
    parentId: null,
    step: "02",
    title: "Ten Chambers",
    caption: "Each Chamber tests a distinct type of national decision before money is spent.",
    decision: "Which policy, budget, investment or sector move delivers the strongest national result?",
    parts: CHAMBERS.map((c) => ({
      label: `${c.index} ${c.title}`,
      detail: c.outcome,
    })),
    outputs: ["Tested scenarios & trade-offs", "Cabinet-ready briefs & approved plans"],
    feedsFrom: ["brain"],
    feedsTo: ["desk", "comms"],
    techNames: ["admin/countries/$code/<chamber>", "CHAMBERS (01–10)"],
  },
  {
    id: "desk",
    level: 1,
    parentId: null,
    step: "03",
    title: "Minister’s Desk",
    caption: "One working screen per ministry — Finance, Tourism, Trade, Health and more.",
    decision: "What needs each minister’s signature, attention and follow-through today?",
    parts: [
      { label: "Cabinet & Prime Minister’s Office", detail: "Whole-of-government priorities, agendas and commitments." },
      { label: "Finance & Economic Development", detail: "Fiscal balance, debt, revenue and capital allocation." },
      { label: "Tourism & Aviation", detail: "Arrivals, airlift, stay-over spend and shock response." },
      { label: "Trade, Energy, Health & Infrastructure", detail: "Line-ministry delivery, permits and capital projects." },
    ],
    outputs: ["Signed approvals", "Ministry directives & tracked follow-through"],
    feedsFrom: ["chambers", "systems"],
    feedsTo: ["comms", "brain"],
    techNames: ["MinisterOfficeView.tsx", "/console/$code/office/$ministry"],
  },
  {
    id: "systems",
    level: 1,
    parentId: null,
    step: "04",
    title: "Systems off each desk",
    caption: "The daily working tools wired directly into every minister’s screen.",
    decision: "How does a minister act on a decision without chasing emails or spreadsheets?",
    parts: [
      { label: "Incoming & approvals", detail: "Sign-offs, at-risk pledges and Chamber briefs waiting for action." },
      { label: "Outgoing & campaigns", detail: "Draft responses, ministry campaigns and press packages." },
      { label: "My numbers & diary", detail: "Live portfolio KPIs, meetings today and action to-dos." },
      { label: "Reputation, Tools & Ask bar", detail: "Media watch, direct Chamber links and live Second Brain Q&A." },
    ],
    outputs: ["Approved actions", "Live answers grounded in the Second Brain"],
    feedsFrom: ["brain", "chambers"],
    feedsTo: ["desk", "comms"],
    techNames: ["src/lib/office/desk.ts", "DeskDrawer", "AskTheLedger"],
  },
  {
    id: "comms",
    level: 1,
    parentId: null,
    step: "05",
    title: "Effective comms",
    caption: "Clear, consistent national messaging to citizens, investors and the region.",
    decision: "How does the government speak with one verified voice to the public and investors?",
    parts: [
      { label: "Comms Centre & press office", detail: "Coordinated national press desk and rapid-response queue." },
      { label: "Outgoing ministry campaigns", detail: "Aligned messaging across ministries from one approved brief." },
      { label: "Public releases (2 officials)", detail: "Two-person sign-off before any public statement goes out." },
      { label: "Investor & regional answers", detail: "Sourced answers for lenders, rating agencies and CARICOM/OECS partners." },
    ],
    outputs: ["Approved public releases", "Investor & partner briefs", "Measured public response"],
    feedsFrom: ["chambers", "desk", "systems"],
    feedsTo: ["brain"],
    techNames: ["Comms Centre", "narrative_drafts", "two-person approval"],
  },
];

const LEVEL_2_NODES: readonly WiringNode[] = [
  // ── Second Brain (6 parts) ──────────────────────────────────────────────
  {
    id: "brain-sources",
    level: 2,
    parentId: "brain",
    step: "01.1",
    title: "Official & global sources",
    caption: "Central bank, statistics office and global measuring bodies ingested on one standard.",
    decision: "Which official institutions anchor the country’s numbers?",
    parts: [
      { label: "National statistics & central bank", detail: "GDP, inflation, trade, fiscal and debt releases.", techName: "country_sources" },
      { label: "Global measuring bodies", detail: "IMF, World Bank, ECCB, CDB, UN and ratings benchmarks.", techName: "upsertCountrySource" },
      { label: "No-duplicate registry", detail: "Every source is deduplicated so figures never double-count.", techName: "normalized dedup key" },
    ],
    outputs: ["Verified source directory", "Freshness and reliability flags"],
    feedsFrom: ["comms-releases"],
    feedsTo: ["chamber-01", "chamber-03", "chamber-04"],
    techNames: ["country_sources", "upsertCountrySource"],
  },
  {
    id: "brain-documents",
    level: 2,
    parentId: "brain",
    step: "01.2",
    title: "Documents & press signals",
    caption: "Reports, manifestos, laws and daily national press indexed for instant lookup.",
    decision: "What was actually promised, published or reported today?",
    parts: [
      { label: "Document library", detail: "Budget speeches, manifestos, strategy papers and legislation.", techName: "country_source_documents" },
      { label: "Searchable passages", detail: "Exact paragraphs indexed so answers quote verbatim.", techName: "country_source_chunks" },
      { label: "Daily press & political signals", detail: "High-priority GDP and political stories triaged by impact.", techName: "intake_items / press_articles" },
    ],
    outputs: ["Verbatim quoted passages", "Prioritised daily signal feed"],
    feedsFrom: ["comms-campaigns"],
    feedsTo: ["chamber-01", "chamber-05", "chamber-08", "sys-ask"],
    techNames: ["country_source_documents", "country_source_chunks", "intake_items"],
  },
  {
    id: "brain-kpis",
    level: 2,
    parentId: "brain",
    step: "01.3",
    title: "National figures & trends",
    caption: "Every key economic and social indicator stored as a clean time series.",
    decision: "Where do our core indicators stand today and how are they moving?",
    parts: [
      { label: "National KPI ledger", detail: "GDP growth, debt-to-GDP, tourism arrivals, inflation, jobs.", techName: "country_kpis" },
      { label: "Historical data points", detail: "Multi-year time series for trend and shock analysis.", techName: "country_kpi_points" },
      { label: "Data health & reconciliation", detail: "Automated checks flag gaps or stale numbers early.", techName: "ledger_probes" },
    ],
    outputs: ["Clean multi-year KPI series", "Live ministry & Cabinet scorecards"],
    feedsFrom: ["chamber-01"],
    feedsTo: ["chamber-02", "chamber-03", "chamber-06", "sys-numbers"],
    techNames: ["country_kpis", "country_kpi_points"],
  },
  {
    id: "brain-ministries",
    level: 2,
    parentId: "brain",
    step: "01.4",
    title: "Ministry profiles & mandates",
    caption: "Who leads each ministry, what they are responsible for, and which sectors they touch.",
    decision: "Which ministry owns each mandate, statutory body and target?",
    parts: [
      { label: "Ministry & minister profiles", detail: "Current minister, mandate, programmes and portfolio scope.", techName: "ministry_profiles" },
      { label: "Machinery of government", detail: "Offices of state, Cabinet seats and statutory bodies.", techName: "government_offices / statutory_bodies" },
      { label: "Ministry-to-sector mapping", detail: "Links every ministry to the GDP sectors it influences.", techName: "ministry_sectors" },
    ],
    outputs: ["Verified government directory", "Portfolio accountability map"],
    feedsFrom: ["chamber-02"],
    feedsTo: ["chamber-02", "chamber-06", "chamber-09", "desk-pm-cabinet"],
    techNames: ["ministry_profiles", "government_offices", "statutory_bodies"],
  },
  {
    id: "brain-sectors",
    level: 2,
    parentId: "brain",
    step: "01.5",
    title: "Sector dossiers & capital flows",
    caption: "Deep profiles of every GDP sector and how money enters, circulates and leaves the economy.",
    decision: "Where does national output come from and where are the bottlenecks?",
    parts: [
      { label: "Sector dossiers", detail: "Structure, employers, constraints and growth levers per sector.", techName: "sector_dossiers" },
      { label: "Capital flow workbook", detail: "Reconciled inflows, outflows and sector linkages.", techName: "country_capital_flows" },
      { label: "Cross-chamber memory", detail: "Approved plans and findings saved for reuse across Chambers.", techName: "memory_objects" },
    ],
    outputs: ["Cited sector dossiers", "Reconciled capital-flow model"],
    feedsFrom: ["chamber-10"],
    feedsTo: ["chamber-02", "chamber-04", "chamber-10"],
    techNames: ["sector_dossiers", "country_capital_flows", "memory_objects"],
  },
  {
    id: "brain-citations",
    level: 2,
    parentId: "brain",
    step: "01.6",
    title: "Traceable citations & firewall",
    caption: "Every figure links back to its source, while private records stay behind the government firewall.",
    decision: "Can we prove where this number came from and who is allowed to see it?",
    parts: [
      { label: "Clickable source citations", detail: "Every derived figure and brief carries numbered citations.", techName: "onboarding_citations" },
      { label: "Public vs. private boundary", detail: "Public facts are shareable; private government records never leave.", techName: "visibility + RLS has_country_access" },
      { label: "Governance audit log", detail: "Every approval, edit and release is timestamped by named official.", techName: "audit_log / log_governance" },
    ],
    outputs: ["Audit-ready citation trail", "Sovereign data boundary"],
    feedsFrom: ["chamber-09", "comms-releases"],
    feedsTo: ["chamber-01", "chamber-06", "sys-ask"],
    techNames: ["onboarding_citations", "audit_log", "has_country_access"],
  },

  // ── Ten Chambers (01–10) ────────────────────────────────────────────────
  {
    id: "chamber-01",
    level: 2,
    parentId: "chambers",
    step: "01",
    title: chamberTitle("01", "National Data Ledger"),
    caption: "Defend every national figure with live lookup, source lineage and automated health checks.",
    decision: "Is this national figure accurate, current and defensible in public?",
    parts: [
      { label: "Ask the Ledger", detail: "Plain-language questions answered directly from verified national data.", techName: "AskTheLedger" },
      { label: "Why this number", detail: "Step-by-step lineage showing sources, dates and calculation rules.", techName: "WhyThisNumberPanel" },
      { label: "Trust signals", detail: "Confidence, freshness and source-strength indicators on every metric.", techName: "TrustSignals" },
      { label: "Data health & self-repair", detail: "Automated probes detect stale or missing series and guide remediation.", techName: "ledger-qa/{diagnose,probes,remediate}" },
    ],
    outputs: ["Verified national baseline", "Defensible figure briefs for Parliament & IMF"],
    feedsFrom: ["brain-sources", "brain-documents", "brain-citations"],
    feedsTo: ["brain-kpis", "chamber-03", "desk-finance", "sys-ask"],
    techNames: ["src/components/ledger/*", "ledger.functions.ts", "country_kpis"],
  },
  {
    id: "chamber-02",
    level: 2,
    parentId: "chambers",
    step: "02",
    title: chamberTitle("02", "Ministry Growth & Delivery"),
    caption: "Map every ministry’s GDP exposure, sector footprint and delivery scorecard.",
    decision: "Which ministries drive which sectors, and are they delivering on target?",
    parts: [
      { label: "Ministry GDP exposure curve", detail: "Shows how strongly each ministry’s portfolio moves national GDP.", techName: "MinisterGdpExposureCurve" },
      { label: "Ministry–sector heat map", detail: "Visual matrix of overlap and dependency across ministries and sectors.", techName: "MinistrySectorHeatmap" },
      { label: "Sector dossiers & trend bars", detail: "Deep-dive sector profiles, sparkstrips and multi-year trends.", techName: "SectorDossierDrawer / SectorTrendBars" },
      { label: "Delivery scorecards", detail: "Ministry KPI setup, targets and quarterly qualification queue.", techName: "KpiSetupModal / scorecard-queue" },
    ],
    outputs: ["Ministry portfolio scorecards", "Sector-to-ministry accountability matrix"],
    feedsFrom: ["brain-kpis", "brain-ministries", "brain-sectors"],
    feedsTo: ["brain-ministries", "chamber-06", "desk-line-ministries", "sys-numbers"],
    techNames: ["src/components/portfolio/*", "mandate.functions.ts", "ministry_profiles"],
  },
  {
    id: "chamber-03",
    level: 2,
    parentId: "chambers",
    step: "03",
    title: chamberTitle("03", "Policy Scenario Engine"),
    caption: "Stress-test policy levers and external shocks before committing public funds.",
    decision: "What happens to GDP, jobs, revenue and debt if we pull these levers?",
    parts: [
      { label: "GDP fan chart", detail: "Baseline vs. upside and downside trajectories across the horizon.", techName: "GdpFanChart" },
      { label: "Policy levers & playbooks", detail: "Adjust fiscal, tourism, energy and investment levers with saved playbooks.", techName: "LeversDrawer / PlaybookChips" },
      { label: "Sector waterfall & sensitivity tornado", detail: "Breaks down which sectors gain or lose and which assumptions matter most.", techName: "SectorWaterfall / TornadoStrip" },
      { label: "Side-by-side scenario compare", detail: "Compare two or more policy packages and compensation trade-offs.", techName: "CompareSlots / CompensationLedger" },
    ],
    outputs: ["Tested policy options", "Cabinet trade-off comparison pack"],
    feedsFrom: ["brain-sources", "brain-kpis", "chamber-01"],
    feedsTo: ["chamber-04", "chamber-06", "desk-finance", "sys-incoming"],
    techNames: ["src/components/scenarios/*", "v1_macro.ts", "scenarios.functions.ts"],
  },
  {
    id: "chamber-04",
    level: 2,
    parentId: "chambers",
    step: "04",
    title: chamberTitle("04", "Investment & Resilience Studio"),
    caption: "Prepare for existential shocks, protect FDI and stage resilient capital reallocation.",
    decision: "How do we protect jobs and investment if a major sector or revenue pillar is hit?",
    parts: [
      { label: "Threat briefs & presets", detail: "Model hurricanes, CBI pressure, airlift drops or commodity shocks.", techName: "ThreatBriefCard / existential-threats" },
      { label: "Exposure ledger", detail: "Quantifies revenue, jobs and foreign-exchange exposure by sector.", techName: "ExposureLedger" },
      { label: "Stress test & reallocation", detail: "Tests resilience packages and capital reallocation across sectors.", techName: "StressTestPanel / ReallocationMarimekko" },
      { label: "Staging timeline & commit bar", detail: "Sequences phased actions into a committed national transition plan.", techName: "StagingTimeline / CommitBar" },
    ],
    outputs: ["Resilience & FDI transition packages", "Phased capital reallocation plan"],
    feedsFrom: ["brain-sources", "brain-sectors", "chamber-03"],
    feedsTo: ["chamber-06", "desk-tourism", "comms-investor"],
    techNames: ["src/components/studio/*", "fdi-resilience.functions.ts", "goalseek.functions.ts"],
  },
  {
    id: "chamber-05",
    level: 2,
    parentId: "chambers",
    step: "05",
    title: chamberTitle("05", "Narrative"),
    caption: "Track daily press and opposition signals, draft sourced responses and coordinate national messaging.",
    decision: "What is shaping public and regional debate today, and how should we respond?",
    parts: [
      { label: "Signal triage & radar heat strip", detail: "Ranks incoming media and political stories by national impact.", techName: "SignalTriageRail / RadarHeatStrip" },
      { label: "Draft studio & strategy panel", detail: "Builds sourced talking points, statements and campaign strategies.", techName: "DraftStudio / StrategyPanel" },
      { label: "Opposition intelligence", detail: "Tracks opposition claims and prepares fact-checked counter-campaigns.", techName: "OppositionStepper / opposition-plan" },
      { label: "Press monitor & citations rail", detail: "Monitors coverage and attaches verifiable citations to every draft.", techName: "press-monitor.functions.ts / CitationsRail" },
    ],
    outputs: ["Approved response campaigns", "Daily media & opposition brief"],
    feedsFrom: ["brain-documents"],
    feedsTo: ["comms-centre", "comms-campaigns", "sys-outgoing", "sys-reputation"],
    techNames: ["src/components/narrative/*", "narrative.functions.ts", "narrative_signals"],
  },
  {
    id: "chamber-06",
    level: 2,
    parentId: "chambers",
    step: "06",
    title: chamberTitle("06", "Cabinet Room"),
    caption: "Bring every Chamber’s brief into one Cabinet agenda, decision queue and commitment tracker.",
    decision: "What is on the Cabinet table this week and what happens once we decide?",
    parts: [
      { label: "Situation board & state-of-nation brief", detail: "Whole-of-country snapshot before Cabinet convenes.", techName: "SituationBoard / StateOfNationBrief" },
      { label: "Decision queue", detail: "Structured items ready for Cabinet vote with full evidence attached.", techName: "DecisionQueue" },
      { label: "Commitments cockpit", detail: "Tracks every approved Cabinet commitment, owner and deadline.", techName: "CommitmentsCockpit" },
      { label: "Ministry readiness, agenda & minutes", detail: "Readiness matrix plus formal session agendas and recorded minutes.", techName: "MinistryReadinessMatrix / agenda & minutes" },
    ],
    outputs: ["Recorded Cabinet decisions", "Tracked ministry commitments"],
    feedsFrom: ["brain-kpis", "brain-ministries", "brain-citations", "chamber-02", "chamber-03", "chamber-04", "chamber-08", "chamber-10"],
    feedsTo: ["desk-pm-cabinet", "desk-finance", "sys-incoming"],
    techNames: ["src/components/cabinet/*", "cabinet.functions.ts", "briefing.functions.ts"],
  },
  {
    id: "chamber-07",
    level: 2,
    parentId: "chambers",
    step: "07",
    title: chamberTitle("07", "Persona Lab"),
    caption: "Test policies with synthetic citizen segments and benchmark ministerial leadership profiles.",
    decision: "How will different citizen groups react before we announce a policy?",
    parts: [
      { label: "Study wizard & brief intake", detail: "Turns a policy proposal or speech into a structured research study.", techName: "StudyWizard / ProgramBriefIntake" },
      { label: "Citizen segments & synthesis", detail: "Models reactions across households, businesses, youth and regions.", techName: "compose-segments / SynthesisDigest" },
      { label: "Ideal Minister profiles", detail: "50-persona portfolio benchmarks scored on a shared skill taxonomy.", techName: "PortfolioBoard / IdealProfileView" },
    ],
    outputs: ["Citizen reaction synthesis", "Portfolio leadership benchmarks"],
    feedsFrom: ["brain-documents", "brain-ministries"],
    feedsTo: ["chamber-05", "chamber-10", "desk-pm-cabinet"],
    techNames: ["src/components/personas/*", "portfolio/engine.server.ts"],
  },
  {
    id: "chamber-08",
    level: 2,
    parentId: "chambers",
    step: "08",
    title: chamberTitle("08", "Mandate Compact"),
    caption: "Turn the government’s manifesto into tracked pillars, pledges, deliverables and scorecards.",
    decision: "Are we delivering on every promise we made to the electorate?",
    parts: [
      { label: "Manifesto intake", detail: "Ingests the official manifesto verbatim into the Second Brain.", techName: "IngestPanel / mandate-compact/ingest" },
      { label: "Pillars & pledges", detail: "Breaks the mandate into named pillars and measurable pledges.", techName: "compact_pillars / compact_pledges" },
      { label: "Deliverables & status updates", detail: "Assigns ministry owners and tracks live delivery status.", techName: "compact_deliverables / compact_status_updates" },
      { label: "Mandate scorecards", detail: "Flags at-risk pledges early so Cabinet can intervene.", techName: "compact_scorecards" },
    ],
    outputs: ["At-risk pledge alerts", "Public mandate delivery scorecard"],
    feedsFrom: ["brain-documents"],
    feedsTo: ["chamber-06", "sys-incoming", "comms-releases"],
    techNames: ["mandate-compact.tsx", "mandate_compacts", "compact_pledges"],
  },
  {
    id: "chamber-09",
    level: 2,
    parentId: "chambers",
    step: "09",
    title: chamberTitle("09", "Digital Government Studio"),
    caption: "Draft, approve and connect digital public-service blueprints under two-person governance.",
    decision: "How do we specify and launch modern digital public services safely and fast?",
    parts: [
      { label: "Requirement documents & section drafting", detail: "Stage-by-stage service blueprints grounded in verified national data.", techName: "NewPrdPanel / SectionEditor" },
      { label: "Two-person approval & staleness check", detail: "Requires two named officials to approve and flags out-of-date sections.", techName: "ApprovalPanel / checkStale" },
      { label: "Brand preview & secure sharing", detail: "Applies national visual standards and issues controlled share links.", techName: "BrandPreview / SharePanel" },
      { label: "eGov platform connection", detail: "Public API handshake connecting approved records to the national portal.", techName: "/api/public/v1/handshake" },
    ],
    outputs: ["Approved eGov blueprints", "Live public-service data feeds"],
    feedsFrom: ["brain-ministries", "brain-citations"],
    feedsTo: ["brain-citations", "desk-line-ministries", "comms-releases"],
    techNames: ["src/components/egov/*", "egov_prds", "/api/public/v1/*"],
  },
  {
    id: "chamber-10",
    level: 2,
    parentId: "chambers",
    step: "10",
    title: chamberTitle("10", "Sector Studio"),
    caption: "Select national priority sectors and produce audited, Cabinet-ready growth plans.",
    decision: "Which four sectors deserve national priority and what is the execution plan?",
    parts: [
      { label: "Sector Scout & priority cap", detail: "Shortlists high-potential sectors and caps active national priorities at four.", techName: "SectorBoard / runScout" },
      { label: "Multi-role plan drafting", detail: "Diagnostician, Strategist, Planner, Economist and Measurer draft each stage.", techName: "draftPlanSection / sector/stages.ts" },
      { label: "Automated Auditor", detail: "Checks every citation, KPI baseline, owner, funder and target consistency.", techName: "sector/audit.ts" },
      { label: "Approval & Cabinet commitment", detail: "Two-person approval automatically registers a tracked Cabinet commitment.", techName: "sector_plans_guard" },
    ],
    outputs: ["Audited sector growth plans", "Registered Cabinet commitments"],
    feedsFrom: ["brain-sectors", "chamber-07"],
    feedsTo: ["brain-sectors", "chamber-06", "desk-tourism", "comms-investor"],
    techNames: ["src/components/sector/*", "sector_plans", "sector/audit.ts"],
  },

  // ── Minister's Desk (4 portfolio desks) ─────────────────────────────────
  {
    id: "desk-pm-cabinet",
    level: 2,
    parentId: "desk",
    step: "03.1",
    title: "Cabinet & Prime Minister’s Office",
    caption: "Whole-of-government command screen tracking national priorities and cross-ministry delivery.",
    decision: "Where do national priorities stand across all ministries this morning?",
    parts: [
      { label: "Morning priority strip", detail: "Items needing signature, Cabinet agenda items and urgent alerts.", techName: "desk-today-strip" },
      { label: "Cross-ministry commitments", detail: "Live view of Cabinet decisions and mandate pledges across portfolios.", techName: "CommitmentsCockpit" },
      { label: "National voice & rapid response", detail: "Direct sign-off on high-stakes national statements.", techName: "desk-outgoing" },
    ],
    outputs: ["Prime Ministerial sign-offs", "Cross-ministry directives"],
    feedsFrom: ["brain-ministries", "chamber-06", "chamber-07", "sys-incoming"],
    feedsTo: ["comms-centre", "comms-releases"],
    techNames: ["MinisterOfficeView.tsx", "pm-office"],
  },
  {
    id: "desk-finance",
    level: 2,
    parentId: "desk",
    step: "03.2",
    title: "Finance & Economic Development",
    caption: "Fiscal balance, debt service, revenue signals and IMF/lender readiness on one desk.",
    decision: "What fiscal decisions, approvals and lender briefs need sign-off today?",
    parts: [
      { label: "Fiscal & debt KPIs", detail: "Live revenue, expenditure, debt-to-GDP and reserve indicators.", techName: "desk-numbers" },
      { label: "Scenario & budget sign-offs", detail: "Incoming policy scenarios and fiscal impact briefs from Chamber 03.", techName: "desk-incoming" },
      { label: "Investor & lender readiness", detail: "Sourced answers for Article IV missions, rating agencies and investors.", techName: "comms-investor" },
    ],
    outputs: ["Fiscal approvals", "Investor & lender briefs"],
    feedsFrom: ["chamber-01", "chamber-03", "chamber-06", "sys-numbers"],
    feedsTo: ["comms-investor", "comms-releases"],
    techNames: ["MinisterOfficeView.tsx", "/console/$code/office/finance"],
  },
  {
    id: "desk-tourism",
    level: 2,
    parentId: "desk",
    step: "03.3",
    title: "Tourism & Aviation",
    caption: "Arrivals, airlift capacity, shock response and sector growth execution.",
    decision: "How is our lead foreign-exchange sector performing and what needs action?",
    parts: [
      { label: "Arrivals & spend tracking", detail: "Stay-over, cruise and airlift indicators updated in one view.", techName: "desk-numbers" },
      { label: "Shock & resilience actions", detail: "Direct link to Chamber 04 stress tests and contingency packages.", techName: "desk-tools" },
      { label: "Sector plan milestones", detail: "Execution tracking for approved Chamber 10 tourism plans.", techName: "desk-incoming" },
    ],
    outputs: ["Airlift & tourism actions", "Sector campaign approvals"],
    feedsFrom: ["chamber-04", "chamber-10", "sys-numbers"],
    feedsTo: ["comms-campaigns", "comms-investor"],
    techNames: ["MinisterOfficeView.tsx", "/console/$code/office/tourism"],
  },
  {
    id: "desk-line-ministries",
    level: 2,
    parentId: "desk",
    step: "03.4",
    title: "Trade, Energy, Health & Infrastructure",
    caption: "Every line ministry runs on the same working layout tailored to its own mandate.",
    decision: "What deliverables, permits and public services need ministerial action today?",
    parts: [
      { label: "Portfolio scorecard", detail: "Delivery KPIs and sector exposure tailored to the ministry.", techName: "desk-numbers" },
      { label: "Digital service rollouts", detail: "Approved Chamber 09 eGov blueprints moving into operations.", techName: "desk-tools" },
      { label: "Coordinated ministry comms", detail: "Outgoing campaigns aligned with Cabinet and the press office.", techName: "desk-outgoing" },
    ],
    outputs: ["Line-ministry approvals", "Updated delivery status"],
    feedsFrom: ["chamber-02", "chamber-09", "sys-diary"],
    feedsTo: ["comms-campaigns", "brain-kpis"],
    techNames: ["MinisterOfficeView.tsx", "/console/$code/office/$ministry"],
  },

  // ── Systems off each desk (6 working tools) ─────────────────────────────
  {
    id: "sys-incoming",
    level: 2,
    parentId: "systems",
    step: "04.1",
    title: "Incoming & approvals",
    caption: "Every item waiting for a minister’s signature, review or intervention.",
    decision: "What requires my decision first this morning?",
    parts: [
      { label: "Pending approvals", detail: "Campaigns, briefs and blueprints requiring named sign-off.", techName: "desk-incoming" },
      { label: "At-risk pledge alerts", detail: "Mandate Compact items slipping behind schedule.", techName: "compact_pledges" },
      { label: "Chamber briefs", detail: "Fresh stress tests and scenario notes routed from Chambers 03 & 06.", techName: "DeskDrawer" },
    ],
    outputs: ["Signed decisions", "Escalations to Cabinet"],
    feedsFrom: ["chamber-03", "chamber-06", "chamber-08"],
    feedsTo: ["desk-pm-cabinet", "desk-finance"],
    techNames: ["desk-incoming", "computeDeskCounts"],
  },
  {
    id: "sys-outgoing",
    level: 2,
    parentId: "systems",
    step: "04.2",
    title: "Outgoing campaigns & drafts",
    caption: "Active ministry campaigns and draft statements ready for review and release.",
    decision: "What is our ministry saying publicly this week?",
    parts: [
      { label: "Active campaigns", detail: "Multi-channel campaigns grouped by issue and audience.", techName: "desk-outgoing" },
      { label: "Draft review drawer", detail: "Inspect and approve drafts without leaving the desk.", techName: "DeskDrawer" },
      { label: "Two-official handoff", detail: "Routes approved drafts straight into the Comms Centre queue.", techName: "narrative_drafts" },
    ],
    outputs: ["Approved ministry drafts", "Scheduled campaign releases"],
    feedsFrom: ["chamber-05"],
    feedsTo: ["comms-campaigns", "comms-releases"],
    techNames: ["desk-outgoing", "narrative_drafts"],
  },
  {
    id: "sys-numbers",
    level: 2,
    parentId: "systems",
    step: "04.3",
    title: "My numbers & KPIs",
    caption: "The minister’s own live economic and delivery numbers, always rounded and cited.",
    decision: "How are my portfolio’s core indicators moving right now?",
    parts: [
      { label: "Portfolio KPI tiles", detail: "Right-aligned tabular figures with trend and target comparison.", techName: "desk-numbers" },
      { label: "Source explanation", detail: "Click any figure to see its source and calculation rationale.", techName: "<Explain>" },
      { label: "Direct Chamber drill-through", detail: "Jump straight into Chamber 01 or 02 for deeper analysis.", techName: "desk-tools" },
    ],
    outputs: ["Real-time portfolio awareness", "Early variance flags"],
    feedsFrom: ["brain-kpis", "chamber-02"],
    feedsTo: ["desk-finance", "desk-tourism"],
    techNames: ["desk-numbers", "country_kpis"],
  },
  {
    id: "sys-diary",
    level: 2,
    parentId: "systems",
    step: "04.4",
    title: "Diary, meetings & to-do",
    caption: "Today’s meetings and action items linked directly to the briefs they depend on.",
    decision: "What is on my schedule today and which briefs go with each meeting?",
    parts: [
      { label: "Meetings today", detail: "Daily agenda with attached Chamber briefs and talking points.", techName: "desk-agenda / buildAgenda" },
      { label: "Action to-do list", detail: "Personal follow-ups tied to Cabinet commitments.", techName: "desk-agenda" },
      { label: "Chief of Staff handoff", detail: "Keeps the minister’s office and ministry staff in sync.", techName: "src/lib/office/desk.ts" },
    ],
    outputs: ["Prepared meetings", "Completed ministry follow-ups"],
    feedsFrom: ["chamber-06"],
    feedsTo: ["desk-line-ministries"],
    techNames: ["desk-agenda", "buildAgenda"],
  },
  {
    id: "sys-reputation",
    level: 2,
    parentId: "systems",
    step: "04.5",
    title: "Reputation & media watch",
    caption: "Live view of public sentiment, press coverage and emerging issues for the portfolio.",
    decision: "What is the public seeing about our ministry today?",
    parts: [
      { label: "Portfolio media pulse", detail: "Priority press stories affecting the ministry’s sectors.", techName: "desk-reputation" },
      { label: "Issue escalation", detail: "One-click handoff to Chamber 05 to draft a sourced response.", techName: "narrative_signals" },
      { label: "Comms alignment", detail: "Shows active responses already queued by the press office.", techName: "desk-comms" },
    ],
    outputs: ["Early reputation alerts", "Triggered response briefs"],
    feedsFrom: ["chamber-05"],
    feedsTo: ["comms-centre"],
    techNames: ["desk-reputation", "desk-comms"],
  },
  {
    id: "sys-ask",
    level: 2,
    parentId: "systems",
    step: "04.6",
    title: "Ask bar · live Second Brain",
    caption: "Ask any question in plain language and get a cited answer from the national record.",
    decision: "What is the exact figure, quote or precedent I need right now?",
    parts: [
      { label: "Plain-language Q&A", detail: "Works across KPIs, manifestos, dossiers and Cabinet records.", techName: "AskTheLedger" },
      { label: "Inline source citations", detail: "Every answer links directly to its underlying document or table.", techName: "onboarding_citations" },
      { label: "Firewall-aware answers", detail: "Respects each official’s access level automatically.", techName: "has_country_access" },
    ],
    outputs: ["Instant cited answers", "Meeting-ready talking points"],
    feedsFrom: ["brain-documents", "brain-citations", "chamber-01"],
    feedsTo: ["desk-pm-cabinet", "comms-investor"],
    techNames: ["AskTheLedger", "console.$code.ask.tsx"],
  },

  // ── Effective comms (4 channels) ────────────────────────────────────────
  {
    id: "comms-centre",
    level: 2,
    parentId: "comms",
    step: "05.1",
    title: "Comms Centre & press office",
    caption: "Central newsroom coordinating national messaging across every ministry.",
    decision: "Are all ministries speaking with one accurate, coordinated voice?",
    parts: [
      { label: "Central release queue", detail: "All approved ministry drafts visible to the press office in one place.", techName: "desk-comms" },
      { label: "Rapid-response desk", detail: "Turns Chamber 05 signal triage into same-day press answers.", techName: "narrative/comms/*" },
      { label: "Channel formatting", detail: "Adapts one verified brief for press, radio, social and Parliament.", techName: "DraftStudio" },
    ],
    outputs: ["Coordinated national press releases", "Same-day rapid responses"],
    feedsFrom: ["chamber-05", "desk-pm-cabinet", "sys-reputation"],
    feedsTo: ["comms-releases"],
    techNames: ["src/components/narrative/comms/*", "desk-comms"],
  },
  {
    id: "comms-campaigns",
    level: 2,
    parentId: "comms",
    step: "05.2",
    title: "Outgoing ministry campaigns",
    caption: "Sustained public-information campaigns tied to real policy and sector milestones.",
    decision: "How do citizens understand what a new policy or sector plan means for them?",
    parts: [
      { label: "Campaign packs", detail: "Multi-message packs built directly from approved Chamber plans.", techName: "narrative_strategies" },
      { label: "Ministry alignment", detail: "Keeps Finance, Tourism and line ministries consistent on facts.", techName: "desk-outgoing" },
      { label: "Coverage tracking", detail: "Measures pickup and feeds results back into the Second Brain.", techName: "press_articles" },
    ],
    outputs: ["Public sensitisation campaigns", "Measured media coverage"],
    feedsFrom: ["chamber-05", "desk-tourism", "desk-line-ministries", "sys-outgoing"],
    feedsTo: ["brain-documents"],
    techNames: ["narrative_strategies", "narrative_drafts"],
  },
  {
    id: "comms-releases",
    level: 2,
    parentId: "comms",
    step: "05.3",
    title: "Public releases · two-official sign-off",
    caption: "No official statement, blueprint or public scorecard goes out without two named approvals.",
    decision: "Has this public release been verified and co-signed by two named officials?",
    parts: [
      { label: "Two-person governance", detail: "Enforces dual sign-off with full timestamped audit trail.", techName: "two-person rule / audit_log" },
      { label: "Citation verification", detail: "Confirms every spoken or printed figure matches the Second Brain.", techName: "onboarding_citations" },
      { label: "Public portal publishing", detail: "Publishes verified releases and scorecards to citizens.", techName: "/api/public/v1/*" },
    ],
    outputs: ["Signed official releases", "Verified public scorecards"],
    feedsFrom: ["chamber-08", "chamber-09", "desk-pm-cabinet", "desk-finance", "sys-outgoing", "comms-centre"],
    feedsTo: ["brain-sources", "brain-citations"],
    techNames: ["audit_log", "two-person approval"],
  },
  {
    id: "comms-investor",
    level: 2,
    parentId: "comms",
    step: "05.4",
    title: "Investor & regional answers",
    caption: "Evidence-backed packs for foreign investors, lenders, rating agencies and regional bodies.",
    decision: "Can we answer investor and lender due-diligence questions in days instead of months?",
    parts: [
      { label: "Investor due-diligence packs", detail: "Sector dossiers, resilience plans and fiscal baselines on demand.", techName: "sector_dossiers / fdi-resilience" },
      { label: "Regional & multilateral briefs", detail: "Aligned answers for CARICOM, OECS, ECCB, CDB and IMF missions.", techName: "StateOfNationBrief" },
      { label: "Public-layer sharing", detail: "Shares only verified public facts — never private government data.", techName: "s.$token / e.$token" },
    ],
    outputs: ["Investor-ready evidence packs", "Faster FDI due diligence"],
    feedsFrom: ["chamber-04", "chamber-10", "desk-finance", "desk-tourism", "sys-ask"],
    feedsTo: ["brain-sources"],
    techNames: ["s.$token.tsx", "e.$token.tsx", "public-layer sharing"],
  },
  {
    id: "local-data",
    level: 2,
    parentId: "brain",
    step: "01.7",
    title: "Local government data",
    caption: "Operational records from ministries, statutory bodies, parishes, permits and national registries.",
    decision: "Do we have live operational ground truth from inside government, not only annual reports?",
    parts: [
      { label: "Ministry & statutory feeds", detail: "Programme budgets, project milestones and agency returns.", techName: "ministry_profiles / intake_items" },
      { label: "Permits, land & registries", detail: "Approval queues, licences, customs and local parish activity.", techName: "country_sources (private)" },
      { label: "Private firewall boundary", detail: "Stays strictly inside the government firewall with role-gated access.", techName: "RLS has_country_access" },
    ],
    outputs: ["Live operational ground truth", "Early delivery bottlenecks"],
    feedsFrom: ["egov", "desk-line-ministries"],
    feedsTo: ["brain-kpis", "brain-ministries", "brain-sectors"],
    techNames: ["country_sources", "has_country_access"],
  },
  {
    id: "activation",
    level: 2,
    parentId: "systems",
    step: "04.5",
    title: "Activation · GDP Events & forums",
    caption: "Events that turn verified national data into foreign direct investment across national, regional and global reach.",
    decision: "How do we turn Chamber briefs into investor leads, pledges and tracked FDI at local, regional and global levels?",
    parts: [
      { label: "FDI pipeline", detail: "Verified brief → Event → Investor lead → Pledge → FDI tracked in Chamber 04 (Investment).", techName: "Chamber 04 + Events" },
      { label: "GDP Events & summits", detail: "Public event editions, agendas, speakers and registration built on verified briefs.", techName: "/events / event_series" },
      { label: "Local, regional & global reach", detail: "National editions, Caribbean OECS/CARICOM summits and global investor roadshows.", techName: "ACTIVATION_TIERS" },
      { label: "Commitment capture", detail: "Pledges, leads and follow-ups flow back into the Second Brain and Minister's Desk.", techName: "brain-sync.server.ts" },
    ],
    outputs: ["Convened investor & sector forums", "Tracked FDI & partner commitments"],
    feedsFrom: ["brain", "chambers", "desk"],
    feedsTo: ["brain", "desk", "comms"],
    techNames: ["event_series", "events.functions.ts", "brain-sync.server.ts"],
  },
  {
    id: "egov",
    level: 2,
    parentId: "systems",
    step: "04.6",
    title: "E-government systems",
    caption: "Digital public services, permit workflows, approvals and payments that modernise delivery.",
    decision: "Which digital services remove friction for citizens and investors while feeding live data back?",
    parts: [
      { label: "Digital permits & approvals", detail: "Online workflows that cut turnaround times for investors and businesses.", techName: "eGov service layer" },
      { label: "Payments & registries", detail: "Trackable fee collection, licensing and agency handoffs.", techName: "service telemetry" },
      { label: "Live telemetry to Second Brain", detail: "Volume, speed and bottlenecks feed back as verified operational data.", techName: "local-data ingest" },
    ],
    outputs: ["Faster citizen & investor services", "Live operational telemetry"],
    feedsFrom: ["brain", "chambers", "desk"],
    feedsTo: ["brain", "local-data", "desk"],
    techNames: ["eGov platforms", "telemetry ingest"],
  },
];

const MINISTRY_OS_NODES: readonly WiringNode[] = Object.values(PORTFOLIO_TEMPLATES).map(
  buildMinistryOsNode,
);

const ALL_WIRING_NODES: readonly WiringNode[] = [
  ...LEVEL_1_NODES,
  ...LEVEL_2_NODES,
  ...MINISTRY_OS_NODES,
];
const NODE_BY_ID = new Map(ALL_WIRING_NODES.map((n) => [n.id, n]));

export function getWiringNodes(): readonly WiringNode[] {
  return ALL_WIRING_NODES;
}

export function getWiringNodeById(id: string): WiringNode | undefined {
  return NODE_BY_ID.get(id);
}

export function getWiringChildren(parentId: string): readonly WiringNode[] {
  return ALL_WIRING_NODES.filter((n) => n.parentId === parentId);
}

/* -------------------------------------------------------------------------- */
/* Holistic Ecosystem Map (hub-and-spoke view)                                */
/* -------------------------------------------------------------------------- */

export type EcosystemGroupId =
  | "national-data"
  | "local-data"
  | "brain"
  | "chambers"
  | "desk"
  | "activation"
  | "egov"
  | "comms";

export type EcosystemEdgeKind = "in" | "out" | "feedback";

export type EcosystemIconKind =
  | "national"
  | "local"
  | "brain"
  | "chambers"
  | "desk"
  | "activation"
  | "egov"
  | "comms";

export interface EcosystemGroup {
  id: EcosystemGroupId;
  title: string;
  subtitle: string;
  whyItMatters: string;
  drillNodeId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  hub?: boolean;
  emphasis?: boolean;
  insideFirewall?: boolean;
  icon: EcosystemIconKind;
  items?: readonly {
    label: string;
    code?: string;
    drillNodeId?: string;
  }[];
}

export type ActivationTier = "national" | "regional" | "global";

export interface ActivationTierMeta {
  id: ActivationTier;
  label: string;
  scope: string;
  emptyLabel: string;
}

export const ACTIVATION_TIERS: readonly ActivationTierMeta[] = [
  {
    id: "national",
    label: "National",
    scope: "Country · prepared by the Chambers",
    emptyLabel: "National editions — planned",
  },
  {
    id: "regional",
    label: "Regional",
    scope: "Caribbean · OECS & CARICOM",
    emptyLabel: "Regional summits — planned",
  },
  {
    id: "global",
    label: "Global",
    scope: "Global · investors, diaspora, lenders",
    emptyLabel: "Global investor roadshows — planned",
  },
];

export const ACTIVATION_EVENTS: readonly { shortName: string; name: string; tier: ActivationTier }[] = [
  { shortName: "Blue Economy", name: "Caribbean Blue Economy Summit", tier: "regional" },
  { shortName: "CGDPS", name: "Caribbean GDP Summit", tier: "regional" },
  { shortName: "CADIS", name: "Caribbean AI & Digital Infrastructure Summit", tier: "regional" },
  { shortName: "CHIS", name: "Caribbean Housing & Infrastructure Summit", tier: "regional" },
  { shortName: "CAFS", name: "Caribbean Agriculture & Food Sovereignty Summit", tier: "regional" },
  { shortName: "CEIS", name: "Caribbean Energy & Infrastructure Summit", tier: "regional" },
  { shortName: "CBIS", name: "Caribbean Business & Industry Summit", tier: "regional" },
  { shortName: "CHWIS", name: "Caribbean Health, Wellness & Innovation Summit", tier: "regional" },
  { shortName: "CIS", name: "Caribbean Investment Summit", tier: "regional" },
];

export interface EcosystemEdge {
  id: string;
  from: EcosystemGroupId;
  to: EcosystemGroupId;
  kind: EcosystemEdgeKind;
  label: string;
}

export interface EcosystemWalkStep {
  id: string;
  step: string;
  title: string;
  caption: string;
  focusGroups: readonly EcosystemGroupId[];
  focusKinds?: readonly EcosystemEdgeKind[];
}

/** Kinds of sovereign record a government holds itself — shown as icons in the Local government data card.
 * These are categories of store, not a claim that each is already connected. */
export type SovereignDataStoreIcon =
  | "vat" | "customs" | "revenue" | "treasury" | "civil" | "land"
  | "companies" | "borders" | "social" | "health" | "education" | "permits";

export const SOVEREIGN_DATA_STORES: readonly { id: SovereignDataStoreIcon; label: string }[] = [
  { id: "vat", label: "VAT & sales tax" },
  { id: "customs", label: "Customs & excise" },
  { id: "revenue", label: "Inland revenue" },
  { id: "treasury", label: "Treasury & budget" },
  { id: "civil", label: "Civil registry" },
  { id: "land", label: "Land & property" },
  { id: "companies", label: "Companies registry" },
  { id: "borders", label: "Immigration & ports" },
  { id: "social", label: "Social security" },
  { id: "health", label: "Health records" },
  { id: "education", label: "Education records" },
  { id: "permits", label: "Permits & licences" },
];

export const ECOSYSTEM_VIEWBOX = { w: 1200, h: 2135 } as const;

export const ECOSYSTEM_GROUPS: readonly EcosystemGroup[] = [
  {
    id: "national-data",
    title: "National data",
    subtitle: "Stats office, central bank, IMF / World Bank / ECCB",
    whyItMatters:
      "Anchors every forecast and brief in verified national statistics and global benchmarks instead of scattered spreadsheets.",
    drillNodeId: "brain-sources",
    x: 68,
    y: 44,
    w: 304,
    h: 315,
    icon: "national",
  },
  {
    id: "local-data",
    title: "Local government data",
    subtitle: "Ministries, statutory bodies, parishes, permits",
    whyItMatters:
      "Captures operational ground truth from inside ministries and registries — kept strictly behind the sovereign firewall.",
    drillNodeId: "local-data",
    x: 760,
    y: 44,
    w: 310,
    h: 315,
    insideFirewall: true,
    icon: "local",
  },
  {
    id: "brain",
    title: "Second Brain",
    subtitle: "Sovereign national record · behind the government firewall",
    whyItMatters:
      "The living hub of the entire ecosystem: reconciles national and local data into one cited, sovereign source of truth.",
    drillNodeId: "brain",
    x: 425,
    y: 420,
    w: 350,
    h: 336,
    hub: true,
    insideFirewall: true,
    icon: "brain",
  },
  {
    id: "egov",
    title: "E-government systems",
    subtitle: "Ministry OS for every portfolio · services, permits, payments",
    whyItMatters:
      "Every ministry runs on its own Ministry OS — service desk, case workspace, approvals lane, budget tracker, KPI board and communications outbox — turning duties into fast digital services and feeding live telemetry back to the Brain.",
    drillNodeId: "egov",
    x: 48,
    y: 803,
    w: 324,
    h: 480,
    icon: "egov",
    items: Object.values(PORTFOLIO_TEMPLATES).map((t) => ({
      code: t.systemName,
      label: t.isGeneral ? "Any other ministry" : t.label,
      drillNodeId: `ministry-os-${t.typeId}`,
    })),
  },
  {
    id: "chambers",
    title: "Ten Chambers",
    subtitle: "Analysis, scenarios, FDI, cabinet & delivery",
    whyItMatters:
      "Ten specialised intelligence engines that turn Second Brain facts into tested scenarios, sector plans and Cabinet briefs.",
    drillNodeId: "chambers",
    x: 396,
    y: 803,
    w: 400,
    h: 548,
    emphasis: true,
    icon: "chambers",
    items: CHAMBERS.map((c) => ({
      code: c.index,
      label: c.title,
      drillNodeId: `chamber-${c.index}`,
    })),
  },
  {
    id: "activation",
    title: "Activation",
    subtitle: "Events that turn verified national data into foreign direct investment",
    whyItMatters:
      "Chambers prepare the national case; local, regional and global events present it to investors, diaspora and lenders — feeding leads and FDI pledges back into the Second Brain and Desk.",
    drillNodeId: "activation",
    x: 842,
    y: 803,
    w: 322,
    h: 975,
    icon: "activation",
    items: ACTIVATION_EVENTS.map((ev) => ({
      code: ev.shortName,
      label: ev.name,
    })),
  },
  {
    id: "desk",
    title: "Minister’s Desk",
    subtitle: "Decide, approve, act — one working screen",
    whyItMatters:
      "Brings Chamber briefs, live portfolio numbers, e-government bottlenecks and event commitments into one daily decision screen.",
    drillNodeId: "desk",
    x: 396,
    y: 1385,
    w: 400,
    h: 340,
    icon: "desk",
  },
  {
    id: "comms",
    title: "Effective communications",
    subtitle: "Press desk, ministry campaigns, investor packs",
    whyItMatters:
      "Ensures every public release, campaign and investor answer is two-official verified and consistent — with results flowing back in.",
    drillNodeId: "comms",
    x: 430,
    y: 1771,
    w: 340,
    h: 330,
    icon: "comms",
  },
];

export const ECOSYSTEM_EDGES: readonly EcosystemEdge[] = [
  { id: "nat-brain", from: "national-data", to: "brain", kind: "in", label: "Verified national & global feeds" },
  { id: "loc-brain", from: "local-data", to: "brain", kind: "in", label: "Private ministry & registry feeds" },
  { id: "brain-chambers", from: "brain", to: "chambers", kind: "out", label: "Cited national facts" },
  { id: "brain-egov", from: "brain", to: "egov", kind: "out", label: "Standards & verified records" },
  { id: "brain-activation", from: "brain", to: "activation", kind: "out", label: "Verified briefs & sector data" },
  { id: "egov-chambers", from: "egov", to: "chambers", kind: "in", label: "Service bottlenecks & telemetry" },
  { id: "chambers-activation", from: "chambers", to: "activation", kind: "out", label: "Investment-ready sector agendas" },
  { id: "chambers-desk", from: "chambers", to: "desk", kind: "out", label: "Decision-ready briefs" },
  { id: "egov-desk", from: "egov", to: "desk", kind: "in", label: "Live approvals & delivery status" },
  { id: "desk-egov", from: "desk", to: "egov", kind: "out", label: "Portfolio service systems & citizen approvals" },
  { id: "activation-desk", from: "activation", to: "desk", kind: "in", label: "Investor leads & FDI pledges" },
  { id: "desk-comms", from: "desk", to: "comms", kind: "out", label: "Approved decisions & releases" },
  { id: "comms-brain", from: "comms", to: "brain", kind: "feedback", label: "Results & coverage back in" },
  { id: "egov-brain", from: "egov", to: "brain", kind: "feedback", label: "Operational outcomes back in" },
  { id: "activation-brain", from: "activation", to: "brain", kind: "feedback", label: "Commitments & leads back in" },
];

export const ECOSYSTEM_WALKTHROUGH: readonly EcosystemWalkStep[] = [
  {
    id: "walk-data",
    step: "1 of 7",
    title: "National & local data flow in",
    caption:
      "Official statistics, global benchmarks and private ministry records feed continuously into one place.",
    focusGroups: ["national-data", "local-data", "brain"],
    focusKinds: ["in"],
  },
  {
    id: "walk-brain",
    step: "2 of 7",
    title: "The Second Brain holds the sovereign record",
    caption:
      "Behind the government firewall, every figure, document and ministry mandate is reconciled and cited.",
    focusGroups: ["brain", "national-data", "local-data"],
  },
  {
    id: "walk-chambers",
    step: "3 of 7",
    title: "Ten Chambers turn data into strategy",
    caption:
      "Economic modelling, FDI targeting, policy scenarios and Cabinet preparation all run on the same live record.",
    focusGroups: ["brain", "chambers"],
    focusKinds: ["out"],
  },
  {
    id: "walk-desk",
    step: "4 of 7",
    title: "Ministers decide from one screen",
    caption:
      "Chamber briefs, portfolio numbers and approvals land on the Minister’s Desk so leadership acts with clarity.",
    focusGroups: ["chambers", "desk", "comms"],
    focusKinds: ["out"],
  },
  {
    id: "walk-portfolios",
    step: "5 of 7",
    title: "Every minister gets a service system wired to e-government",
    caption:
      "Generated from the Second Brain’s ministry roster, each portfolio automates its citizen duties and plugs straight into the e-government layer.",
    focusGroups: ["desk", "egov", "brain"],
  },
  {
    id: "walk-pillars",
    step: "6 of 7",
    title: "Activation derives FDI across local, regional & global reach",
    caption:
      "Chambers prepare the case; local, regional and global events present it to investors — leads and FDI pledges flow back into the Second Brain and Desk.",
    focusGroups: ["egov", "activation", "brain", "chambers", "desk"],
  },
  {
    id: "walk-loop",
    step: "7 of 7",
    title: "Every result feeds back into the Brain",
    caption:
      "Public releases, investor commitments and service outcomes return to the Second Brain so the country learns continuously.",
    focusGroups: ["comms", "egov", "activation", "brain"],
    focusKinds: ["feedback"],
  },
];