import type { WiringNode } from "@/lib/present/platform-wiring";
import { CHAMBERS } from "@/lib/chambers";

export type PortfolioTypeId =
  | "finance"
  | "health"
  | "education"
  | "tourism"
  | "agriculture"
  | "works"
  | "ict_energy"
  | "legal_labour"
  | "foreign_trade"
  | "social"
  | "general";

export type PortfolioIconName =
  | "Landmark"
  | "HeartPulse"
  | "GraduationCap"
  | "Plane"
  | "Wheat"
  | "HardHat"
  | "Zap"
  | "Scale"
  | "Globe"
  | "Users"
  | "Building2";

export type ToolkitIconName =
  | "Inbox"
  | "FolderKanban"
  | "CheckSquare"
  | "Wallet"
  | "Gauge"
  | "Send";

export type ChamberIndex = "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" | "10";

export const CHAMBER_SHORT_LABELS: Record<ChamberIndex, string> = {
  "01": "Ledger",
  "02": "Delivery",
  "03": "Scenarios",
  "04": "Investment",
  "05": "Comms",
  "06": "Cabinet",
  "07": "Personas",
  "08": "Mandate",
  "09": "Digital Gov",
  "10": "Sectors",
};

export interface PortfolioTemplate {
  typeId: PortfolioTypeId;
  label: string;
  shortLabel: string;
  /** Branded Ministry OS instance name, e.g. "Finance OS". */
  systemName: string;
  icon: PortfolioIconName;
  /** Two or three Chambers this Ministry OS draws on most in the blueprint. */
  chambers: readonly ChamberIndex[];
  services: readonly string[];
  dutiesIn: readonly string[];
  automationSteps: readonly string[];
  serviceKpis: readonly string[];
  isGeneral?: boolean;
}

export const UNCONFIRMED_MINISTER_LABEL =
  "Minister not yet confirmed in the Second Brain";

const STANDARD_AUTOMATION = [
  "Digital intake & document check",
  "Verify applicant & rules against the Second Brain",
  "Route to ministry case officer",
  "Minister’s Desk sign-off when threshold applies",
  "Citizen notification & live e-government status",
] as const;

/** The six workspaces every Ministry OS gives a ministry, whatever its portfolio. */
export const MINISTRY_OS_TOOLKIT: readonly {
  label: string;
  shortLabel: string;
  icon: ToolkitIconName;
  detail: string;
}[] = [
  { label: "Service desk", shortLabel: "Service desk", icon: "Inbox", detail: "Citizen and business requests come in through one front door." },
  { label: "Case workspace", shortLabel: "Cases", icon: "FolderKanban", detail: "Officers process, verify and track every case against the Second Brain." },
  { label: "Approvals lane", shortLabel: "Approvals", icon: "CheckSquare", detail: "Escalations rise to the Minister’s Desk when thresholds apply." },
  { label: "Budget & procurement tracker", shortLabel: "Budget", icon: "Wallet", detail: "Allocation, spending, tenders and vendors in one view." },
  { label: "KPI board", shortLabel: "KPIs", icon: "Gauge", detail: "Service speed, backlog and delivery milestones reported to Cabinet." },
  { label: "Communications outbox", shortLabel: "Comms", icon: "Send", detail: "Public notices, parliamentary answers and stakeholder replies." },
] as const;

export const MINISTRY_OS_STRAPLINE =
  "Every ministry, one operating system. Every service, one front door.";

