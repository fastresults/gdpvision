// Single source for the public site's grouped navigation (mega-menu, phone menu and footer).
export type NavEntry = { to: string; hash?: string; label: string; description: string };
export type NavGroup = {
  id: string;
  label: string;
  intro: string;
  links: NavEntry[];
  featured: { to: string; hash?: string; eyebrow: string; title: string; body: string };
  /** Panel is drawn in the GDP Events style language. */
  events?: boolean;
  /** Render a horizontal thumbnail strip instead of the standard links grid. */
  layout?: "thumbnails";
};

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "platform",
    label: "Platform",
    intro: "One government-controlled system for testing and delivering national decisions.",
    links: [
      { to: "/", hash: "instrument", label: "How it works", description: "The ten connected Chambers, from data to delivery." },
      { to: "/", hash: "corpus", label: "Second Brain", description: "The national record every Chamber reads from." },
      { to: "/", hash: "sovereignty", label: "Sovereignty", description: "Government holds the data, the access and the switch." },
      { to: "/vault", label: "The Vault", description: "Where protected national records stay under control." },
    ],
    featured: {
      to: "/present",
      eyebrow: "The briefing",
      title: "See GDPVision in one sitting",
      body: "The full presentation, with live examples from every Chamber.",
    },
  },
  {
    id: "record",
    label: "Proof",
    intro: "Where the numbers come from, and how they are checked.",
    links: [
      { to: "/record", label: "The National Record", description: "The public side of the Second Brain." },
      { to: "/", hash: "measures", label: "Measuring bodies & indexes", description: "The ten international bodies and the Caribbean Indices." },
      { to: "/", hash: "provenance", label: "Provenance", description: "Every figure linked to its source." },
    ],
    featured: {
      to: "/record",
      eyebrow: "Open the record",
      title: "The National Record",
      body: "Trusted data, organised by sector and country.",
    },
  },
  {
    id: "insights",
    label: "Insights",
    intro: "The case, the brief and the thinking behind GDPVision.",
    links: [
      { to: "/business-case", label: "The business case", description: "Economic value first, with sources." },
      { to: "/business-case/brief", label: "The Decision Brief", description: "A country-specific brief you can print." },
      { to: "/business-case/calculator", label: "Value calculator", description: "Estimate the value of faster, better decisions." },
      { to: "/op-eds", label: "The writing", description: "Op-eds on each Chamber and the choices they serve." },
    ],
    featured: {
      to: "/op-eds",
      eyebrow: "Latest writing",
      title: "Op-eds from the Chambers",
      body: "Short essays for leaders on the decisions each Chamber supports.",
    },
  },
  {
    id: "events",
    label: "GDP Events",
    intro: "Summits, roundtables and briefings across the region.",
    events: true,
    layout: "thumbnails",
    links: [
      { to: "/events/live", label: "Live summits", description: "Preview all nine live GDP summit websites in one place." },
      { to: "/events", label: "All summits", description: "Every GDP summit, with dates, venues and details." },
      { to: "/events/blue-economy-2026", label: "Blue Economy Summit", description: "22–23 Oct 2026 · Antigua" },
      { to: "/events/cgdps-2026", label: "CGDPS '26 · GDP Summit", description: "11–12 Nov 2026 · Saint Lucia" },
      { to: "/events/cadis-2026", label: "CADIS '26 · AI & Digital", description: "26–27 Nov 2026 · Antigua" },
      { to: "/events/host", label: "Host an event", description: "Bring a GDPVision session to your country." },
    ],
    featured: {
      to: "/events/blue-economy-2026",
      eyebrow: "Next up",
      title: "Caribbean Blue Economy Summit",
      body: "22–23 October 2026, AUA Conference Center, Antigua.",
    },
  },
];

/** Direct top-level public links rendered beside the mega-menu groups. */
export const NAV_DIRECT_LINKS: NavEntry[] = [
  { to: "/present", label: "Briefing", description: "See GDPVision in one sitting, with live examples." },
];
