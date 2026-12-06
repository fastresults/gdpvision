import { CHAMBERS } from "@/lib/chambers";
import { DEMO_COUNTRY, chamberDemo } from "@/lib/present/chambers";

export type TourStatus = "idle" | "queued" | "producing" | "ready" | "failed";

export interface TourVoicePreset {
  id: "warm-ministerial" | "bright-advisor" | "calm-briefing";
  label: string;
  model: string;
  voice: string;
  direction: string;
}

export const TOUR_VOICE_PRESETS: readonly TourVoicePreset[] = [
  {
    id: "warm-ministerial",
    label: "Warm & confident",
    model: "google/gemini-2.5-pro-tts",
    voice: "Kore",
    direction: "Warm, upbeat, confident executive briefing tone with crisp momentum.",
  },
  {
    id: "bright-advisor",
    label: "Bright & energetic",
    model: "google/gemini-2.5-pro-tts",
    voice: "Puck",
    direction: "Energetic, clear, conversational advisor tone with natural pacing.",
  },
  {
    id: "calm-briefing",
    label: "Steady & clear",
    model: "openai/gpt-4o-mini-tts",
    voice: "marin",
    direction: "Steady, articulate, reassuring policy briefing tone at brisk pace.",
  },
] as const;

export interface TourStep {
  title: string;
  target: string;
  press: string;
  result: string;
  narration: string;
}

export interface TourScript {
  hook: string;
  steps: TourStep[];
  outcome: string;
  voiceover?: {
    presetId: TourVoicePreset["id"];
    model: string;
    voice: string;
    direction: string;
  };
  renderedVoice?: TourVoicePreset["id"];
}

export interface TourChapter {
  title: string;
  startSec: number;
  press: string;
  result: string;
}

export interface DemoDataNote {
  area: string;
  summary: string;
  count: number;
  seededAt: string;
}

export interface PresentTourCatalogEntry {
  cardKey: string;
  section: "chamber" | "sovereignty" | "second-brain" | "walkthrough";
  chamberIndex?: string;
  label: string;
  routePattern: string;
  defaultScript: TourScript;
}

export interface PresentTourRecord {
  card_key: string;
  script: TourScript;
  chapters: TourChapter[];
  video_url: string | null;
  poster_url: string | null;
  duration_sec: number | null;
  production_status: TourStatus;
  production_error: string | null;
  queued_at: string | null;
  enabled: boolean;
  publish_when_ready: boolean;
  demo_data_used: boolean;
  demo_data_notes: DemoDataNote[];
  updated_at?: string;
}

function defaultChamberScript(title: string, outcome: string, purpose: string): TourScript {
  return {
    hook: `When a minister asks how ${title} supports national priorities, GDPVision opens on verified Antigua & Barbuda data.`,
    steps: [
      {
        title: "Open the national view",
        target: "Country workspace header",
        press: "Select Antigua & Barbuda",
        result: `Loads the current ${title} baseline tied to approved sources.`,
        narration: `Start inside Antigua & Barbuda to see the approved ${title} baseline without hunting across ministries.`,
      },
      {
        title: "Inspect the working record",
        target: "Primary analysis panel",
        press: "Open the active record",
        result: purpose,
        narration: `Click into the active record to see how ${purpose.toLowerCase()}`,
      },
      {
        title: "Review the decision output",
        target: "Summary & next-step panel",
        press: "Review the brief output",
        result: outcome,
        narration: `Every figure links back to its source so Cabinet can act with confidence: ${outcome}`,
      },
    ],
    outcome: `${title} turns verified national data into a clear brief that feeds the rest of the Economic Growth & Development Engine.`,
    voiceover: {
      presetId: "warm-ministerial",
      model: TOUR_VOICE_PRESETS[0]!.model,
      voice: TOUR_VOICE_PRESETS[0]!.voice,
      direction: TOUR_VOICE_PRESETS[0]!.direction,
    },
  };
}

