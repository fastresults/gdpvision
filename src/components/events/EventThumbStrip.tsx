import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  LIVE_COLOUR_BG,
  LIVE_COLOUR_TEXT,
  LIVE_EVENT_SITES,
  type LiveEventSite,
} from "@/lib/events/live-sites";
import { LiveSiteGlyph } from "@/components/events/LiveEventStage";
import { cn } from "@/lib/utils";

interface EventThumbStripProps {
  activeSlug?: string | undefined;
  onSelect: (slug: string) => void;
  compact?: boolean;
}

function ThumbTile({
  site,
  active,
  onSelect,
  compact,
}: {
  site: LiveEventSite;
  active: boolean;
  onSelect: (slug: string) => void;
  compact?: boolean | undefined;
}) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(site.thumb && !imgError);

  return (
    <li role="listitem" className={cn("shrink-0 snap-start", compact ? "w-[184px]" : "w-[208px]")}>
      <button
        type="button"
        onClick={() => onSelect(site.slug)}
        aria-current={active ? "true" : undefined}
        aria-label={`Preview ${site.title} (${site.domain})`}
        className={cn(
          "group flex w-full flex-col gap-2 border bg-paper-50 p-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500",
          active
            ? "border-gold-500 bg-paper-0 ring-1 ring-gold-500"
            : "border-line-200 hover:border-ink-400 hover:bg-paper-0",
        )}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden border border-line-100 bg-paper-100">
          {showImage ? (
            <img
              src={site.thumb}
              alt=""
              loading="lazy"
              decoding="async"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : (
            <div
              className={cn(
                "flex h-full w-full items-center justify-center",
                LIVE_COLOUR_BG[site.colour],
                LIVE_COLOUR_TEXT[site.colour],
              )}
            >
              <LiveSiteGlyph icon={site.icon} size={24} />
            </div>
          )}
          {active && (
            <span
              aria-hidden
              className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gold-500 ring-2 ring-paper-0"
            />
          )}
        </div>
        <div className="min-w-0 px-0.5">
          <span className="block truncate font-serif text-[15px] leading-tight text-ink-950">
            {site.title}
          </span>
          <span className="mt-0.5 block truncate font-mono text-[10px] text-ink-500">
            {site.domain}
          </span>
        </div>
      </button>
    </li>
  );
}

export function EventThumbStrip({ activeSlug, onSelect, compact }: EventThumbStripProps) {
  const scrollerRef = useRef<HTMLUListElement>(null);
  const startSentinelRef = useRef<HTMLDivElement>(null);
  const endSentinelRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  useEffect(() => {
    const root = scrollerRef.current;
    const start = startSentinelRef.current;
    const end = endSentinelRef.current;
    if (!root || !start || !end || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === start) setCanPrev(!entry.isIntersecting);
          if (entry.target === end) setCanNext(!entry.isIntersecting);
        }
      },
      { root, threshold: 0.9 },
    );
    observer.observe(start);
    observer.observe(end);
    return () => observer.disconnect();
  }, []);

  const scrollPage = useCallback((dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const delta = Math.max(220, Math.round(el.clientWidth * 0.78)) * dir;
    el.scrollBy({ left: delta, behavior: reduced ? "auto" : "smooth" });
  }, []);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollPage(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollPage(1);
      }
    },
    [scrollPage],
  );

  return (
    <div className="relative" onKeyDown={onKeyDown}>
      {!compact && (
        <>
          <button
            type="button"
            onClick={() => scrollPage(-1)}
            disabled={!canPrev}
            aria-label="Scroll summit thumbnails left"
            className={cn(
              "btn-secondary absolute -left-3 top-[38%] z-10 !h-9 !w-9 -translate-y-1/2 justify-center !rounded-full !p-0 shadow-sm transition-opacity motion-reduce:transition-none",
              canPrev ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <ChevronLeft size={18} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => scrollPage(1)}
            disabled={!canNext}
            aria-label="Scroll summit thumbnails right"
            className={cn(
              "btn-secondary absolute -right-3 top-[38%] z-10 !h-9 !w-9 -translate-y-1/2 justify-center !rounded-full !p-0 shadow-sm transition-opacity motion-reduce:transition-none",
              canNext ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <ChevronRight size={18} aria-hidden />
          </button>
        </>
      )}

      <ul
        ref={scrollerRef}
        role="list"
        aria-label="Live GDP summit websites"
        tabIndex={0}
        className={cn(
          "flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 motion-reduce:scroll-auto",
          compact ? "px-0.5" : "px-1",
        )}
        style={{ scrollbarWidth: "none" }}
      >
        <div ref={startSentinelRef} aria-hidden className="w-px shrink-0" />
        {LIVE_EVENT_SITES.map((site) => (
          <ThumbTile
            key={site.slug}
            site={site}
            active={site.slug === activeSlug}
            onSelect={onSelect}
            compact={compact}
          />
        ))}
        <div ref={endSentinelRef} aria-hidden className="w-px shrink-0" />
      </ul>
    </div>
  );
}