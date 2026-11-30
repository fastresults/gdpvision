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
  section: "chamber" | "sovereignty" | "second-brain";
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