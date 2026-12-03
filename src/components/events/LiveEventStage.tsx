import { useEffect, useState } from "react";
import {
  Briefcase,
  Cpu,
  ExternalLink,
  Globe,
  HeartPulse,
  Home,
  Landmark,
  RefreshCw,
  Sprout,
  Waves,
  Zap,
} from "lucide-react";
import { LIVE_COLOUR_BG, LIVE_COLOUR_TEXT, type LiveEventSite, type LiveSiteIcon } from "@/lib/events/live-sites";
import { cn } from "@/lib/utils";

export function LiveSiteGlyph({ icon, size = 16 }: { icon: LiveSiteIcon; size?: number }) {
  switch (icon) {
    case "waves":
      return <Waves size={size} aria-hidden />;
    case "heart":
      return <HeartPulse size={size} aria-hidden />;
    case "home":
      return <Home size={size} aria-hidden />;
    case "globe":
      return <Globe size={size} aria-hidden />;
    case "briefcase":
      return <Briefcase size={size} aria-hidden />;
    case "zap":
      return <Zap size={size} aria-hidden />;
    case "cpu":
      return <Cpu size={size} aria-hidden />;
    case "sprout":
      return <Sprout size={size} aria-hidden />;
    case "landmark":
      return <Landmark size={size} aria-hidden />;
  }
}

export function LiveEventStage({ site, index, total }: { site: LiveEventSite; index: number; total: number }) {
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setStatus("loading");
    const timer = window.setTimeout(() => {
      setStatus((prev) => (prev === "loading" ? "fallback" : prev));
    }, 9000);
    return () => window.clearTimeout(timer);
  }, [site.url, reloadKey]);

  return (
    <section aria-label={`Live preview of ${site.title}`} className="mx-auto w-full max-w-[1440px] px-3 pt-3 sm:px-5 md:px-8">
      <div className="overflow-hidden rounded-3xl border-4 border-ev-ink bg-ev-paper shadow-[8px_10px_0_0_var(--ev-ink)]">
        {/* Browser chrome bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-ev-ink bg-ev-night px-4 py-2.5 text-ev-paper">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={cn(
                "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ev-paper/30",
                LIVE_COLOUR_BG[site.colour],
                LIVE_COLOUR_TEXT[site.colour],
              )}
            >
              <LiveSiteGlyph icon={site.icon} size={16} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="ev-display truncate text-[22px] leading-none tracking-wide text-ev-paper">{site.title}</span>
                <span className="rounded-full bg-ev-paper/15 px-2 py-0.5 text-[11px] font-bold tabular-nums text-ev-mango">
                  {index + 1} / {total}
                </span>
              </div>
              <div className="truncate text-[12px] font-medium text-ev-paper/75">{site.domain}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              aria-label={`Reload ${site.title} preview`}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-ev-paper/30 px-3 py-1.5 text-[12px] font-bold text-ev-paper transition-colors hover:border-ev-mango hover:text-ev-mango"
            >
              <RefreshCw size={13} aria-hidden />
              <span className="hidden sm:inline">Reload</span>
            </button>
            <a
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ev-btn-primary !border-2 !border-ev-paper/20 !px-4 !py-1.5 !text-[13px]"
            >
              Open site <ExternalLink size={13} aria-hidden />
            </a>
          </div>
        </div>

        {/* Live viewport */}
        <div className="relative h-[58vh] min-h-[380px] w-full bg-ev-paper md:h-[64vh] md:min-h-[460px]">
          {status === "loading" && (
            <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-ev-paper/95 p-6 text-center">
              <div className={cn("h-2 w-40 overflow-hidden rounded-full border-2 border-ev-ink bg-ev-paper")}>
                <div className={cn("h-full w-1/2 animate-pulse", LIVE_COLOUR_BG[site.colour])} />
              </div>
              <div className="ev-display text-[28px] text-ev-ink">Loading {site.title}</div>
              <div className="text-[13px] font-semibold text-ev-ink/70">{site.domain}</div>
            </div>
          )}

          {status === "fallback" ? (
            <div className={cn("flex h-full flex-col items-center justify-center gap-5 p-8 text-center", LIVE_COLOUR_BG[site.colour], LIVE_COLOUR_TEXT[site.colour])}>
              <span className="inline-flex h-16 w-16 items-center justify-center rounded-full border-4 border-ev-ink bg-ev-paper text-ev-ink">
                <LiveSiteGlyph icon={site.icon} size={30} />
              </span>
              <div className="ev-display text-[48px] leading-none">{site.title}</div>
              <p className="max-w-md text-[15px] font-semibold opacity-90">
                {site.domain} took too long to respond inside the preview window. You can open the live site directly.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <a href={site.url} target="_blank" rel="noopener noreferrer" className="ev-btn-dark">
                  Open {site.domain} <ExternalLink size={15} aria-hidden />
                </a>
                <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="ev-btn-outline">
                  Try again
                </button>
              </div>
            </div>
          ) : (
            <iframe
              key={`${site.slug}-${reloadKey}`}
              src={site.url}
              title={`${site.title} live summit website`}
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
              referrerPolicy="no-referrer-when-downgrade"
              onLoad={() => setStatus("ready")}
              onError={() => setStatus("fallback")}
              className={cn(
                "h-full w-full border-0 transition-opacity duration-300 motion-reduce:transition-none",
                status === "ready" ? "opacity-100" : "opacity-0",
              )}
            />
          )}
        </div>
      </div>
    </section>
  );
}