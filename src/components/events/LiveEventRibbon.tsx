import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { LIVE_COLOUR_BG, LIVE_COLOUR_TEXT, type LiveEventSite } from "@/lib/events/live-sites";
import { LiveSiteGlyph } from "@/components/events/LiveEventStage";
import { cn } from "@/lib/utils";

function ThumbnailPreview({ site }: { site: LiveEventSite }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={hostRef} className="relative h-[92px] w-[224px] overflow-hidden rounded-xl border-2 border-ev-ink bg-ev-paper">
      {visible ? (
        <iframe
          src={site.url}
          title=""
          aria-hidden="true"
          tabIndex={-1}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin"
          referrerPolicy="no-referrer-when-downgrade"
          className="pointer-events-none h-[800px] w-[1280px] origin-top-left scale-[0.175] border-0"
        />
      ) : (
        <div className={cn("flex h-full w-full items-center justify-center opacity-85", LIVE_COLOUR_BG[site.colour], LIVE_COLOUR_TEXT[site.colour])}>
          <LiveSiteGlyph icon={site.icon} size={24} />
        </div>
      )}
    </div>
  );
}

function RibbonCard({
  site,
  active,
  onSelect,
}: {
  site: LiveEventSite;
  active: boolean;
  onSelect: (slug: string) => void;
}) {
  return (
    <a
      href={site.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => onSelect(site.slug)}
      aria-current={active ? "true" : undefined}
      aria-label={`Open ${site.title} (${site.domain}) in a new tab`}
      className={cn(
        "group flex w-[244px] shrink-0 flex-col gap-2 rounded-2xl border-4 border-ev-ink p-2.5 text-left transition-transform duration-200 motion-reduce:transition-none",
        active
          ? "bg-ev-mango text-ev-ink shadow-[5px_5px_0_0_var(--ev-ink)] -translate-y-0.5"
          : "bg-ev-paper text-ev-ink hover:-translate-y-0.5 hover:bg-ev-paper/95",
      )}
    >
      <ThumbnailPreview site={site} />
      <div className="flex items-center gap-2 px-0.5">
        <span
          className={cn(
            "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-ev-ink",
            LIVE_COLOUR_BG[site.colour],
            LIVE_COLOUR_TEXT[site.colour],
          )}
        >
          <LiveSiteGlyph icon={site.icon} size={13} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="ev-display truncate text-[19px] leading-none">{site.title}</div>
          <div className="flex items-center gap-1 text-[11px] font-semibold opacity-75">
            <span className="truncate">{site.domain}</span>
            <ExternalLink size={11} className="shrink-0" aria-hidden />
          </div>
        </div>
        {active && <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-ev-ink bg-ev-coral" aria-hidden />}
      </div>
    </a>
  );
}

export function LiveEventRibbon({
  sites,
  activeSlug,
  onSelect,
  onPrev,
  onNext,
}: {
  sites: readonly LiveEventSite[];
  activeSlug: string;
  onSelect: (slug: string) => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <section aria-label="All live GDP summit websites" className="mt-4 border-t-4 border-ev-ink bg-ev-night py-4 text-ev-paper">
      <div className="mx-auto mb-3 flex max-w-[1440px] items-center justify-between gap-4 px-3 sm:px-5 md:px-8">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-ev-coral" aria-hidden />
          <span className="ev-display text-[22px] tracking-wide text-ev-mango">Live summit stream</span>
          <span className="hidden text-[12px] font-semibold text-ev-paper/75 sm:inline">
            Hover to pause · Click any summit to open its site
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous summit"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-ev-paper/35 text-ev-paper transition-colors hover:border-ev-mango hover:text-ev-mango"
          >
            <ChevronLeft size={18} aria-hidden />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next summit"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-ev-paper/35 text-ev-paper transition-colors hover:border-ev-mango hover:text-ev-mango"
          >
            <ChevronRight size={18} aria-hidden />
          </button>
        </div>
      </div>

      {/* Desktop: continuous gentle marquee that pauses on hover/focus */}
      <div className="ev-marquee-wrap hidden overflow-hidden py-1 md:block">
        <div className="ev-marquee flex w-max gap-4 px-4" style={{ animationDuration: "55s" }}>
          {[...sites, ...sites].map((site, idx) => (
            <RibbonCard
              key={`${site.slug}-${idx}`}
              site={site}
              active={site.slug === activeSlug}
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>

      {/* Mobile: swipeable horizontal row */}
      <div className="flex gap-3 overflow-x-auto px-3 pb-2 md:hidden">
        {sites.map((site) => (
          <RibbonCard key={site.slug} site={site} active={site.slug === activeSlug} onSelect={onSelect} />
        ))}
      </div>
    </section>
  );
}