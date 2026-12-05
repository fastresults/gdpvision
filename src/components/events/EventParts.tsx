import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { FORMAT_LABEL } from "@/lib/events/rules";

export const COLOUR_BG: Record<string, string> = {
  sea: "bg-paper-0",
  coral: "bg-paper-0",
  mango: "bg-paper-0",
  palm: "bg-paper-0",
  night: "bg-paper-0",
};
export const COLOUR_TEXT: Record<string, string> = {
  sea: "text-ink-950",
  coral: "text-ink-950",
  mango: "text-ink-950",
  palm: "text-ink-950",
  night: "text-ink-950",
};

export type EventCardData = {
  slug: string;
  title: string;
  tagline: string | null;
  starts_at: string | null;
  date_tba?: boolean;
  city: string | null;
  venue: string | null;
  format: string;
  theme: string | null;
  hero_url: string | null;
  colour: string;
  is_placeholder: boolean;
  site_url?: string | null;
};

export function formatEventDate(iso: string | null, opts: Intl.DateTimeFormatOptions = {}) {
  if (!iso) return "Dates to be announced";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC", ...opts }).format(new Date(iso));
}

export function DateBlock({ iso, className }: { iso: string | null; className?: string }) {
  if (!iso)
    return (
      <div className={cn("border border-line-200 bg-paper-50 px-3 py-2 text-center leading-none", className)}>
        <div className="font-mono text-[15px] font-bold uppercase tracking-[0.12em] text-ink-950">TBA</div>
        <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500">Dates soon</div>
      </div>
    );
  const d = new Date(iso);
  return (
    <div className={cn("border border-line-200 bg-paper-50 px-3 py-2 text-center leading-none", className)}>
      <div className="font-sans text-[28px] font-bold tabular-nums text-ink-950">{d.getUTCDate()}</div>
      <div className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-gold-500">{new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" }).format(d)}</div>
      <div className="mt-0.5 font-mono text-[10px] tabular-nums text-ink-500">{d.getUTCFullYear()}</div>
    </div>
  );
}

export function PlaceholderBadge() {
  return (
    <span className="inline-block border border-line-200 bg-paper-0 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-700">
      Sample event
    </span>
  );
}

/** Short display name for a summit website, e.g. "cis27.com". */
export function siteHost(url: string) {
  try { return new URL(url).host.replace(/^www\./, ""); } catch { return url; }
}

/** Opens the summit's own website in a new tab. Sits above stretched card links. */
export function SiteLink({ url, name, className }: { url: string | null | undefined; name: string; className?: string }) {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Visit the ${name} website at ${siteHost(url)} (opens in a new tab)`}
      className={cn(
        "btn-secondary relative z-10 inline-flex w-fit max-w-full items-center gap-1.5 whitespace-nowrap !px-3 !py-1.5 !text-[12px]",
        className,
      )}
    >
      Visit {siteHost(url)} <ArrowUpRight size={14} aria-hidden />
    </a>
  );
}

export function EventTile({ ev, index = 0, large = false }: { ev: EventCardData; index?: number; large?: boolean }) {
  return (
    <div
      className={cn(
        "public-card group relative flex flex-col overflow-hidden border border-line-200 bg-surface text-ink-950 transition-colors hover:border-gold-500",
        large && "md:col-span-2",
      )}
    >
      {ev.hero_url && (
        <div className={cn("relative overflow-hidden border-b border-line-200 bg-paper-100", large ? "aspect-[21/9]" : "aspect-[16/9]")}>
          <img
            src={ev.hero_url}
            alt=""
            loading={index < 2 ? "eager" : "lazy"}
            width={1600}
            height={912}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
          <div className="absolute left-4 top-4 flex gap-2">
            {ev.is_placeholder && <PlaceholderBadge />}
          </div>
        </div>
      )}
      <div className="flex flex-1 gap-5 p-6">
        <DateBlock iso={ev.starts_at} className="shrink-0 self-start" />
        <div className="min-w-0 flex-1">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-500">
            {FORMAT_LABEL[ev.format] ?? ev.format}
            {ev.theme ? ` · ${ev.theme}` : ""}
          </div>
          <h3 className={cn("mt-2 font-serif leading-tight text-ink-950", large ? "text-[28px] md:text-[36px]" : "text-[24px]")}>
            <Link to="/events/$slug" params={{ slug: ev.slug }} className="after:absolute after:inset-0 after:content-['']">
              {ev.title}
            </Link>
          </h3>
          {ev.tagline && <p className="mt-2.5 text-[14px] leading-relaxed text-ink-700">{ev.tagline}</p>}
          {(ev.city || ev.venue) && (
            <p className="mt-3 flex items-center gap-1.5 text-[13px] text-ink-500">
              <MapPin size={14} /> {ev.city ?? ev.venue}
            </p>
          )}
          <SiteLink url={ev.site_url} name={ev.title} className="mt-4" />
        </div>
        <ArrowUpRight
          size={20}
          className="shrink-0 text-ink-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-500 motion-reduce:transition-none"
        />
      </div>
    </div>
  );
}

/** Live countdown to an event start; static when reduced motion is preferred. */
export function Countdown({ iso }: { iso: string | null }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setInterval(() => setNow(Date.now()), reduce ? 60_000 : 1000);
    return () => window.clearInterval(id);
  }, []);
  if (now == null || !iso) return null;
  const diff = Math.max(0, new Date(iso).getTime() - now);
  const parts = [
    { v: Math.floor(diff / 86_400_000), l: "days" },
    { v: Math.floor((diff / 3_600_000) % 24), l: "hours" },
    { v: Math.floor((diff / 60_000) % 60), l: "mins" },
    { v: Math.floor((diff / 1000) % 60), l: "secs" },
  ];
  return (
    <div className="flex gap-3" aria-label={`${parts[0].v} days to go`}>
      {parts.map((p) => (
        <div key={p.l} className="min-w-[68px] border border-line-200 bg-paper-0 px-3 py-2 text-center text-ink-950">
          <div className="font-sans text-[26px] font-bold leading-none tabular-nums">{String(p.v).padStart(2, "0")}</div>
          <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">{p.l}</div>
        </div>
      ))}
    </div>
  );
}