export const PORTFOLIO_TEMPLATES: Record<PortfolioTypeId, PortfolioTemplate> = {
  finance: {
    typeId: "finance",
    label: "Finance & Governance",
    shortLabel: "Finance",
    systemName: "Finance OS",
    icon: "Landmark",
    chambers: ["01", "03", "06"],
    services: [
      "Tax clearance & compliance certificates",
      "Duty concessions & investment waivers",
      "Business & corporate registry filings",
      "Public procurement & vendor registration",
    ],
    dutiesIn: [
      "Taxpayer & investor applications",
      "Fiscal rules & budget ceilings from the Brain",
      "Procurement & PPP submissions",
    ],
    automationSteps: STANDARD_AUTOMATION,
    serviceKpis: [
      "Clearance turnaround (hours)",
      "Concession approval cycle time",
      "Digital filing completion rate",
    ],
  },
  health: {
    typeId: "health",
    label: "Health & Wellness",
    shortLabel: "Health",
    systemName: "Health OS",
    icon: "HeartPulse",
    chambers: ["01", "02", "08"],
    services: [
      "Medical & practitioner licensing",
      "Food handler & facility health permits",
      "Public clinic referrals & benefits",
      "Health inspection & incident reporting",
    ],
    dutiesIn: [
      "Practitioner & facility licence requests",
      "Clinic capacity & public health alerts",
      "Citizen wellness & inspection reports",
    ],
    automationSteps: STANDARD_AUTOMATION,
    serviceKpis: [
      "Permit renewal turnaround",
      "Inspection SLA compliance",
      "Active clinic backlog",
    ],
  },
  education: {
    typeId: "education",
    label: "Education, Culture & Sport",
    shortLabel: "Education",
    systemName: "Education OS",
    icon: "GraduationCap",
    chambers: ["02", "08", "10"],
    services: [
      "Scholarships & tertiary bursaries",
      "School enrolment & transfer requests",
      "Teacher & institution accreditation",
      "Youth, sport & creative grants",
    ],
    dutiesIn: [
      "Student scholarship & enrolment forms",
      "Accreditation & grant applications",
      "School-level attendance & capacity data",
    ],
    automationSteps: STANDARD_AUTOMATION,
    serviceKpis: [
      "Scholarship decision time",
      "Grant disbursement cycle",
      "Accreditation backlog",
    ],
  },
  tourism: {
    typeId: "tourism",
    label: "Tourism, Aviation & Investment",
    shortLabel: "Tourism",
    systemName: "Tourism OS",
    icon: "Plane",
    chambers: ["04", "05", "10"],
    services: [
      "Hotel, villa & tour operator licences",
      "Air-service & charter clearances",
      "Tourism investment incentives",
      "Visitor & hospitality standards grading",
    ],
    dutiesIn: [
      "Hospitality & operator licence filings",
      "Investor & airlift proposals",
      "Arrival & occupancy telemetry",
    ],
    automationSteps: STANDARD_AUTOMATION,
    serviceKpis: [
      "Operator licence turnaround",
      "Investor inquiry response time",
      "Standards inspection rate",
    ],
  },
  agriculture: {
    typeId: "agriculture",
    label: "Agriculture, Lands & Blue Economy",
    shortLabel: "Agriculture",
    systemName: "Agriculture OS",
    icon: "Wheat",
    chambers: ["01", "04", "10"],
    services: [
      "Farmer & fisherfolk registration",
      "Agricultural & marine permits",
      "Land lease & crown-land applications",
      "Input subsidies & extension support",
    ],
    dutiesIn: [
      "Land, fishing & import permit requests",
      "Subsidy & extension service claims",
      "Catch, harvest & food-security records",
    ],
    automationSteps: STANDARD_AUTOMATION,
    serviceKpis: [
      "Permit issuance time",
      "Subsidy turnaround",
      "Registered producer coverage",
    ],
  },
  works: {
    typeId: "works",
    label: "Housing & Public Works",
    shortLabel: "Housing & Works",
    systemName: "Works OS",
    icon: "HardHat",
    chambers: ["02", "06", "08"],
    services: [
      "Building & development permits",
      "Public housing applications",
      "Road, drainage & utility repair tickets",
      "Contractor licensing & inspections",
    ],
    dutiesIn: [
      "Development & housing applications",
      "Citizen infrastructure repair reports",
      "Site inspection & capital project status",
    ],
    automationSteps: STANDARD_AUTOMATION,
    serviceKpis: [
      "Building permit cycle time",
      "Repair ticket resolution rate",
      "Housing allocation backlog",
    ],
  },
  ict_energy: {
    typeId: "ict_energy",
    label: "ICT, Utilities & Energy",
    shortLabel: "ICT & Energy",
    systemName: "Digital OS",
    icon: "Zap",
    chambers: ["04", "09", "10"],
    services: [
      "Utility connection & solar grid permits",
      "Telecom & spectrum authorisations",
      "Service outage & billing escalations",
      "Digital identity & e-service onboarding",
    ],
    dutiesIn: [
      "Connection & renewable-energy requests",
      "Utility outage & quality telemetry",
      "Agency digital-service requests",
    ],
    automationSteps: STANDARD_AUTOMATION,
    serviceKpis: [
      "Connection & grid-tie turnaround",
      "Outage resolution SLA",
      "Digital service uptime",
    ],
  },
  legal_labour: {
    typeId: "legal_labour",
    label: "Legal Affairs, Safety & Labour",
    shortLabel: "Legal & Labour",
    systemName: "Justice OS",
    icon: "Scale",
    chambers: ["06", "08", "09"],
    services: [
      "Work permits & immigration clearances",
      "Civil registry certificates & notarisation",
      "Labour dispute & workplace filings",
      "Public safety & licensing clearances",
    ],
    dutiesIn: [
      "Work permit & civil-record applications",
      "Employer & worker compliance filings",
      "Clearance & legal review queues",
    ],
    automationSteps: STANDARD_AUTOMATION,
    serviceKpis: [
      "Work permit processing days",
      "Certificate issuance turnaround",
      "Dispute resolution cycle",
    ],
  },
  foreign_trade: {
    typeId: "foreign_trade",
    label: "Foreign Affairs & Trade",
    shortLabel: "Foreign & Trade",
    systemName: "Foreign OS",
    icon: "Globe",
    chambers: ["04", "05", "06"],
    services: [
      "Passport, visa & consular services",
      "Import & export trade licences",
      "Diaspora & diplomatic clearances",
      "CARICOM / OECS certificate of origin",
    ],
    dutiesIn: [
      "Consular & travel document requests",
      "Exporter & customs-origin filings",
      "Treaty & bilateral trade schedules",
    ],
    automationSteps: STANDARD_AUTOMATION,
    serviceKpis: [
      "Consular request turnaround",
      "Trade licence approval time",
      "Origin certificate issuance",
    ],
  },
  social: {
    typeId: "social",
    label: "Social & Urban Transformation",
    shortLabel: "Social & Urban",
    systemName: "Social OS",
    icon: "Users",
    chambers: ["02", "05", "08"],
    services: [
      "Social assistance & household benefits",
      "Community & NGO support grants",
      "Senior, youth & disability services",
      "Urban renewal & parish service requests",
    ],
    dutiesIn: [
      "Household benefit & support applications",
      "Community & parish service tickets",
      "Vulnerability & eligibility records",
    ],
    automationSteps: STANDARD_AUTOMATION,
    serviceKpis: [
      "Benefit eligibility turnaround",
      "Case resolution rate",
      "Community grant cycle time",
    ],
  },
  general: {
    typeId: "general",
    label: "Services to the public",
    shortLabel: "Public services",
    systemName: "Public Service OS",
    icon: "Building2",
    chambers: ["02", "08", "09"],
    isGeneral: true,
    services: [
      "Citizen applications & permit intake",
      "Ministry licences & renewals",
      "Public enquiries & case tracking",
      "Ministerial escalations & sign-offs",
    ],
    dutiesIn: [
      "Citizen & business service requests",
      "Ministry mandate & rules from the Brain",
      "Service delivery status updates",
    ],
    automationSteps: STANDARD_AUTOMATION,
    serviceKpis: [
      "Average service turnaround",
      "First-contact resolution rate",
      "Open escalation backlog",
    ],
  },
};

