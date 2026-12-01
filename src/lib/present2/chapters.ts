// @domain present2
// @tables none
// @ui src/components/present2/Present2Deck.tsx, src/components/present2/BriefingVisuals.tsx
//
// Typed briefing content for /present2 ("The Caribbean Growth Briefing").
// Plain public language, senior-economist perspective, no guaranteed growth claims.

export type PillarId =
  | "foundation"
  | "decide"
  | "forecast"
  | "invest"
  | "communicate"
  | "outward";

export interface ChapterMeta {
  num: string;
  id: string;
  shortLabel: string;
  pillar: PillarId;
  eyebrow: string;
  title: string;
  lead: string;
}

export const PILLAR_LABELS: Record<PillarId, { label: string; accentVar: string }> = {
  foundation: { label: "Second Brain 2.0", accentVar: "--sector-01" },
  decide: { label: "Decide", accentVar: "--sector-03" },
  forecast: { label: "Forecast & Withstand", accentVar: "--sector-09" },
  invest: { label: "Invest & Finance", accentVar: "--sector-07" },
  communicate: { label: "Communicate & Inform", accentVar: "--sector-04" },
  outward: { label: "Outward Platforms", accentVar: "--sector-10" },
};

export const CHAPTERS: ChapterMeta[] = [
  {
    num: "01",
    id: "opening",
    shortLabel: "Opening",
    pillar: "foundation",
    eyebrow: "Caribbean Growth Briefing",
    title: "Navigating the Caribbean decade",
    lead: "Small island states face concentrated sectors, external shocks and high borrowing costs. GDPVision gives governments one trusted data foundation to decide, forecast, attract capital and keep the public informed.",
  },
  {
    num: "02",
    id: "the-gap",
    shortLabel: "The gap",
    pillar: "foundation",
    eyebrow: "The Structural Constraint",
    title: "Why island economies lose investment and concessional loans",
    lead: "Lenders and foreign investors rarely walk away because an island lacks opportunity. They walk away when national data arrives late, ministries disagree on the baseline, and project files do not match institutional standards.",
  },
  {
    num: "03",
    id: "foundation",
    shortLabel: "Second Brain",
    pillar: "foundation",
    eyebrow: "Pillar 0 · The Foundation",
    title: "Second Brain 2.0: public benchmarks blended with sovereign records",
    lead: "Global data from the World Bank, IMF, UN, ECCB and CDB streams in alongside private ministry records held in the government Vault. The government holds the switch, two named officials approve anything leaving the Vault, and every figure traces to its source.",
  },
  {
    num: "04",
    id: "decide",
    shortLabel: "Decide",
    pillar: "decide",
    eyebrow: "Pillar 1 · Decide",
    title: "Ten Chambers, one traceable record",
    lead: "Every ministry works from the same National Data Ledger, tests policy reactions in the Persona Lab before launch, interrogates every number with Explain, and takes options into Cabinet with clear trade-offs.",
  },
  {
    num: "05",
    id: "forecast",
    shortLabel: "Forecast",
    pillar: "forecast",
    eyebrow: "Pillar 2 · Forecast & Withstand",
    title: "Test a sector shock before it hits the budget",
    lead: "Model how a drop in tourism arrivals, a fuel price spike, a major storm or a shift in external inflows ripples through GDP, employment and the primary fiscal balance — then compare policy levers side by side.",
  },
  {
    num: "06",
    id: "withstand",
    shortLabel: "Crisis",
    pillar: "forecast",
    eyebrow: "Pillar 2 · Crisis Playbook",
    title: "From early signal to coordinated recovery",
    lead: "When a shock strikes, speed and credibility determine the cost of recovery. GDPVision links detection, fiscal modelling, Cabinet decisions, public communication and recovery tracking in one sequence.",
  },
  {
    num: "07",
    id: "invest",
    shortLabel: "Invest (FDI)",
    pillar: "invest",
    eyebrow: "Pillar 3 · Attract Foreign Direct Investment",
    title: "Turn national opportunities into investor-ready files",
    lead: "Foreign capital moves where risk is legible. GDPVision packages sector dossiers, CIPWS public-works pipelines and GDP-reconciled capital flows into the exact structure international investors review.",
  },
  {
    num: "08",
    id: "finance",
    shortLabel: "Loans",
    pillar: "invest",
    eyebrow: "Pillar 3 · Institutional Financing",
    title: "Package loans and grants to global standards",
    lead: "Whether negotiating with the IMF, World Bank, Caribbean Development Bank or credit rating agencies, every table, debt-sustainability check and fiscal ratio is already reconciled and cited.",
  },
  {
    num: "09",
    id: "communicate",
    shortLabel: "Comms",
    pillar: "communicate",
    eyebrow: "Pillar 4 · Communicate & Inform",
    title: "Manage national, regional and global narratives",
    lead: "Economic policy only holds when the electorate, regional partners and global markets understand it. Narrator monitors press and signals by priority (P1–P4) so government responds with verified facts, not guesswork.",
  },
  {
    num: "10",
    id: "outward",
    shortLabel: "Platforms",
    pillar: "outward",
    eyebrow: "Pillar 5 · Outward Platforms",
    title: "What you put out to the world to grow",
    lead: "A strong internal record becomes an outward growth engine when published through eGov portals, sector investment summits, a scoped partner data API and signed-off Caribbean index editions.",
  },
  {
    num: "11",
    id: "standards",
    shortLabel: "Standards",
    pillar: "invest",
    eyebrow: "Global Alignment",
    title: "Built on the frameworks the world already measures",
    lead: "Rather than inventing a parallel scoring system, GDPVision aligns national data directly to the ten global measuring bodies whose benchmarks shape sovereign ratings, lending terms and investor mandates.",
  },
  {
    num: "12",
    id: "close",
    shortLabel: "Close",
    pillar: "foundation",
    eyebrow: "GDPVision · The Economic Growth & Development Engine",
    title: "Growth built on trusted data",
    lead: "One sovereign Second Brain. Four working engines. Ten Chambers under government control — ready for Cabinet, lenders, investors and citizens.",
  },
];

