/**
 * Shared verb-based navigation clusters for the country workspace and homepage Chamber cards.
 */
export type WorkspaceVerb = "know" | "plan" | "invest" | "decide" | "communicate";

export type WorkspaceNavItem = {
  label: string;
  /** Path template using `$code` for the country code. */
  to: string;
};

export type WorkspaceNavGroup = {
  id: "overview" | WorkspaceVerb | "settings";
  label: string;
  items: WorkspaceNavItem[];
};

/** Maps Chamber codes (01–10) to the five shared job verbs. */
export const CHAMBER_VERB_LABELS: Record<string, { verb: WorkspaceVerb; label: string }> = {
  "01": { verb: "know", label: "Know" },
  "02": { verb: "plan", label: "Plan" },
  "03": { verb: "plan", label: "Plan" },
  "04": { verb: "invest", label: "Invest" },
  "05": { verb: "communicate", label: "Communicate" },
  "06": { verb: "decide", label: "Decide" },
  "07": { verb: "decide", label: "Decide" },
  "08": { verb: "plan", label: "Plan" },
  "09": { verb: "plan", label: "Plan" },
  "10": { verb: "plan", label: "Plan" },
};

export const COUNTRY_WORKSPACE_NAV: WorkspaceNavGroup[] = [
  {
    id: "overview",
    label: "Overview",
    items: [
      { label: "Country brief", to: "/console/$code" },
      { label: "Minister's Office", to: "/console/$code/office" },
    ],
  },
  {
    id: "know",
    label: "Know",
    items: [
      { label: "National Ledger", to: "/admin/countries/$code/ledger" },
      { label: "Second Brain & Data", to: "/admin/countries/$code/data" },
      { label: "Sovereign Eye", to: "/admin/countries/$code/godseye" },
      { label: "Standards", to: "/admin/countries/$code/standards" },
      { label: "Global context", to: "/admin/countries/$code/global" },
    ],
  },
  {
    id: "plan",
    label: "Plan",
    items: [
      { label: "Scenarios", to: "/admin/countries/$code/scenarios" },
      { label: "Sector studio", to: "/admin/countries/$code/studio" },
      { label: "Digital Government", to: "/admin/countries/$code/egov" },
      { label: "Mandate compact", to: "/admin/countries/$code/mandate-compact" },
    ],
  },
  {
    id: "invest",
    label: "Invest",
    items: [
      { label: "Investments", to: "/admin/countries/$code/investments" },
      { label: "Investors", to: "/admin/countries/$code/investors" },
      { label: "Portfolio", to: "/admin/countries/$code/portfolio" },
    ],
  },
  {
    id: "decide",
    label: "Decide",
    items: [
      { label: "Cabinet", to: "/admin/countries/$code/cabinet" },
      { label: "Executive", to: "/admin/countries/$code/executive" },
      { label: "Persona Lab", to: "/admin/countries/$code/personas" },
    ],
  },
  {
    id: "communicate",
    label: "Communicate",
    items: [
      { label: "Narrative signals", to: "/admin/countries/$code/narrative" },
      { label: "Comms library", to: "/admin/countries/$code/narrative/library" },
      { label: "Opposition", to: "/admin/countries/$code/narrative/opposition" },
      { label: "Reputation", to: "/admin/countries/$code/reputation" },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    items: [
      { label: "Onboarding", to: "/admin/countries/$code/onboard" },
      { label: "Visuals", to: "/admin/countries/$code/viz" },
    ],
  },
];