const MATCH_RULES: readonly { typeId: PortfolioTypeId; pattern: RegExp }[] = [
  { typeId: "agriculture", pattern: /\b(agriculture|fisheries|blue economy|food|lands?)\b/i },
  { typeId: "finance", pattern: /\b(finance|treasury|budget|corporate governance|ppp|revenue)\b/i },
  { typeId: "health", pattern: /\b(health|wellness|medical|hospital|environment)\b/i },
  { typeId: "education", pattern: /\b(education|school|creative|sport|culture|youth)\b/i },
  { typeId: "tourism", pattern: /\b(tourism|aviation|hospitality|investment|transport)\b/i },
  { typeId: "works", pattern: /\b(housing|works|infrastructure|planning|public works)\b/i },
  { typeId: "ict_energy", pattern: /\b(ict|information|communication|utilities|energy|digital|technology)\b/i },
  { typeId: "legal_labour", pattern: /\b(legal|attorney|justice|safety|immigration|labour|labor|national security)\b/i },
  { typeId: "foreign_trade", pattern: /\b(foreign|trade|external|diaspora|barbuda|caricom)\b/i },
  { typeId: "social", pattern: /\b(social|urban|welfare|community|transformation)\b/i },
];

const MANDATE_MATCH_RULES: readonly { typeId: PortfolioTypeId; pattern: RegExp }[] = [
  { typeId: "agriculture", pattern: /\b(agriculture|fisheries|blue economy|farming)\b/i },
  { typeId: "finance", pattern: /\b(finance|treasury|fiscal|revenue|corporate governance)\b/i },
  { typeId: "health", pattern: /\b(health|healthcare|wellness|medical|hospital)\b/i },
  { typeId: "education", pattern: /\b(education|school|curriculum|creative industries|sport)\b/i },
  { typeId: "tourism", pattern: /\b(tourism|aviation|hospitality|visitor)\b/i },
  { typeId: "works", pattern: /\b(housing|public works|civil works|roads|infrastructure)\b/i },
  { typeId: "ict_energy", pattern: /\b(ict|icts|telecommunications|utilities|energy|digital)\b/i },
  { typeId: "legal_labour", pattern: /\b(legal|attorney general|justice|public safety|immigration|labour|labor)\b/i },
  { typeId: "foreign_trade", pattern: /\b(foreign affairs|foreign relations|diplomatic|international trade|diaspora)\b/i },
  { typeId: "social", pattern: /\b(social welfare|urban renewal|social protection|social transformation)\b/i },
];

