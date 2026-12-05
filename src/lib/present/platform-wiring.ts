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

export const GOVERNANCE_SHIFT_BULLETS: readonly GovernanceBullet[] = [
  {
    title: "From fragments to one live picture",
    body: "Ministries stop governing on delayed, disconnected spreadsheets and work from the same verified national record.",
  },
  {
    title: "From guesswork to tested options",
    body: "Cabinet sees the trade-offs on jobs, revenue and debt before committing public funds.",
  },
  {
    title: "Big-economy machinery inside a small state",
    body: "Institutional capability once held only by the world’s largest economies now runs inside any island government.",
  },
  {
    title: "Sovereign control at every step",
    body: "Private data never leaves government servers; every figure traces to its source and every release is approved by two named officials.",
  },
];

export const GDP_GROWTH_PATH_BULLETS: readonly GovernanceBullet[] = [
  {
    title: "1. Good governance",
    body: "One trusted national record, traceable sources, and two-official sign-off build credibility with citizens, lenders and partners.",
  },
  {
    title: "2. A working framework",
    body: "Ten Chambers turn raw national data into tested policy, budget and sector decisions before money is spent.",
  },
  {
    title: "3. Foreign direct investment",
    body: "Investor-ready evidence and answers on demand shorten due diligence from months to days.",
  },
  {
    title: "4. Activation across ministries",
    body: "Decisions move straight onto each Minister’s Desk with tracked follow-through and coordinated communications.",
  },
  {
    title: "5. Supporting platforms within the framework",
    body: "Events, eGov and sector tools make each GDP sector more efficient and easier to operate.",
  },
  {
    title: "6. The national GDP overhaul",
    body: "When every core sector runs with higher efficiency and clearer capital allocation, sustained national GDP growth becomes possible.",
  },
];