import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { VideoPlayIcon } from "@/components/media/VideoPlayIcon";
import masterPoster from "@/assets/tours/antigua_master_v3_poster.jpg.asset.json";
import { cn } from "@/lib/utils";
import { TourPlayer } from "./TourPlayer";

interface WalkthroughItem {
  cardKey: string;
  tag: string;
  title: string;
  summary: string;
  route: string;
  duration: string;
  chambers: string;
  featured?: boolean;
}

const WALKTHROUGHS: readonly WalkthroughItem[] = [
  {
    cardKey: "present-antigua:master",
    tag: "Master walkthrough · 1080p narrated",
    title: "How GDPVision works",
    summary:
      "One continuous walk through Antigua & Barbuda: trusted data in Second Brain 2.0, verified figures, shock rehearsal, investor packages, Persona Lab, and Cabinet delivery.",
    route: "/admin/countries/ATG/data",
    duration: "1:21 · 6 chapters",
    chambers: "Second Brain · Chambers 01, 03, 04, 07, 06",
    featured: true,
  },
  {
    cardKey: "present-antigua:fdi",
    tag: "Mission 01",
    title: "Attract foreign investment",
    summary:
      "Turn audited national figures and ten-point readiness checks into investor-ready packages with named follow-through.",
    route: "/admin/countries/ATG/investments",
    duration: "Interactive · 5 steps",
    chambers: "Chambers 01 → 04 → 06",
  },
  {
    cardKey: "present-antigua:shock",
    tag: "Mission 02",
    title: "Model a shock to a critical sector",
    summary:
      "Rehearse a 20% tourism drop across GDP, jobs, and the fiscal balance, then test offsetting policy reactions.",
    route: "/admin/countries/ATG/scenarios",
    duration: "Interactive · 5 steps",
    chambers: "Chambers 01 → 03 → 07",
  },
  {
    cardKey: "present-antigua:delivery",
    tag: "Mission 03",
    title: "From decision to delivery",
    summary:
      "Anticipate concerns, record Cabinet ownership, and report verified quarterly delivery back into the Vault.",
    route: "/admin/countries/ATG/cabinet",
    duration: "Interactive · 5 steps",
    chambers: "Chambers 07 → 06 → 08",
  },
];

export function AntiguaWalkthrough() {
  const [active, setActive] = useState<WalkthroughItem | null>(null);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  const master = WALKTHROUGHS[0]!;
  const missions = WALKTHROUGHS.slice(1);

  return (
    <>
      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <button
          type="button"
          onClick={() => {
            setHasPlayedOnce(true);
            setActive(master);
          }}
          className="group relative flex flex-col overflow-hidden rounded-sm border border-line-200 bg-paper-0 text-left transition-colors hover:border-ink-950"
        >
          <div className="relative aspect-video w-full overflow-hidden bg-ink-950">
            <img
              src={masterPoster.url}
              alt="Antigua & Barbuda Master Walkthrough preview"
              className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.02]"
              loading="lazy"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-ink-950/30 transition-colors group-hover:bg-ink-950/20">
              <span className="prs-media-btn inline-flex items-center gap-2.5 rounded-full bg-paper-0 px-5 py-3 text-sm font-medium text-ink-950 shadow-lg">
                <VideoPlayIcon className="h-4 w-4" pulsing={!hasPlayedOnce} />
                <span>Launch full-screen walkthrough</span>
              </span>
            </div>
          </div>
          <div className="flex flex-1 flex-col justify-between p-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
                <span>{master.tag}</span>
                <span>{master.duration}</span>
              </div>
              <h3 className="mt-2 font-display text-2xl text-ink-950">{master.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">{master.summary}</p>
            </div>
            <div className="mt-4 border-t border-line-200 pt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
              {master.chambers}
            </div>
          </div>
        </button>

        <div className="flex flex-col gap-4">
          {missions.map((m) => (
            <button
              key={m.cardKey}
              type="button"
              onClick={() => setActive(m)}
              className={cn(
                "group flex flex-1 flex-col justify-between rounded-sm border border-line-200 bg-paper-0 p-5 text-left transition-colors hover:border-ink-950",
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
                  <span>{m.tag}</span>
                  <span>{m.duration}</span>
                </div>
                <h3 className="mt-1.5 font-display text-xl text-ink-950 group-hover:underline">
                  {m.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{m.summary}</p>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-line-200 pt-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
                <span>{m.chambers}</span>
                <span className="text-ink-950">Open →</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          className="fixed inset-0 z-50 flex flex-col bg-ink-950/90 p-4 backdrop-blur-sm sm:p-6"
        >
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 pb-3 text-paper-0">
            <div className="min-w-0">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-75">
                {active.tag} · {active.chambers}
              </div>
              <div className="truncate font-display text-xl">{active.title}</div>
            </div>
            <button
              type="button"
              onClick={() => setActive(null)}
              className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
              aria-label="Close walkthrough"
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>
          <div className="mx-auto flex w-full max-w-7xl flex-1 items-center overflow-y-auto">
            <TourPlayer
              cardKey={active.cardKey}
              livePath={active.route}
              title={active.title}
            />
          </div>
        </div>
      )}
    </>
  );
}