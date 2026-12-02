import { Illustration } from "@/components/marketing/Illustration";
import egovHeroArt from "@/assets/illustrations/egov-hero.jpg.asset.json";
import briefingRoomArt from "@/assets/illustrations/bc-briefing-room.jpg.asset.json";

interface EgovStoryBeat {
  eyebrow: string;
  headline: string;
  body: string;
  attribution: string;
  stat?: { value: string; label: string };
  art?: "egov" | "briefing";
}

const EGOV_STORY_BEATS: Record<string, EgovStoryBeat> = {
  "01_moment": {
    eyebrow: "Chapter 01 · The Moment",
    headline: "Citizens, businesses, and investors still lose days to paper queues and disconnected ministry forms.",
    body: "Before GDPVision, modernizing public services meant hiring outside consultants for months to write static slide decks — locking your government into someone else's architecture. Chamber 09 turns Second Brain 2.0 into a sovereign blueprint and a live national portal.",
    attribution: "GDPVision · Chamber 09 Digital Government Planning Studio · Antigua & Barbuda",
    stat: { value: "10", label: "Priority national services structured in one sovereign blueprint" },
  },
  "02_charts": {
    eyebrow: "Chapter 02 · One Trusted Record",
    headline: "Every ministry, finance desk, and ICT lead sees the exact same rollout plan and live national figures.",
    body: "Instead of conflicting spreadsheets across agencies, Chamber 09 tracks service capabilities, audience reach, and the exact verified data lineage powering every public page.",
    attribution: "Sources: Second Brain 2.0 (29 active sources) · IMF Article IV · World Bank · Ministry of Finance",
    art: "briefing",
  },
  "03_blueprint": {
    eyebrow: "Chapter 03 · Living Specification",
    headline: "Ten corpus-grounded sections that flag themselves the moment an underlying national figure changes.",
    body: "From national context and government structure to citizen journeys and security, every requirement is cited to Second Brain 2.0 — turning months of contradictory drafts into days of sovereign review.",
    attribution: "Antigua & Barbuda e-Government Platform Blueprint · 10 of 11 sections written, 164 cited sources",
    stat: { value: "10/11", label: "Blueprint sections written from traceable sources" },
  },
  "04_governance": {
    eyebrow: "Chapter 04 · Sovereign Control",
    headline: "Nothing ships without two-person institutional sign-off and scoped, read-only API keys.",
    body: "Chamber 09 enforces formal submission, review, and approval before a single record is connected — keeping your government in full sovereign control of its data and aligned with global measuring bodies.",
    attribution: "Two-person approval workflow · Scoped Public API v1 · Full audit trail",
    art: "egov",
  },
  "05_live_portal": {
    eyebrow: "Chapter 05 · Live National Platform",
    headline: "From approved blueprint to atg.gdpvision.com — live, branded, and ready to connect.",
    body: "Citizens, businesses, diaspora, investors, civil servants, and ministers each get a tailored front door backed by the figures in the approved plan, ready to refresh from GDPVision once the connection is switched on.",
    attribution: "Live portal: https://atg.gdpvision.com · 6 national audiences · 10 priority services",
    stat: { value: "6", label: "Dedicated national journeys served from one sovereign record" },
  },
  "06_result": {
    eyebrow: "Chapter 06 · Whole-Administration Capability",
    headline: "Update a verified figure once in Second Brain 2.0 — and every connected public service stays accurate.",
    body: "Cabinet, Finance, ICT, line ministries, and the press office finally share one sovereign engine — delivering clearer, faster digital services on your government's own terms.",
    attribution: "GDPVision · The Economic Growth & Development Engine",
    art: "egov",
  },
};

const EGOV_TAKEAWAYS: Record<string, { chapter: string; line: string }> = {
  "01_moment": { chapter: "01", line: "Replace months of static vendor decks with one sovereign blueprint." },
  "02_charts": { chapter: "02", line: "See rollout capabilities, live figures, and all six audiences in one view." },
  "03_blueprint": { chapter: "03", line: "Every requirement cited to Second Brain 2.0 — with automatic stale flags." },
  "04_governance": { chapter: "04", line: "Two-person approval and scoped read-only API keys before anything goes live." },
  "05_live_portal": { chapter: "05", line: "Your approved blueprint becomes a working national portal at atg.gdpvision.com." },
  "06_result": { chapter: "06", line: "Faster, clearer public services — built on your government's own terms." },
};

/** Calm, read-only story beat card shown only in ?present=1&story=<id> mode. */
export function EgovStoryBeatCard({ id }: { id: string }) {
  const beat = EGOV_STORY_BEATS[id];
  if (!beat) return null;
  const artSrc = beat.art === "briefing" ? briefingRoomArt.url : beat.art === "egov" ? egovHeroArt.url : null;
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper-0 px-16 py-12">
      <article data-tour-anchor="egov-story-beat-card" className="w-full max-w-5xl border-y border-line-200 py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-gold-500">{beat.eyebrow}</p>
          <span className="border border-line-200 bg-paper-50 px-3 py-1 font-mono text-xs uppercase tracking-wider text-ink-700">
            Chamber 09 · Sovereign Briefing
          </span>
        </div>
        <div className="mt-8 grid items-center gap-12 lg:grid-cols-[1fr_auto]">
          <div>
            <h1 className="font-display text-4xl leading-tight text-ink-950 lg:text-5xl">{beat.headline}</h1>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink-700">{beat.body}</p>
          </div>
          {beat.stat && (
            <div className="border-l border-line-200 pl-10">
              <div className="font-display text-7xl tabular-nums text-ink-950">{beat.stat.value}</div>
              <p className="mt-2 max-w-[16rem] text-sm text-ink-500">{beat.stat.label}</p>
            </div>
          )}
          {!beat.stat && artSrc && (
            <Illustration src={artSrc} alt={beat.eyebrow} variant="aside" className="w-64 shrink-0" />
          )}
        </div>
        <p className="mt-10 font-mono text-xs text-ink-500">{beat.attribution}</p>
      </article>
    </div>
  );
}

/** Calm 2.5s breath card between chapters, shown only in ?present=1&takeaway=<id> mode. */
export function EgovTakeawayCard({ id }: { id: string }) {
  const item = EGOV_TAKEAWAYS[id];
  if (!item) return null;
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper-50 px-16 py-12">
      <div data-tour-anchor="egov-takeaway-card" className="w-full max-w-4xl border-l-2 border-gold-500 py-6 pl-10">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-500">Chamber 09 · Takeaway {item.chapter}</p>
        <p className="mt-4 font-display text-4xl leading-snug text-ink-950">{item.line}</p>
      </div>
    </div>
  );
}