export const PRESENT_TOUR_CATALOG: readonly PresentTourCatalogEntry[] = [
  ...CHAMBERS.map((c) => {
    const demo = chamberDemo(c.index);
    return {
      cardKey: `present:chamber-${c.index}`,
      section: "chamber" as const,
      chamberIndex: c.index,
      label: `Chamber ${c.index} · ${c.title}`,
      routePattern: demo?.path ?? `/admin/countries/${DEMO_COUNTRY}`,
      defaultScript: defaultChamberScript(c.title, c.outcome, c.purpose),
    };
  }),
  {
    cardKey: "present:sovereign-corpus",
    section: "sovereignty",
    label: "Government controls the data",
    routePattern: `/admin/countries/${DEMO_COUNTRY}/data`,
    defaultScript: {
      hook: "Global agency feeds come in automatically, while sensitive national records stay on government-controlled infrastructure.",
      steps: [
        {
          title: "Review connected sources",
          target: "Data sources list",
          press: "Open Data sources",
          result: "Shows every global and national feed active for Antigua & Barbuda.",
          narration: "Open the data control panel to see every international and ministry source feeding the national record.",
        },
        {
          title: "Control what counts",
          target: "Source status toggle",
          press: "Inspect source controls",
          result: "Government decides which sources inform policy and which stay restricted.",
          narration: "Each source has an explicit switch so officials decide what enters the Second Brain and what stays private.",
        },
        {
          title: "Trace every figure",
          target: "Source provenance badge",
          press: "Check source provenance",
          result: "Every indicator keeps its publisher, date, and verification trail.",
          narration: "Every number carries its source and date so no figure appears without a clear trail.",
        },
      ],
      outcome: "One control panel keeps global standards aligned while government holds the switch.",
      voiceover: {
        presetId: "warm-ministerial",
        model: TOUR_VOICE_PRESETS[0]!.model,
        voice: TOUR_VOICE_PRESETS[0]!.voice,
        direction: TOUR_VOICE_PRESETS[0]!.direction,
      },
    },
  },
  {
    cardKey: "present:antigua-brain",
    section: "second-brain",
    label: "Building the national record",
    routePattern: `/admin/countries/${DEMO_COUNTRY}/onboard`,
    defaultScript: {
      hook: "See how Antigua & Barbuda's Second Brain 2.0 assembles ministries, sectors, and trusted indicators into one working record.",
      steps: [
        {
          title: "Check onboarding stages",
          target: "Stage progress list",
          press: "Review the onboarding stages",
          result: "Displays each verified layer of the national record.",
          narration: "Each stage builds one verified layer of the country's record, from ministries and sectors to capital flows.",
        },
        {
          title: "Inspect approved citations",
          target: "Sources & citations panel",
          press: "Open verified citations",
          result: "Lists the official reports and datasets behind every figure.",
          narration: "Approved citations sit alongside every layer so ministers can verify where each number came from.",
        },
        {
          title: "Feed all ten Chambers",
          target: "Second Brain readiness summary",
          press: "View readiness status",
          result: "Confirms the shared record is ready across all ten Chambers.",
          narration: "Once committed, that single national record powers all ten Chambers without duplicate work.",
        },
      ],
      outcome: "One national record, kept current and shared across every Chamber.",
      voiceover: {
        presetId: "warm-ministerial",
        model: TOUR_VOICE_PRESETS[0]!.model,
        voice: TOUR_VOICE_PRESETS[0]!.voice,
        direction: TOUR_VOICE_PRESETS[0]!.direction,
      },
    },
  },
  {
    cardKey: "present-antigua:master",
    section: "walkthrough",
    label: "How GDPVision works · Antigua & Barbuda",
    routePattern: `/admin/countries/${DEMO_COUNTRY}/data`,
    defaultScript: {
      hook: "Welcome to Antigua and Barbuda's Economic Growth and Development Engine. Everything starts with trusted national and international sources—controlled directly by government inside Second Brain 2.0.",
      steps: [
        {
          title: "Chamber 01 · National Data Ledger",
          target: "National Data Ledger",
          press: "Inspect verified national figures",
          result: "Every figure carries its publisher, grade, and verification date.",
          narration: "In Chamber one, the National Data Ledger turns those sources into verified figures Cabinet can rely on—each one carrying its publisher, grade, and date.",
        },
        {
          title: "Chamber 03 · Scenario Engine",
          target: "The Scenario Engine",
          press: "Test a 20% tourism shock",
          result: "Models the ripple across GDP, jobs, ministries, and the fiscal balance.",
          narration: "Next, Chamber three—the Scenario Engine—lets ministers rehearse a shock before committing.",
        },
        {
          title: "Chamber 04 · Investment Pipeline",
          target: "National investment pipeline",
          press: "Review investor-ready packages",
          result: "US$48.0m desalination project passes 10/10 readiness checks before investor release.",
          narration: "In Chamber four, the National Investment Pipeline turns sector priorities into investor-ready packages.",
        },
        {
          title: "Chamber 07 · Persona Lab",
          target: "Policy & Leadership Persona Lab",
          press: "Test policy reactions before launch",
          result: "Surfaces citizen, sector, and ministerial concerns before policy goes public.",
          narration: "Before policy goes public, Chamber seven tests how citizens, sectors, and ministries will respond.",
        },
        {
          title: "Chamber 06 · Cabinet & Vault",
          target: "The Cabinet Room",
          press: "Track decisions through delivery",
          result: "Records Cabinet decisions, named owners, and reports back into the national Vault.",
          narration: "Finally, Chamber six records what Cabinet decided, who owns delivery, and how progress reports back into the national Vault.",
        },
      ],
      outcome: "One connected workflow from trusted data to owned Cabinet delivery.",
      voiceover: {
        presetId: "warm-ministerial",
        model: TOUR_VOICE_PRESETS[0]!.model,
        voice: TOUR_VOICE_PRESETS[0]!.voice,
        direction: TOUR_VOICE_PRESETS[0]!.direction,
      },
    },
  },
  {
    cardKey: "present-antigua:fdi",
    section: "walkthrough",
    label: "Mission 1 · Attract foreign investment",
    routePattern: `/admin/countries/${DEMO_COUNTRY}/investments`,
    defaultScript: {
      hook: "How Antigua & Barbuda turns national data and sector priorities into investor-ready packages.",
      steps: [
        {
          title: "Verify the national baseline",
          target: "National Data Ledger",
          press: "Open Chamber 01 · Ledger",
          result: "Shows audited macro and sector indicators investors ask for first.",
          narration: "Start in the National Data Ledger so every figure shown to an investor carries its publisher and date.",
        },
        {
          title: "Package the opportunity",
          target: "National investment pipeline",
          press: "Open Chamber 04 · Investment Pipeline",
          result: "Presents each project in one standard format with ten readiness checks.",
          narration: "In Chamber four, each project passes ten readiness checks and second-person approval before reaching investors.",
        },
        {
          title: "Track investor follow-through",
          target: "Cabinet & Mandate tracking",
          press: "Review commitments in Chamber 06",
          result: "Assigns named ministry owners and milestones from approval to ground-breaking.",
          narration: "Once approved, named owners track every milestone so commitments turn into delivered capital.",
        },
      ],
      outcome: "Credible, standard-format investment propositions backed by verified national data.",
      voiceover: {
        presetId: "warm-ministerial",
        model: TOUR_VOICE_PRESETS[0]!.model,
        voice: TOUR_VOICE_PRESETS[0]!.voice,
        direction: TOUR_VOICE_PRESETS[0]!.direction,
      },
    },
  },
  {
    cardKey: "present-antigua:shock",
    section: "walkthrough",
    label: "Mission 2 · Model a shock to a critical sector",
    routePattern: `/admin/countries/${DEMO_COUNTRY}/scenarios`,
    defaultScript: {
      hook: "Tourism falls twenty percent—see the ripple across GDP, jobs, and the budget before committing.",
      steps: [
        {
          title: "Start from the live baseline",
          target: "National Data Ledger",
          press: "Confirm baseline figures",
          result: "Grounds the model in Antigua & Barbuda's current GDP, debt, and revenue.",
          narration: "Every scenario starts from the verified national baseline rather than a static spreadsheet.",
        },
        {
          title: "Rehearse the shock",
          target: "The Scenario Engine",
          press: "Select 'Tourism drops 20%'",
          result: "Models the five-year impact across GDP, jobs, ministries, and fiscal balance.",
          narration: "Choose a twenty-percent tourism drop in Chamber three to see the exact fiscal and employment ripple.",
        },
        {
          title: "Anticipate public response",
          target: "Policy & Leadership Persona Lab",
          press: "Test offsets in Chamber 07",
          result: "Surfaces how citizens and sector leaders will react to offsetting measures.",
          narration: "Test offsetting policies in the Persona Lab before taking a package to Cabinet.",
        },
      ],
      outcome: "Consequence-free rehearsal before a single dollar or policy is committed.",
      voiceover: {
        presetId: "warm-ministerial",
        model: TOUR_VOICE_PRESETS[0]!.model,
        voice: TOUR_VOICE_PRESETS[0]!.voice,
        direction: TOUR_VOICE_PRESETS[0]!.direction,
      },
    },
  },
  {
    cardKey: "present-antigua:delivery",
    section: "walkthrough",
    label: "Mission 3 · From decision to delivery",
    routePattern: `/admin/countries/${DEMO_COUNTRY}/cabinet`,
    defaultScript: {
      hook: "How a Cabinet decision stays visible, owned, and reported back into the national Vault.",
      steps: [
        {
          title: "Test acceptance first",
          target: "Policy & Leadership Persona Lab",
          press: "Review Chamber 07 findings",
          result: "Identifies likely objections and clarifies the public brief.",
          narration: "Start by checking how key groups will receive the policy so communication lands cleanly.",
        },
        {
          title: "Record the Cabinet decision",
          target: "The Cabinet Room",
          press: "Open Chamber 06 · Cabinet",
          result: "Logs the decision, conditions, and named ministry owners.",
          narration: "Chamber six records the exact decision, conditions, and named owners between sessions.",
        },
        {
          title: "Report results back to the Vault",
          target: "Mandate Compact",
          press: "Track quarterly delivery in Chamber 08",
          result: "Feeds verified delivery outcomes back into Second Brain 2.0.",
          narration: "Quarterly delivery reports feed straight back into the national Vault for the next decision cycle.",
        },
      ],
      outcome: "Decisions that do not disappear after Cabinet rises.",
      voiceover: {
        presetId: "warm-ministerial",
        model: TOUR_VOICE_PRESETS[0]!.model,
        voice: TOUR_VOICE_PRESETS[0]!.voice,
        direction: TOUR_VOICE_PRESETS[0]!.direction,
      },
    },
  },
  {
    cardKey: "present:vault",
    section: "sovereignty",
    label: "The Sovereign Vault · Your Data Never Leaves Home",
    routePattern: "/vault",
    defaultScript: {
      hook: "In 2026, Antigua and Barbuda launched its Digital Transformation Strategy through 2030 alongside its first Government Cyber Incident Response Team—calling for a culture of trust in every digital system.",
      steps: [
        {
          title: "The moment · Trust & speed together",
          target: "vault-hero",
          press: "Explore the Sovereign Vault",
          result: "Shows how government keeps private records on premises while acting faster.",
          narration: "Instead of choosing between speed and security, the Sovereign Vault gives your government both, right on your own premises.",
        },
        {
          title: "Three clear boundaries",
          target: "vault-rules",
          press: "Inspect the three boundaries",
          result: "Private records stay inside, public data comes in, only approved findings go out.",
          narration: "Private records stay inside, public data comes in, and only findings approved by two named officials go out.",
        },
        {
          title: "Security you can inspect",
          target: "vault-security-list",
          press: "Review the six safeguards",
          result: "Government-held keys, no inbound connections, local AI, and tamper-resistant audit trail.",
          narration: "Instead of trusting a black box, your ICT and cybersecurity teams inspect every safeguard.",
        },
      ],
      outcome: "Your government uses more of its national data while keeping every private record safely at home.",
      voiceover: {
        presetId: "bright-advisor",
        model: TOUR_VOICE_PRESETS[1]!.model,
        voice: TOUR_VOICE_PRESETS[1]!.voice,
        direction: TOUR_VOICE_PRESETS[1]!.direction,
      },
    },
  },
  {
    cardKey: "present:minister-desk",
    section: "walkthrough",
    label: "Minister's Desk · Where the Chambers Meet the Working Day",
    routePattern: "/console/ATG/office/finance-corporate-governance-ppp",
    defaultScript: {
      hook: "It is eight in the morning in St. John's. A regional ultimatum on Citizenship by Investment is on the Cabinet agenda, a communication needs your signature, and a tourism stress test just landed.",
      steps: [
        {
          title: "The morning picture in ten seconds",
          target: "desk-today-strip",
          press: "Scan the Today Strip",
          result: "Shows items needing signature, meetings, press alerts, KPIs, and pledges.",
          narration: "Instead of chasing emails, spreadsheets, and phone calls across ministries, the Minister's Desk opens with one live summary of what needs your attention today.",
        },
        {
          title: "Incoming · Sign-offs, pledges, and briefs",
          target: "desk-incoming",
          press: "Review Incoming items",
          result: "Opens the item beside the desk so you can read, sign, or delegate in two clicks.",
          narration: "Incoming gathers the three items waiting on your desk — a communication to sign, an at-risk fiscal pledge, and a sector stress test — with detail opening right beside the desk.",
        },
        {
          title: "Outgoing · Coordinated Cabinet and press response",
          target: "desk-outgoing",
          press: "Inspect Outgoing campaigns",
          result: "Shows five coordinated campaigns and twenty-six ready drafts from Chamber 05.",
          narration: "In Outgoing, your press office and Chief of Staff already have five coordinated campaigns and twenty-six drafts prepared from Chamber Five, including the unified regional CBI response.",
        },
        {
          title: "My numbers & Comms Centre",
          target: "desk-numbers",
          press: "Check live indicators and draft queue",
          result: "Links ministry KPIs from Second Brain 2.0 straight to the National Data Ledger.",
          narration: "Below, My Numbers tracks your ministry's indicators from Second Brain 2.0 alongside the Comms Centre draft queue, with every figure traceable to its source.",
        },
        {
          title: "Ask bar & all ten Chambers",
          target: "desk-tools",
          press: "Use the Ask bar or launch any Chamber",
          result: "Connects typed or spoken requests directly to all ten Chambers under sovereign control.",
          narration: "And at any moment, your team can type or speak into the Ask bar or jump straight into any of the ten Chambers — turning weeks of scattered coordination into one sovereign working day.",
        },
      ],
      outcome: "One sourced screen for the minister, Chief of Staff, and communications team — so every decision is one or two clicks away.",
      voiceover: {
        presetId: "bright-advisor",
        model: TOUR_VOICE_PRESETS[1]!.model,
        voice: TOUR_VOICE_PRESETS[1]!.voice,
        direction: TOUR_VOICE_PRESETS[1]!.direction,
      },
    },
  },
  {
    cardKey: "present:platform-wiring",
    section: "walkthrough",
    label: "Full Enterprise Map · The Whole Platform, Step by Step",
    routePattern: "/present#platform-wiring",
    defaultScript: {
      hook: "Running a modern nation takes more than spreadsheets and late reports. GDPVision is the Economic Growth and Development Engine that connects your entire administration into one living system.",
      steps: [
        {
          title: "National and local data flow in",
          target: "National data and local government records cards",
          press: "View inbound data feeds",
          result: "Official statistics, global measuring bodies, and ministry records stream into one place.",
          narration: "Before GDPVision, ministries chase figures across scattered spreadsheets for weeks. Here, official national statistics, global measuring bodies, and your own ministry records flow straight into one trusted place.",
        },
        {
          title: "Second Brain 2.0 behind the firewall",
          target: "Second Brain card and sovereign firewall boundary",
          press: "Inspect Second Brain 2.0",
          result: "Every figure, mandate, and source is reconciled under sovereign control.",
          narration: "Everything lands in Second Brain 2.0, behind your government's own sovereign firewall. You keep full sovereign control of your data, with traceable sources and alignment with global measuring bodies.",
        },
        {
          title: "The Ten Chambers turn data into strategy",
          target: "Ten Chambers card",
          press: "Explore Chambers 01 to 10",
          result: "Economic models, live scenario modelling, FDI targeting, Cabinet prep, and delivery run on one record.",
          narration: "From that single record, the Ten Chambers turn raw data into action — from national accounts and live scenario modelling to foreign direct investment, Cabinet preparation, and sector delivery.",
        },
        {
          title: "The Minister's Desk",
          target: "Minister's Desk card",
          press: "Open the Minister's Desk",
          result: "Cabinet, Finance, and line ministries decide from one sourced screen.",
          narration: "Instead of thick binders arriving the night before Cabinet, every brief, approval, and portfolio number lands on the Minister's Desk — giving Cabinet, Finance, and every line ministry one clear screen to decide.",
        },
        {
          title: "Ministry OS for every portfolio",
          target: "Portfolio service systems fan and E-government card",
          press: "Inspect the 10 portfolios and Ministry OS",
          result: "Ten live ministries wired through six shared workspaces straight into e-government.",
          narration: "Beneath the desk, each of the ten portfolios runs its own Ministry OS — six shared workspaces for citizen services, approvals, budgets, and KPIs — wired directly into e-government so citizens see faster delivery.",
        },
        {
          title: "Activation derives foreign direct investment",
          target: "Activation card and National, Regional, Global reach panel",
          press: "Review FDI reach across three tiers",
          result: "Nine live regional summits plus national and global tiers turn Chamber work into investor leads.",
          narration: "Activation turns your Chambers' investment cases into real foreign direct investment — reaching investors across national, regional, and global tiers, anchored by nine live Caribbean summits, with leads flowing straight back to leadership.",
        },
        {
          title: "Effective communications and the feedback loop",
          target: "Effective communications card and feedback lines",
          press: "Trace the closing feedback loop",
          result: "Press releases, service outcomes, and investor commitments feed back into the Brain.",
          narration: "Your communications office shares approved decisions with the public and investors, and every outcome — from service delivery to investor pledges — loops right back into Second Brain 2.0 so your government learns every day.",
        },
      ],
      outcome: "Step back and see the whole enterprise map in one frame: data, judgement, decisions, delivery, investment, and communication, all wired together. Everything your team needs to run a first-class, tier-one national government.",
      voiceover: {
        presetId: "bright-advisor",
        model: TOUR_VOICE_PRESETS[1]!.model,
        voice: TOUR_VOICE_PRESETS[1]!.voice,
        direction: TOUR_VOICE_PRESETS[1]!.direction,
      },
    },
  },
  {
    cardKey: "present:full-presentation",
    section: "walkthrough",
    label: "Whole Presentation Tour",
    routePattern: "/present",
    defaultScript: {
      hook: "Most small island governments still run on scattered spreadsheets and reports that arrive months too late. GDPVision changes that — one Economic Growth and Development Engine, under your government's full control.",
      steps: [
        {
          title: "How the platform is wired",
          target: "Full ecosystem map",
          press: "Explore the ecosystem map",
          result: "National and local data flow into Second Brain 2.0, the Ten Chambers, Ministry OS, and Activation.",
          narration: "Start with the full map. National and local government data flow into Second Brain 2.0, powering ten Chambers, the Minister's Desk, Ministry OS for every portfolio, and investment activation — all in one connected loop.",
        },
        {
          title: "What GDPVision is",
          target: "Before and after comparison",
          press: "Compare before and after",
          result: "Replaces fragmented quarterly reports with one live national record.",
          narration: "Before GDPVision, ministries waited weeks for figures that rarely matched. With GDPVision, your whole administration works from one live, sourced national record in minutes.",
        },
        {
          title: "The foundation",
          target: "Governance to GDP foundation",
          press: "Review the four pillars",
          result: "Good governance, a clear framework, foreign direct investment, and activation.",
          narration: "Stronger growth starts with four pillars: good governance, a shared national framework, targeted foreign direct investment, and disciplined activation across every sector.",
        },
        {
          title: "The corpus and the Vault",
          target: "Sovereign data and Vault controls",
          press: "Inspect sovereign firewall",
          result: "Global agency feeds stay aligned while sensitive national data stays behind your firewall.",
          narration: "Your government keeps full sovereign control of its data. Global measuring bodies stay aligned, while sensitive national records stay locked inside your own sovereign Vault.",
        },
        {
          title: "Antigua's Second Brain",
          target: "Live Antigua Second Brain",
          press: "Inspect Antigua's live brain",
          result: "29 verified data sources, 18 KPIs, and 10 ministries wired into one live country record.",
          narration: "Here is Antigua and Barbuda live today — 29 data sources, 18 tracked indicators, and 10 ministries wired into Second Brain 2.0, every figure carrying a traceable source.",
        },
        {
          title: "From data to decision",
          target: "Data and decision flow",
          press: "Trace the decision flow",
          result: "Live scenario modelling turns a national signal into a Cabinet-ready option.",
          narration: "When a storm, a tourism shift, or a budget deadline hits, live scenario modelling turns verified signals into clear options for Cabinet, Finance, and line ministries before the meeting begins.",
        },
        {
          title: "Where it starts and By Chamber",
          target: "Chamber 01 onward scenarios",
          press: "Start with Chamber 01",
          result: "Walks through real national scenarios starting from Chamber 01.",
          narration: "Your team can start right at Chamber 01 and step through real national scenarios — from defending a growth figure to testing a new policy before a single dollar is spent.",
        },
        {
          title: "The Ten Chambers",
          target: "Ten Chambers overview",
          press: "Review all ten Chambers",
          result: "Covers national accounts, scenarios, FDI, Cabinet preparation, and sector delivery.",
          narration: "All ten Chambers work from the same Brain: national accounts, live scenarios, foreign direct investment, Cabinet briefs, public communications, and sector delivery — built for every ministry at the table.",
        },
        {
          title: "The Minister's Desk and Ministry OS",
          target: "Minister's Desk and Ministry OS",
          press: "Open the Minister's Desk",
          result: "One working screen for each minister and one operating system per ministry.",
          narration: "Every minister gets one clean Desk for approvals, diary, and KPIs, backed by a dedicated Ministry OS for each of the ten portfolios so citizen services move faster every day.",
        },
        {
          title: "Investment readiness and GDP Events",
          target: "Investment readiness and 9 GDP Events",
          press: "Review FDI and GDP Events",
          result: "Turns verified Chamber briefs into investor leads across national, regional, and global tiers.",
          narration: "Verified Chamber briefs feed directly into investment readiness and nine live regional GDP Events — turning national priorities into investor leads across national, regional, and global tiers.",
        },
      ],
      outcome: "Put it all together and your administration has everything needed to run a first-class, tier-one national government — faster decisions, sovereign data, and a clear path to stronger economic performance.",
      voiceover: {
        presetId: "bright-advisor",
        model: TOUR_VOICE_PRESETS[1]!.model,
        voice: TOUR_VOICE_PRESETS[1]!.voice,
        direction: TOUR_VOICE_PRESETS[1]!.direction,
      },
    },
  },
];

export function getCatalogEntry(cardKey: string): PresentTourCatalogEntry | undefined {
  return PRESENT_TOUR_CATALOG.find((e) => e.cardKey === cardKey);
}

export function validateChapters(
  chapters: readonly TourChapter[],
  durationSec: number | null,
): { valid: boolean; error?: string } {
  if (chapters.length === 0) return { valid: true };
  let prev = -1;
  for (let i = 0; i < chapters.length; i++) {
    const ch = chapters[i]!;
    if (!Number.isFinite(ch.startSec) || ch.startSec < 0) {
      return { valid: false, error: `Chapter ${i + 1} has an invalid start time.` };
    }
    if (ch.startSec <= prev) {
      return { valid: false, error: `Chapter ${i + 1} must start after chapter ${i}.` };
    }
    if (durationSec != null && durationSec > 0 && ch.startSec >= durationSec) {
      return { valid: false, error: `Chapter ${i + 1} starts past the end of the video.` };
    }
    prev = ch.startSec;
  }
  return { valid: true };
}

export function filterPublicTours(
  records: readonly PresentTourRecord[],
): PresentTourRecord[] {
  return records.filter((r) => r.enabled === true);
}