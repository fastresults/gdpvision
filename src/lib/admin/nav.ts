export type AdminNavLink = {
  id: string;
  label: string;
  to: string;
  exact?: boolean;
  keywords?: string[];
  description?: string;
};

export type AdminNavGroup = {
  id: string;
  label: string;
  description: string;
  links: AdminNavLink[];
};

export type CountryWorkspaceLink = {
  id: string;
  label: string;
  /** Route template using `$code`. */
  to: string;
  chamber?: string;
  keywords?: string[];
};

export type AdminSearchItem = {
  id: string;
  label: string;
  group: string;
  to: string;
  params?: Record<string, string>;
  keywords: string[];
};

export type RecentAdminPage = {
  path: string;
  label: string;
  group: string;
};

export const ADMIN_OVERVIEW_LINK: AdminNavLink = {
  id: "overview",
  label: "Overview",
  to: "/admin",
  exact: true,
  keywords: ["home", "dashboard", "admin", "overview", "start"],
  description: "Admin home with quick links and live counts.",
};

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    id: "sell",
    label: "Sell & Present",
    description: "Manage the five client proposals, guided tours and pro forma models.",
    links: [
      { id: "proposals", label: "Proposals (1–5)", to: "/admin/proposals", keywords: ["present", "pitch", "links", "briefing", "client"] },
      { id: "tours", label: "Tours", to: "/admin/tours", keywords: ["video", "puck", "walkthrough", "narration"] },
      { id: "proforma", label: "Pro forma", to: "/admin/proforma", keywords: ["finance", "pricing", "model", "revenue"] },
    ],
  },
  {
    id: "activation",
    label: "Activation & Media",
    description: "Run GDP Events summits, press coverage and media scanning.",
    links: [
      { id: "events-admin", label: "Events Admin", to: "/events-admin", keywords: ["summit", "forum", "registrations", "editions"] },
      { id: "pr", label: "PR & Media", to: "/admin/pr", keywords: ["press", "communications", "releases"] },
      { id: "media-scan", label: "Media scan", to: "/admin/media-scan", keywords: ["news", "monitoring", "scan"] },
    ],
  },
  {
    id: "knowledge",
    label: "Knowledge & Data",
    description: "Curate the Second Brain, regional indices, documents and scorecards.",
    links: [
      { id: "brain", label: "Second Brain", to: "/admin/brain", keywords: ["corpus", "memory", "knowledge", "sources"] },
      { id: "indices", label: "Caribbean Indices", to: "/admin/indices", keywords: ["benchmarks", "caricom", "oecs", "rankings"] },
      { id: "documents", label: "Documents", to: "/admin/documents", keywords: ["files", "reports", "pdfs", "library"] },
      { id: "scorecards", label: "Scorecards", to: "/admin/scorecards", keywords: ["kpis", "metrics", "grades", "performance"] },
    ],
  },
  {
    id: "quality",
    label: "Quality & Audit",
    description: "Verify corpus integrity, ledger checks, keying audits and system activity.",
    links: [
      { id: "corpus-audit", label: "Corpus audit", to: "/admin/corpus-audit", keywords: ["duplicates", "sources", "health"] },
      { id: "ledger-qa", label: "Ledger QA", to: "/admin/ledger-qa", keywords: ["quality", "cascade", "verification", "gdp"] },
      { id: "audits-keying", label: "Keying audit", to: "/admin/audits/keying", keywords: ["keys", "dedup", "integrity"] },
      { id: "audits-log", label: "Audit log", to: "/admin/audits/log", keywords: ["history", "changes", "security"] },
      { id: "activity", label: "Activity", to: "/admin/activity", keywords: ["events", "usage", "telemetry", "logs"] },
    ],
  },
  {
    id: "people",
    label: "People & Access",
    description: "Manage user accounts, role bindings, invitations and partner API keys.",
    links: [
      { id: "users", label: "Users", to: "/admin/users", keywords: ["roles", "bindings", "accounts", "permissions"] },
      { id: "invitations", label: "Invitations", to: "/admin/invitations", keywords: ["invite", "onboarding", "access"] },
      { id: "partner-keys", label: "Partner API keys", to: "/admin/partner-keys", keywords: ["api", "tokens", "integrations"] },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    description: "Configure instance settings and GitHub repository sync.",
    links: [
      { id: "config", label: "Configuration", to: "/config", keywords: ["settings", "instance", "flags"] },
      { id: "github", label: "GitHub", to: "/admin/github", keywords: ["repo", "code", "sync", "commits"] },
    ],
  },
];