export const OPENING_CONSTRAINTS = [
  {
    figure: "1–2 sectors",
    label: "Concentrated revenue base",
    detail: "Tourism, commodities or external inflows often carry over half of foreign-exchange earnings, amplifying any external shock.",
  },
  {
    figure: "12–24 mo",
    label: "Data lag in global tables",
    detail: "Delayed national accounts leave governments negotiating loans and investor terms on outdated baselines.",
  },
  {
    figure: "3 audiences",
    label: "Cabinet, markets & voters",
    detail: "Every major decision must hold up inside Cabinet, pass institutional lender scrutiny and earn public trust at home.",
  },
];

export const DATA_GAP_COMPARISON = [
  {
    dimension: "Baseline data",
    without: "Fragmented ministry spreadsheets; conflicting GDP and fiscal totals.",
    withPlatform: "One National Data Ledger reconciling global feeds with sovereign records.",
  },
  {
    dimension: "Shock response",
    without: "Weeks spent assembling ad-hoc estimates after a storm or price spike.",
    withPlatform: "Pre-wired sector elasticities and Cabinet playbooks tested in hours.",
  },
  {
    dimension: "Lender & investor files",
    without: "Custom PDF packs rebuilt from scratch for every IMF, CDB or FDI mission.",
    withPlatform: "Cited dossiers, CIPWS pipelines and Caribbean index editions ready on demand.",
  },
  {
    dimension: "Public communication",
    without: "Reactive press responses after rumours outpace official figures.",
    withPlatform: "P1–P4 signal monitoring linked directly to verified Second Brain facts.",
  },
];

export const CHAMBER_PILLAR_MAP: Record<string, PillarId> = {
  "01": "foundation",
  "02": "decide",
  "03": "forecast",
  "04": "invest",
  "05": "decide",
  "06": "decide",
  "07": "communicate",
  "08": "forecast",
  "09": "outward",
  "10": "invest",
};

