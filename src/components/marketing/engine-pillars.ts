export interface EnginePillar {
  id: string;
  number: string;
  shortLabel: string;
  title: string;
  promise: string;
  bullets: [string, string, string];
  /** Public pages only: the presentation is reached by private link, never from the public site. */
  to: "/record" | "/vault" | "/business-case";
  linkLabel: string;
}

export const ENGINE_PILLARS: EnginePillar[] = [
  {
    id: "engine-decisions",
    number: "01",
    shortLabel: "Decisions",
    title: "Decision engine",
    promise: "Every Cabinet choice backed by timely, trusted data.",
    bullets: [
      "Second Brain 2.0 national record",
      "Cabinet Decision Journeys",
      "Every figure explained and traceable",
    ],
    to: "/record",
    linkLabel: "Explore the national record",
  },
  {
    id: "engine-sectors",
    number: "02",
    shortLabel: "Sectors",
    title: "Sector development engine",
    promise: "Grow the sectors that grow the economy.",
    bullets: [
      "National sector dossiers",
      "Ministry profiles and delivery tracking",
      "Policy & Leadership Persona Lab",
    ],
    to: "/business-case",
    linkLabel: "See the business case",
  },
  {
    id: "engine-investment",
    number: "03",
    shortLabel: "Investment",
    title: "Investment (FDI) engine",
    promise: "Show investors a country that is ready.",
    bullets: [
      "Caribbean benchmarking indices",
      "National capital-flow mapping",
      "Investor-ready data rooms (Vault)",
    ],
    to: "/vault",
    linkLabel: "Explore the Vault",
  },
  {
    id: "engine-forecasting",
    number: "04",
    shortLabel: "Forecasts",
    title: "Forecasting & modelling engine",
    promise: "Test the outcome before the money moves.",
    bullets: [
      "GDP scenarios against jobs and the budget",
      "Capital-flow and fiscal models",
      "National KPI tracking",
    ],
    to: "/business-case",
    linkLabel: "View the economic case",
  },
];

export const CHAMBER_ENGINE_MAP: Record<string, string> = {
  "01": "Decision engine",
  "02": "Sector development",
  "03": "Forecasting & modelling",
  "04": "Investment (FDI)",
  "05": "Investment (FDI)",
  "06": "Decision engine",
  "07": "Sector development",
  "08": "Decision engine",
  "09": "Forecasting & modelling",
  "10": "Sector development",
};