export const CHAMBER_NAV_ITEMS: CountryWorkspaceLink[] = [
  { id: "ch01", chamber: "01", label: "01 · National Data Ledger", to: "/admin/countries/$code/ledger", keywords: ["chamber 1", "chamber 01", "ledger", "gdp", "sectors"] },
  { id: "ch02", chamber: "02", label: "02 · Ministry Growth", to: "/admin/countries/$code/portfolio", keywords: ["chamber 2", "chamber 02", "ministry", "portfolios"] },
  { id: "ch03", chamber: "03", label: "03 · Policy Scenarios", to: "/admin/countries/$code/scenarios", keywords: ["chamber 3", "chamber 03", "scenarios", "policy"] },
  { id: "ch04", chamber: "04", label: "04 · Investment Studio", to: "/admin/countries/$code/investments", keywords: ["chamber 4", "chamber 04", "fdi", "investments"] },
  { id: "ch05", chamber: "05", label: "05 · Narrative & Comms", to: "/admin/countries/$code/narrative", keywords: ["chamber 5", "chamber 05", "narrative", "signals", "comms"] },
  { id: "ch06", chamber: "06", label: "06 · Cabinet Decisions", to: "/admin/countries/$code/cabinet", keywords: ["chamber 6", "chamber 06", "cabinet", "agenda", "minutes"] },
  { id: "ch07", chamber: "07", label: "07 · Persona Lab", to: "/admin/countries/$code/personas", keywords: ["chamber 7", "chamber 07", "personas", "studies", "electorate"] },
  { id: "ch08", chamber: "08", label: "08 · Mandate Compact", to: "/admin/countries/$code/mandate-compact", keywords: ["chamber 8", "chamber 08", "mandate", "accountability"] },
  { id: "ch09", chamber: "09", label: "09 · Digital Government", to: "/admin/countries/$code/egov", keywords: ["chamber 9", "chamber 09", "egov", "digital", "prd"] },
  { id: "ch10", chamber: "10", label: "10 · Sector Studio", to: "/admin/countries/$code/studio", keywords: ["chamber 10", "studio", "threats", "sectors"] },
];

export const COUNTRY_WORKSPACE_PRIMARY: CountryWorkspaceLink[] = [
  { id: "cw-brief", label: "Country Brief", to: "/console/$code", keywords: ["brief", "console", "summary"] },
  { id: "cw-onboard", label: "Onboarding", to: "/admin/countries/$code/onboard", keywords: ["onboarding", "stages", "setup"] },
  { id: "cw-ledger", label: "National Ledger", to: "/admin/countries/$code/ledger", keywords: ["ledger", "gdp", "sectors"] },
  { id: "cw-office", label: "Minister's Desk", to: "/console/$code/office", keywords: ["minister", "desk", "office"] },
  { id: "cw-data", label: "Second Brain & Data", to: "/admin/countries/$code/data", keywords: ["data", "sources", "brain"] },
];

export const COUNTRY_WORKSPACE_EXTRA: CountryWorkspaceLink[] = [
  { id: "cw-reputation", label: "Reputation", to: "/admin/countries/$code/reputation", keywords: ["reputation", "trust", "sentiment"] },
  { id: "cw-investors", label: "Investors", to: "/admin/countries/$code/investors", keywords: ["investors", "fdi", "leads"] },
  { id: "cw-executive", label: "Executive", to: "/admin/countries/$code/executive", keywords: ["executive", "prime minister"] },
  { id: "cw-godseye", label: "Sovereign Eye", to: "/admin/countries/$code/godseye", keywords: ["godseye", "sovereign eye", "map"] },
  { id: "cw-government", label: "Government", to: "/admin/countries/$code/government", keywords: ["government", "ministries"] },
  { id: "cw-standards", label: "Standards", to: "/admin/countries/$code/standards", keywords: ["standards", "indices"] },
  { id: "cw-global", label: "Global Context", to: "/admin/countries/$code/global", keywords: ["global", "context", "world"] },
  { id: "cw-sector", label: "Sector Plans", to: "/admin/countries/$code/sector", keywords: ["sector", "plans"] },
  { id: "cw-viz", label: "Visuals", to: "/admin/countries/$code/viz", keywords: ["visuals", "charts", "viz"] },
];

/**
 * Admin route files under `src/routes/_authenticated/admin/` that are layouts,
 * redirects, or nested detail/sub-views rather than top-level menu entries.
 */
export const ADMIN_HIDDEN_ROUTE_PATTERNS: string[] = [
  "route.tsx",
  "index.tsx",
  "events.tsx", // redirects to /events-admin/events
  "briefing-links.tsx", // redirects to /admin/proposals
  "countries.index.tsx", // linked from Country Workspace header
  "country.$code.tsx", // legacy country detail view
];

export function resolveCountryPath(template: string, code: string): string {
  return template.replace("$code", code);
}