export const CRISIS_PLAYBOOK = [
  {
    step: "01",
    phase: "Detect",
    window: "Hours 0–6",
    action: "Narrator flags P1 regional/global signals alongside customs, arrivals and utility anomalies.",
  },
  {
    step: "02",
    phase: "Model",
    window: "Hours 6–24",
    action: "Policy Scenario Engine quantifies GDP, jobs and primary fiscal impact across affected sectors.",
  },
  {
    step: "03",
    phase: "Decide",
    window: "Days 1–3",
    action: "Cabinet compares targeted relief, liquidity lines and capital-budget reallocation with trade-offs visible.",
  },
  {
    step: "04",
    phase: "Communicate",
    window: "Days 1–7",
    action: "Coordinated briefings reach citizens, diaspora, tour operators and lenders with one verified set of numbers.",
  },
  {
    step: "05",
    phase: "Recover",
    window: "Weeks 2–24",
    action: "CIPWS tracks reconstruction milestones and feeds verified progress back into the Second Brain.",
  },
];

export const FDI_PIPELINE = [
  {
    stage: "01",
    label: "National Opportunity",
    detail: "Priority sectors identified from national growth strategy, capital flows and regional gaps.",
  },
  {
    stage: "02",
    label: "Sourced Sector Dossier",
    detail: "Market size, workforce, regulatory path and ministry contacts compiled with clickable citations.",
  },
  {
    stage: "03",
    label: "Readiness & CIPWS Check",
    detail: "Land, permits, infrastructure dependencies and public-works milestones verified before outreach.",
  },
  {
    stage: "04",
    label: "Investor & Summit Packaging",
    detail: "Presented through GDP Events summits, partner portals and bilateral investor briefings.",
  },
];

export const LOAN_STANDARDS = [
  {
    institution: "IMF (Article IV & Facilities)",
    checks: [
      "Debt sustainability and primary fiscal balance reconciliation",
      "Transparent assumptions behind GDP and revenue projections",
      "Timely macro-fiscal series with source provenance",
    ],
  },
  {
    institution: "World Bank & CDB",
    checks: [
      "Sector diagnostics tied to measurable development outcomes",
      "Climate resilience and capital-project delivery tracking (CIPWS)",
      "Governance and procurement transparency across ministries",
    ],
  },
  {
    institution: "Rating Agencies & Bond Markets",
    checks: [
      "Consistent sovereign narrative backed by verifiable data",
      "Clear shock-absorption capacity and external-inflow diversification",
      "Caribbean index benchmarks (CGX, CHX, CGV, CCX) with Sextant quality scores",
    ],
  },
];

export const COMMS_RINGS = [
  {
    ring: "National",
    audience: "Citizens, parliament, civil service and local press",
    focus: "Explain policy trade-offs in plain language so households see how decisions protect jobs and services.",
  },
  {
    ring: "Regional",
    audience: "CARICOM, OECS, ECCB and neighbouring governments",
    focus: "Align airlift, trade, climate advocacy and shared benchmarking across the Caribbean.",
  },
  {
    ring: "Global",
    audience: "Investors, lenders, travel trade and international media",
    focus: "Project institutional credibility with timely, sourced economic updates and summit visibility.",
  },
];

export const SIGNAL_PRIORITIES = [
  { level: "P1", label: "Immediate sovereign / GDP", desc: "Market-moving policy, fiscal, rating or major shock stories." },
  { level: "P2", label: "Sector & ministry watch", desc: "Tourism, energy, agriculture, trade or regulatory shifts." },
  { level: "P3", label: "Regional context", desc: "Neighbouring island benchmarks and CARICOM developments." },
  { level: "P4", label: "Background signal", desc: "Longer-horizon commentary tracked for emerging trends." },
];

export const OUTWARD_PLATFORMS = [
  {
    name: "eGov Pipeline",
    tag: "Chamber 09",
    summary: "Public-facing digital government portals that turn internal ministry data into citizen and investor services.",
  },
  {
    name: "GDP Events Summits",
    tag: "11 Summit Series",
    summary: "Sector-focused investment summits (Blue Economy, Energy, Housing, Health, Agriculture, Commerce, CIS) synced to the Second Brain.",
  },
  {
    name: "Partner Data API & MCP",
    tag: "Scoped Read-Only",
    summary: "Approved public data, media signals and summit feeds delivered safely to companion apps and advisory tools.",
  },
  {
    name: "Caribbean Index Editions",
    tag: "CGX · CHX · CGV · CCX",
    summary: "Signed-off regional editions with Sextant data-quality scores that benchmark growth, human capital, governance and capital.",
  },
];