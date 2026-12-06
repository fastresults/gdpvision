import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw, X } from "lucide-react";
import { VideoPlayIcon } from "@/components/media/VideoPlayIcon";
import { BrainConstellation, type BrainFilter } from "@/components/country-data/BrainConstellation";
import { TourPlayer } from "@/components/present/TourPlayer";
import { getCountryBrainShape } from "@/lib/present/corpus-snapshot.functions";
import { DEMO_COUNTRY } from "@/lib/present/chambers";

/** Public shape only: never request the protected memory-title query here. */
export function HomepageSecondBrain() {
  const [filter, setFilter] = useState<BrainFilter>({ country: DEMO_COUNTRY });
  const [tourOpen, setTourOpen] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const shape = useQuery({
    queryKey: ["present", "brain-shape", DEMO_COUNTRY],
    queryFn: () => getCountryBrainShape({ data: { country: DEMO_COUNTRY } }),
    staleTime: 10 * 60_000,
  });
  const rows = shape.data ?? [];

  return (
    <div className="card-surface-static min-w-0 p-5 sm:p-6" data-homepage-brain>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-line-200 pb-4">
        <h3 className="font-mono text-[11px] uppercase leading-relaxed tracking-[0.12em] text-ink-700">
          Antigua &amp; Barbuda · Live Second Brain
        </h3>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 font-mono text-[10px] uppercase text-ink-500">
            <span className="h-1.5 w-1.5 rounded-full bg-signal-positive" aria-hidden />
            Live example
          </span>
          <button
            type="button"
            onClick={() => {
              setHasPlayedOnce(true);
              setTourOpen(true);
            }}
            className="btn-tour inline-flex items-center gap-2 px-4 py-2 text-[12.5px]"
            aria-label="Play Second Brain guided tour"
          >
            <VideoPlayIcon className="h-3.5 w-3.5" pulsing={!hasPlayedOnce} />
            <span>Play tour</span>
          </button>
        </div>
      </div>
      {rows.length > 0 ? (
        <BrainConstellation
          rows={rows}
          mode="single"
          centerLabel={DEMO_COUNTRY}
          filter={filter}
          onFilter={(next) => setFilter({ ...next, country: DEMO_COUNTRY })}
          publicView
        />
      ) : (
        <div className="flex aspect-square flex-col items-center justify-center gap-4 border border-line-200 bg-paper-50 px-6 text-center" role="status">
          <p className="text-[15px] text-ink-700">
            {shape.isPending ? "Loading Antigua’s Second Brain…" : "Antigua’s live data view is currently unavailable."}
          </p>
          {!shape.isPending && (
            <button type="button" className="btn-secondary" disabled={shape.isFetching} onClick={() => void shape.refetch()}>
              <RefreshCw size={14} className={shape.isFetching ? "animate-spin motion-reduce:animate-none" : ""} />
              {shape.isFetching ? "Retrying…" : "Try again"}
            </button>
          )}
        </div>
      )}
      <p className="mt-4 text-[12px] leading-relaxed text-ink-500">
        A live view of Antigua’s data, organised by sector. Protected record titles and contents are not shown.
      </p>

      {tourOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Second Brain 2.0 guided tour"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTourOpen(false);
          }}
        >
          <div className="relative w-full max-w-5xl overflow-hidden border border-line-200 bg-paper-0 shadow-2xl">
            <div className="flex items-center justify-between border-b border-line-200 px-4 py-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-600">
                Second Brain 2.0 · One Trusted Record · Guided Tour
              </span>
              <button
                type="button"
                onClick={() => setTourOpen(false)}
                className="btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1 text-xs"
                aria-label="Close tour"
              >
                <X className="h-4 w-4" aria-hidden />
                <span>Close</span>
              </button>
            </div>
            <div className="p-3 sm:p-5">
              <TourPlayer
                cardKey="present:antigua-brain"
                livePath="/admin/countries/ATG/data"
                title="Second Brain 2.0 — One Trusted Record"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}