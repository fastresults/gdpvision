import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { CHAMBERS } from "@/lib/chambers";
import {
  CHAMBER_PILLAR_MAP,
  CHAPTERS,
  DATA_GAP_COMPARISON,
  OPENING_CONSTRAINTS,
  PILLAR_LABELS,
} from "@/lib/present2/chapters";
import { IndexBand } from "@/components/marketing/IndexBand";
import { Illustration } from "@/components/marketing/Illustration";
import { Wordmark } from "@/components/marketing/Wordmark";
import { SecondBrainFeed } from "@/components/present/SecondBrainFeed";
import { TourPlayer } from "@/components/present/TourPlayer";
import { ShockSimulator } from "@/components/present2/ShockSimulator";
import {
  CommsRingsView,
  CrisisPlaybookView,
  FdiPipelineView,
  LoanStandardsView,
  OutwardPlatformsView,
} from "@/components/present2/BriefingVisuals";
import { cn } from "@/lib/utils";

import artMoment from "@/assets/illustrations/section-moment.jpg.asset.json";
import artBriefing from "@/assets/illustrations/section-briefing.jpg.asset.json";

export function Present2Deck() {
  const [index, setIndex] = useState(0);
  const [selectedChamber, setSelectedChamber] = useState("01");
  const total = CHAPTERS.length;
  const chapter = CHAPTERS[index] ?? CHAPTERS[0]!;
  const pillarMeta = PILLAR_LABELS[chapter.pillar];

  const go = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(total - 1, next));
      setIndex(clamped);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    },
    [total],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        go(index + 1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        go(index - 1);
      } else if (e.key === "Home") {
        e.preventDefault();
        go(0);
      } else if (e.key === "End") {
        e.preventDefault();
        go(total - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, total]);

  const activeChamber =
    CHAMBERS.find((c) => c.index === selectedChamber) ?? CHAMBERS[0]!;

  return (
    <div className="public-site min-h-screen bg-canvas text-ink-950 flex flex-col">
      {/* Top briefing bar */}
      <header className="sticky top-0 z-30 border-b border-line-200 bg-paper-0/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4 min-w-0">
            <Link to="/" className="shrink-0" aria-label="GDPVision home">
              <Wordmark />
            </Link>
            <span className="hidden text-xs text-ink-500 sm:inline truncate">
              Caribbean Growth Briefing
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs tabular-nums text-ink-600">
              {chapter.num} / {String(total).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              className="btn-ghost px-2.5 py-1.5 text-xs disabled:opacity-40"
              aria-label="Previous chapter"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              disabled={index === total - 1}
              className="btn-primary px-3 py-1.5 text-xs disabled:opacity-40"
              aria-label="Next chapter"
            >
              <span>Next</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Chapter jump rail */}
        <nav
          aria-label="Briefing chapters"
          className="border-t border-line-100 bg-paper-50"
        >
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6">
            {CHAPTERS.map((c, i) => {
              const active = i === index;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    active
                      ? "bg-ink-950 text-paper-0"
                      : "text-ink-600 hover:bg-paper-100 hover:text-ink-950",
                  )}
                >
                  <span className="font-mono mr-1.5 opacity-70">{c.num}</span>
                  {c.shortLabel}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Active chapter canvas */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: `var(${pillarMeta.accentVar})` }}
            />
            <span className="text-xs font-semibold uppercase tracking-widest text-ink-600">
              {chapter.eyebrow}
            </span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-medium tracking-tight text-ink-950 sm:text-5xl">
            {chapter.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-700 sm:text-lg">
            {chapter.lead}
          </p>
        </div>

        <div className="mt-10">
          {chapter.id === "opening" && (
            <div className="grid gap-8 lg:grid-cols-[1fr_280px] lg:items-start">
              <div className="grid gap-4 sm:grid-cols-3">
                {OPENING_CONSTRAINTS.map((c) => (
                  <div
                    key={c.label}
                    className="rounded-lg border border-line-200 bg-paper-50 p-5"
                  >
                    <div className="font-mono text-2xl font-semibold text-ink-950">
                      {c.figure}
                    </div>
                    <div className="mt-2 text-sm font-semibold text-ink-900">
                      {c.label}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
                      {c.detail}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex justify-center lg:justify-end">
                <Illustration src={artMoment.url} variant="spot" />
              </div>
            </div>
          )}

          {chapter.id === "the-gap" && (
            <div className="overflow-x-auto rounded-lg border border-line-200 bg-paper-0">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line-200 bg-paper-50 text-xs uppercase tracking-wider text-ink-500">
                    <th className="px-4 py-3 font-medium">Decision area</th>
                    <th className="px-4 py-3 font-medium">Without a Second Brain</th>
                    <th className="px-4 py-3 font-medium text-ink-950">With GDPVision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-100">
                  {DATA_GAP_COMPARISON.map((row) => (
                    <tr key={row.dimension}>
                      <td className="px-4 py-3.5 font-semibold text-ink-950">
                        {row.dimension}
                      </td>
                      <td className="px-4 py-3.5 text-ink-600">{row.without}</td>
                      <td className="px-4 py-3.5 text-ink-900">{row.withPlatform}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {chapter.id === "foundation" && (
            <div className="rounded-lg border border-line-200 bg-paper-50 p-4 sm:p-6">
              <SecondBrainFeed />
            </div>
          )}

          {chapter.id === "decide" && (
            <div className="space-y-6">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {CHAMBERS.map((ch) => {
                  const pillar = CHAMBER_PILLAR_MAP[ch.index] ?? "decide";
                  const active = ch.index === selectedChamber;
                  return (
                    <button
                      key={ch.index}
                      type="button"
                      onClick={() => setSelectedChamber(ch.index)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-lg border p-3.5 text-left transition-colors",
                        active
                          ? "card-choice-active border-ink-950 bg-paper-0"
                          : "card-choice border-line-200 bg-paper-50 hover:bg-paper-0",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-mono text-xs font-bold"
                          style={{ color: `var(${ch.accentVar})` }}
                        >
                          CH {ch.index}
                        </span>
                        <span className="text-[11px] text-ink-500">
                          {PILLAR_LABELS[pillar].label}
                        </span>
                      </div>
                      <div className="mt-1.5 text-sm font-semibold text-ink-950">
                        {ch.title}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-ink-600">
                        {ch.outcome}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-lg border border-line-200 bg-paper-50 p-4">
                <TourPlayer
                  cardKey={`present:chamber-${activeChamber.index}`}
                  livePath={`/admin/countries/ATG/ledger`}
                  title={`Chamber ${activeChamber.index} · ${activeChamber.title}`}
                  accentVar={activeChamber.accentVar}
                />
              </div>
            </div>
          )}

          {chapter.id === "forecast" && <ShockSimulator />}
          {chapter.id === "withstand" && <CrisisPlaybookView />}
          {chapter.id === "invest" && <FdiPipelineView />}
          {chapter.id === "finance" && <LoanStandardsView />}
          {chapter.id === "communicate" && <CommsRingsView />}
          {chapter.id === "outward" && <OutwardPlatformsView />}
          {chapter.id === "standards" && <IndexBand />}

          {chapter.id === "close" && (
            <div className="grid gap-8 lg:grid-cols-[1fr_280px] lg:items-center">
              <div className="space-y-5">
                <p className="text-base leading-relaxed text-ink-700">
                  Every chapter in this briefing runs on the same platform: a sovereign
                  Second Brain under government control, ten working Chambers, and
                  outward platforms aligned to the institutions that finance and invest
                  in the Caribbean.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link to="/present" className="btn-primary">
                    Open full deck (/present)
                  </Link>
                  <Link to="/" className="btn-secondary">
                    Return to GDPVision home
                  </Link>
                </div>
              </div>
              <div className="flex justify-center lg:justify-end">
                <Illustration src={artBriefing.url} variant="spot" />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom progress footer */}
      <footer className="border-t border-line-200 bg-paper-50">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <span className="text-xs text-ink-500">
            Use ← / → keys or the chapter bar to navigate
          </span>
          <div className="flex items-center gap-2">
            {index > 0 && (
              <button
                type="button"
                onClick={() => go(index - 1)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Previous
              </button>
            )}
            {index < total - 1 && (
              <button
                type="button"
                onClick={() => go(index + 1)}
                className="btn-primary px-3 py-1.5 text-xs"
              >
                Next: {CHAPTERS[index + 1]?.shortLabel}
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}