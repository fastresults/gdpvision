import { Illustration } from "@/components/marketing/Illustration";
import chamber10Art from "@/assets/illustrations/chamber-10.jpg.asset.json";
import briefingRoomArt from "@/assets/illustrations/bc-briefing-room.jpg.asset.json";

interface StoryBeat {
  eyebrow: string;
  headline: string;
  body: string;
  attribution: string;
  illustrative?: boolean;
  stat?: { value: string; label: string };
  art?: "chamber10" | "briefing";
}

const STORY_BEATS: Record<string, StoryBeat> = {
  "01_moment": {
    eyebrow: "Chapter 01 · The Peak Season Problem",
    headline: "Winter bookings are surging — yet most of every tourism dollar still leaves the island.",
    body: "British Airways extended daily London Gatwick flights into April 2027, adding over 3,000 seats, and cruise arrivals are running roughly 20% ahead of last year. Yet local farms supply less than 10% of the food consumed.",
    attribution: "Sources: Visit Antigua & Barbuda (Sep 2026), TripCast360 / Tourism Ministry (Nov 2026), CIJN (Apr 2026)",
    stat: { value: "<10%", label: "Food consumed that is produced locally" },
  },
  "02_choice": {
    eyebrow: "Chapter 02 · Composite perspective",
    headline: "“Every room is full this winter, but we are short on trained staff and importing almost everything on the menu.”",
    body: "Across hotels, farms, and ministries, the same question reaches Cabinet: where should limited public effort go first so peak-season growth sticks at home?",
    attribution: "Composite hotel general manager · Illustrative scenario grounded in 2026 sector reports",
    illustrative: true,
    art: "briefing",
  },
  "03_plan": {
    eyebrow: "Chapter 03 · Composite perspective",
    headline: "“Give our farmers a reliable buyer schedule and cold storage, and we can supply the resorts year-round.”",
    body: "Turning a national goal — like cutting food imports by 15% — into local jobs requires named projects, realistic timelines, and clear owners.",
    attribution: "Composite farmer co-op lead · Illustrative scenario · 15% target: Antigua Observer (Feb 2026)",
    illustrative: true,
  },
  "04_trust": {
    eyebrow: "Chapter 04 · Finance & Cabinet scrutiny",
    headline: "Before Finance backs a plan, one question comes first: what is proven, and what is still missing?",
    body: "GDPVision links every claim to its source in Second Brain 2.0 and flags open evidence gaps plainly — never hiding draft status behind polished slides.",
    attribution: "Sovereign data governance · Traceable sources · Alignment with global measuring bodies",
    art: "chamber10",
  },
  "05_deliver": {
    eyebrow: "Chapter 05 · Composite perspective",
    headline: "“We don't need another binder on a shelf. We need one shared scorecard that Tourism, Agriculture, and Finance all sign.”",
    body: "Chamber 10 turns a draft plan into a five-step delivery chain, a live measurement dashboard, and a draft Compact before Cabinet commits.",
    attribution: "Composite Tourism Permanent Secretary · Illustrative scenario",
    illustrative: true,
  },
  "06_result": {
    eyebrow: "Chapter 06 · The capability",
    headline: "From scattered spreadsheets to one sovereign engine your whole administration can stand behind.",
    body: "No platform can guarantee economic growth — weather and global markets still move. What GDPVision gives your government is speed, shared evidence, and accountable delivery.",
    attribution: "GDPVision · The Economic Growth & Development Engine",
    art: "chamber10",
  },
};

const TAKEAWAYS: Record<string, { chapter: string; line: string }> = {
  "01_moment": { chapter: "01", line: "See the whole national footprint in minutes — not weeks of stitched-together reports." },
  "02_choice": { chapter: "02", line: "Rank every sector on shared evidence so Cabinet puts effort where it counts." },
  "03_plan": { chapter: "03", line: "Turn peak-season strain into named projects with clear milestones." },
  "04_trust": { chapter: "04", line: "Trace every figure to its source — and see every open gap before anyone signs." },
  "05_deliver": { chapter: "05", line: "One scorecard across ministries, hotels, and local suppliers." },
  "06_result": { chapter: "06", line: "Built for your government, under your sovereign control." },
};

/** Calm, read-only story beat card shown only in ?present=1&story=<id> mode. */
export function StoryBeatCard({ id }: { id: string }) {
  const beat = STORY_BEATS[id];
  if (!beat) return null;
  const artSrc = beat.art === "briefing" ? briefingRoomArt.url : beat.art === "chamber10" ? chamber10Art.url : null;
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper-0 px-16 py-12">
      <article data-tour-anchor="story-beat-card" className="w-full max-w-5xl border-y border-line-200 py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-gold-500">{beat.eyebrow}</p>
          {beat.illustrative && (
            <span className="border border-line-200 bg-paper-50 px-3 py-1 font-mono text-xs uppercase tracking-wider text-ink-700">
              Illustrative
            </span>
          )}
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

/** Calm 2-3s breath card between chapters, shown only in ?present=1&takeaway=<id> mode. */
export function TakeawayCard({ id }: { id: string }) {
  const item = TAKEAWAYS[id];
  if (!item) return null;
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper-50 px-16 py-12">
      <div data-tour-anchor="takeaway-card" className="w-full max-w-4xl border-l-2 border-gold-500 py-6 pl-10">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-500">Chamber 10 · Takeaway {item.chapter}</p>
        <p className="mt-4 font-display text-4xl leading-snug text-ink-950">{item.line}</p>
      </div>
    </div>
  );
}