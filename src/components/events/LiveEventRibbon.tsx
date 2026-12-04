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
    <div ref={hostRef} className="relative h-[92px] w-[224px] overflow-hidden border border-line-200 bg-paper-50">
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
        "group flex w-[244px] shrink-0 flex-col gap-2 border p-2.5 text-left transition-colors",
        active
          ? "border-gold-500 bg-paper-0 text-ink-950"
          : "border-line-200 bg-paper-50 text-ink-950 hover:border-ink-400 hover:bg-paper-0",
      )}
    >
      <ThumbnailPreview site={site} />
      <div className="flex items-center gap-2 px-0.5">
        <span
          className={cn(
            "inline-flex h-6 w-6 shrink-0 items-center justify-center border border-line-200",
            LIVE_COLOUR_BG[site.colour],
            LIVE_COLOUR_TEXT[site.colour],
          )}
        >
          <LiveSiteGlyph icon={site.icon} size={13} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate font-serif text-[15px] leading-tight text-ink-950">{site.title}</div>
          <div className="flex items-center gap-1 font-mono text-[10px] text-ink-500">
            <span className="truncate">{site.domain}</span>
            <ExternalLink size={11} className="shrink-0" aria-hidden />
          </div>
        </div>
        {active && <span className="h-2 w-2 shrink-0 rounded-full bg-gold-500" aria-hidden />}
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
    <section aria-label="All live GDP summit websites" className="mt-4 border-t border-line-200 bg-paper-100 py-4 text-ink-950">
      <div className="mx-auto mb-3 flex max-w-[1440px] items-center justify-between gap-4 px-3 sm:px-5 md:px-8">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-950">Live summit stream</span>
          <span className="hidden text-[12px] text-ink-500 sm:inline">
            Hover to pause · Click any summit to open its site
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous summit"
            className="btn-secondary !h-8 !w-8 !p-0 justify-center"
          >
            <ChevronLeft size={18} aria-hidden />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next summit"
            className="btn-secondary !h-8 !w-8 !p-0 justify-center"
          >
            <ChevronRight size={18} aria-hidden />
          </button>
        </div>
      </div>

      {/* Desktop: continuous gentle marquee that pauses on hover/focus */}
      <div className="events-marquee-wrap hidden overflow-hidden py-1 md:block">
        <div className="events-marquee flex w-max gap-4 px-4" style={{ animationDuration: "55s" }}>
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