function matchEarliestRule(
  text: string,
  rules: readonly { typeId: PortfolioTypeId; pattern: RegExp }[],
): PortfolioTemplate | null {
  let bestTypeId: PortfolioTypeId | null = null;
  let bestIndex = Number.POSITIVE_INFINITY;
  for (const rule of rules) {
    const m = rule.pattern.exec(text);
    if (m && m.index < bestIndex) {
      bestIndex = m.index;
      bestTypeId = rule.typeId;
    }
  }
  return bestTypeId ? PORTFOLIO_TEMPLATES[bestTypeId] : null;
}

export function matchPortfolioType(
  slugOrTitle: string,
  mandate?: string | null,
): PortfolioTemplate {
  const titleText = slugOrTitle.replace(/[-_]+/g, " ");
  const fromTitle = matchEarliestRule(titleText, MATCH_RULES);
  if (fromTitle) return fromTitle;
  if (mandate) {
    const fromMandate = matchEarliestRule(mandate, MANDATE_MATCH_RULES);
    if (fromMandate) return fromMandate;
  }
  return PORTFOLIO_TEMPLATES.general;
}

function describeChambers(indices: readonly ChamberIndex[]): string {
  return indices
    .map((idx) => {
      const ch = CHAMBERS.find((c) => c.index === idx);
      return ch ? `${ch.index} ${ch.title}` : idx;
    })
    .join(" · ");
}

/** Drill-down schematic for one Ministry OS instance (public catalogue, no records). */
export function buildMinistryOsNode(template: PortfolioTemplate): WiringNode {
  return {
    id: `ministry-os-${template.typeId}`,
    parentId: "systems",
    level: 2,
    step: "Ministry OS",
    title: template.systemName,
    caption: `${template.label} — the ministry’s toolkit and workspaces, wired to the Second Brain, the Minister’s Desk and e-government.`,
    decision: "Which duties does this ministry run digitally end to end, and how fast are citizens served?",
    parts: [
      { label: "Connected Chambers (blueprint)", detail: describeChambers(template.chambers) },
      ...MINISTRY_OS_TOOLKIT.map((t) => ({ label: t.label, detail: t.detail })),
      { label: "Automation", detail: template.automationSteps.join(" → ") },
    ],
    outputs: [...template.services, ...template.serviceKpis.map((k) => `KPI · ${k}`)],
    feedsFrom: ["brain", "desk"],
    feedsTo: ["egov", "desk", "brain"],
  };
}

const UPPER_TOKENS = new Set(["ppp", "ict", "icts", "gdp", "oecs", "caricom"]);
const LOWER_WORDS = new Set(["and", "of", "the", "for", "in"]);

export function formatMinistryName(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word, idx) => {
      const lower = word.toLowerCase();
      if (UPPER_TOKENS.has(lower)) return lower.toUpperCase();
      if (idx > 0 && LOWER_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

export function resolveMinisterDisplay(
  minister: string | null | undefined,
  profileName?: string | null,
): { confirmed: boolean; label: string } {
  const candidate = (profileName ?? minister ?? "").trim();
  if (!candidate) {
    return { confirmed: false, label: UNCONFIRMED_MINISTER_LABEL };
  }
  return { confirmed: true, label: candidate };
}

export interface PortfolioSchematicInput {
  id: string;
  title: string;
  subtitle: string;
  template: PortfolioTemplate;
  countryCode: string;
  deskHref?: string | null;
  egovHref?: string | null;
  egovTitle?: string | null;
}

export function buildPortfolioWiringNode(input: PortfolioSchematicInput): WiringNode {
  const { template } = input;
  const egovNote = input.egovTitle
    ? `Wired to ${input.egovTitle}`
    : "E-government blueprint not yet drafted";
  return {
    id: `portfolio-${input.id}`,
    parentId: "desk",
    level: 2,
    step: template.isGeneral ? "General template" : template.shortLabel,
    title: input.title,
    caption: `${input.subtitle} · ${egovNote}.`,
    decision: "Which citizen services are automated, verified against the Brain, and live in e-government?",
    parts: [
      {
        label: "Connected Chambers (blueprint)",
        detail: describeChambers(template.chambers),
      },
      {
        label: "Ministry duties in",
        detail: template.dutiesIn.join(" · "),
      },
      ...template.automationSteps.map((step, i) => ({
        label: `${i + 1}. ${step}`,
        detail:
          i === 4
            ? egovNote
            : "Automated workflow step connecting the minister’s desk to citizen delivery.",
      })),
    ],
    outputs: [
      ...template.services,
      ...template.serviceKpis.map((k) => `KPI · ${k}`),
    ],
    feedsFrom: ["brain", "desk"],
    feedsTo: ["egov", "desk", "brain"],
  };
}