export function buildAdminSearchItems(countryCode: string): AdminSearchItem[] {
  const items: AdminSearchItem[] = [
    {
      id: ADMIN_OVERVIEW_LINK.id,
      label: ADMIN_OVERVIEW_LINK.label,
      group: "Admin",
      to: ADMIN_OVERVIEW_LINK.to,
      keywords: ADMIN_OVERVIEW_LINK.keywords ?? [],
    },
    {
      id: "all-countries",
      label: "All Countries",
      group: "Country Workspace",
      to: "/admin/countries",
      keywords: ["countries", "directory", "list", "nations"],
    },
  ];

  for (const item of [...COUNTRY_WORKSPACE_PRIMARY, ...CHAMBER_NAV_ITEMS, ...COUNTRY_WORKSPACE_EXTRA]) {
    items.push({
      id: `${item.id}-${countryCode}`,
      label: `${item.label} (${countryCode})`,
      group: item.chamber ? `Chambers · ${countryCode}` : `Country Workspace · ${countryCode}`,
      to: item.to,
      params: { code: countryCode },
      keywords: [...(item.keywords ?? []), countryCode.toLowerCase()],
    });
  }

  for (const group of ADMIN_NAV_GROUPS) {
    for (const link of group.links) {
      items.push({
        id: link.id,
        label: link.label,
        group: group.label,
        to: link.to,
        keywords: [...(link.keywords ?? []), group.label.toLowerCase()],
      });
    }
  }

  for (let slot = 1; slot <= 5; slot++) {
    items.push({
      id: `proposal-slot-${slot}`,
      label: `Proposal ${slot} (Live Deck)`,
      group: "Sell & Present",
      to: `/present/${slot}`,
      keywords: [`proposal ${slot}`, `present ${slot}`, `slot ${slot}`, "deck", "pitch"],
    });
  }

  return items;
}

export type AdminNavMatch = {
  groupId: string;
  groupLabel: string;
  itemLabel: string;
  itemTo: string;
  countryCode?: string;
};

export function findAdminNavMatch(pathname: string): AdminNavMatch | null {
  if (pathname === "/admin" || pathname === "/admin/") {
    return { groupId: "overview", groupLabel: "Admin", itemLabel: "Overview", itemTo: "/admin" };
  }

  const countryMatch = pathname.match(/^\/(?:admin\/countries|console)\/([^/]+)(?:\/(.*))?$/);
  if (countryMatch && countryMatch[1]) {
    const code = countryMatch[1].toUpperCase();
    const allCountryItems = [...CHAMBER_NAV_ITEMS, ...COUNTRY_WORKSPACE_PRIMARY, ...COUNTRY_WORKSPACE_EXTRA];
    for (const item of allCountryItems) {
      const resolved = resolveCountryPath(item.to, code);
      if (pathname === resolved || pathname.startsWith(`${resolved}/`)) {
        return {
          groupId: "country",
          groupLabel: `Country · ${code}`,
          itemLabel: item.label,
          itemTo: resolved,
          countryCode: code,
        };
      }
    }
    return {
      groupId: "country",
      groupLabel: `Country · ${code}`,
      itemLabel: "Workspace",
      itemTo: `/admin/countries/${code}/onboard`,
      countryCode: code,
    };
  }

  if (pathname === "/admin/countries") {
    return { groupId: "country", groupLabel: "Country Workspace", itemLabel: "All Countries", itemTo: "/admin/countries" };
  }

  for (const group of ADMIN_NAV_GROUPS) {
    for (const link of group.links) {
      if (link.exact ? pathname === link.to : pathname === link.to || pathname.startsWith(`${link.to}/`)) {
        return { groupId: group.id, groupLabel: group.label, itemLabel: link.label, itemTo: link.to };
      }
    }
  }

  return null;
}

const COUNTRY_STORAGE_KEY = "gdpvision:admin-country";
const RECENT_STORAGE_KEY = "gdpvision:admin-recent";

export function readSelectedAdminCountry(fallback = "ATG"): string {
  if (typeof window === "undefined") return fallback;
  try {
    return window.localStorage.getItem(COUNTRY_STORAGE_KEY) || fallback;
  } catch {
    return fallback;
  }
}

export function saveSelectedAdminCountry(code: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(COUNTRY_STORAGE_KEY, code);
  } catch {
    // ignore storage errors
  }
}

export function readRecentAdminPages(): RecentAdminPage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 5).filter(
      (x): x is RecentAdminPage =>
        typeof x === "object" &&
        x !== null &&
        typeof (x as RecentAdminPage).path === "string" &&
        typeof (x as RecentAdminPage).label === "string",
    );
  } catch {
    return [];
  }
}

export function recordRecentAdminPage(entry: RecentAdminPage): RecentAdminPage[] {
  const existing = readRecentAdminPages().filter((item) => item.path !== entry.path);
  const next = [entry, ...existing].slice(0, 5);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}