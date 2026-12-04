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
      <div className="overflow-hidden border border-line-200 bg-paper-0">
        {/* Browser chrome bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-200 bg-paper-100 px-4 py-2.5 text-ink-950">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={cn(
                "inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line-200",
                LIVE_COLOUR_BG[site.colour],
                LIVE_COLOUR_TEXT[site.colour],
              )}
            >
              <LiveSiteGlyph icon={site.icon} size={16} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate font-serif text-[18px] leading-none text-ink-950">{site.title}</span>
                <span className="border border-line-200 bg-paper-0 px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-gold-500">
                  {index + 1} / {total}
                </span>
              </div>
              <div className="truncate font-mono text-[11px] text-ink-500">{site.domain}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              aria-label={`Reload ${site.title} preview`}
              className="btn-secondary !px-3 !py-1.5 !text-[12px]"
            >
              <RefreshCw size={13} aria-hidden />
              <span className="hidden sm:inline">Reload</span>
            </button>
            <a
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary !px-3.5 !py-1.5 !text-[12px]"
            >
              Open site <ExternalLink size={13} aria-hidden />
            </a>
          </div>
        </div>

        {/* Live viewport */}
        <div className="relative h-[58vh] min-h-[380px] w-full bg-paper-50 md:h-[64vh] md:min-h-[460px]">
          {status === "loading" && (
            <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-paper-50/95 p-6 text-center">
              <div className="h-1.5 w-40 overflow-hidden border border-line-200 bg-paper-100">
                <div className="h-full w-1/2 animate-pulse bg-gold-500" />
              </div>
              <div className="font-serif text-[22px] text-ink-950">Loading {site.title}</div>
              <div className="font-mono text-[11px] text-ink-500">{site.domain}</div>
            </div>
          )}

          {status === "fallback" ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 bg-paper-50 p-8 text-center text-ink-950">
              <span className="inline-flex h-14 w-14 items-center justify-center border border-line-200 bg-paper-0 text-ink-950">
                <LiveSiteGlyph icon={site.icon} size={26} />
              </span>
              <div className="font-serif text-[32px] leading-none">{site.title}</div>
              <p className="max-w-md text-[14px] text-ink-600">
                {site.domain} took too long to respond inside the preview window. You can open the live site directly.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <a href={site.url} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  Open {site.domain} <ExternalLink size={15} aria-hidden />
                </a>
                <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="btn-secondary">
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