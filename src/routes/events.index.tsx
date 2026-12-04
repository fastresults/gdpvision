import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { listPublicEvents, listPublicSeries } from "@/lib/events/events.functions";
import { isUpcoming, FORMAT_LABEL } from "@/lib/events/rules";
import { Countdown, EventTile, formatEventDate, PlaceholderBadge, SiteLink } from "@/components/events/EventParts";
import { cn } from "@/lib/utils";

const eventsQuery = queryOptions({ queryKey: ["events", "public"], queryFn: () => listPublicEvents() });
const seriesQuery = queryOptions({ queryKey: ["events", "series"], queryFn: () => listPublicSeries() });

const TITLE = "GDP Events — summits, roundtables and briefings";
const DESCRIPTION =
  "Register for GDPVision summits, ministers' roundtables and public briefings across the Caribbean, where national economic decisions are tested in the open.";

export const Route = createFileRoute("/events/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(eventsQuery), context.queryClient.ensureQueryData(seriesQuery)]),
  component: EventsIndex,
});

function EventsIndex() {
  const { data: events } = useSuspenseQuery(eventsQuery);
  const { data: series } = useSuspenseQuery(seriesQuery);
  const [format, setFormat] = useState<string>("all");
  const [theme, setTheme] = useState<string>("all");

  const upcoming = events.filter((e) => isUpcoming(e));
  const past = events.filter((e) => !isUpcoming(e)).reverse();
  const themes = useMemo(() => Array.from(new Set(events.map((e) => e.theme).filter(Boolean))) as string[], [events]);
  const filtered = upcoming.filter((e) => (format === "all" || e.format === format) && (theme === "all" || e.theme === theme));
  const next = upcoming[0];

  return (
    <>
      {/* HERO */}
      <section className="border-b border-line-200 bg-paper-0">
        <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-8 md:py-24">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-gold-500">
            GDPVision · Events
          </div>
          <h1 className="mt-4 max-w-[16ch] font-serif text-[48px] leading-[1.05] text-ink-950 sm:text-[64px] md:text-[76px]">
            Decide it together.
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink-700">
            Summits, roundtables and public briefings where governments, investors and citizens test national economic
            choices with live data from the Second Brain.
          </p>
          {next && (
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Countdown iso={next.starts_at} />
              <Link to="/events/live" className="btn-accent">
                View live
              </Link>
              <Link to="/events/$slug" params={{ slug: next.slug }} className="btn-primary">
                Next: {next.title}
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* MARQUEE */}
      <div className="events-marquee-wrap overflow-hidden border-b border-line-200 bg-charcoal py-3 text-paper-0" aria-hidden>
        <div className="events-marquee flex w-max gap-10 whitespace-nowrap">
          {[...upcoming, ...upcoming, ...upcoming, ...upcoming].map((e, i) => (
            <span key={i} className="font-mono text-[12px] uppercase tracking-[0.16em] text-paper-100">
              {e.title} <span className="text-gold-300">· {formatEventDate(e.starts_at)}</span>
            </span>
          ))}
        </div>
      </div>

      {/* SERIES */}
      <section id="series" className="mx-auto max-w-[1400px] scroll-mt-24 px-5 pt-16 md:px-8">
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Series</div>
        <h2 className="mt-1 font-serif text-[36px] text-ink-950 md:text-[44px]">The summits</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {series.map((s) => {
            const eds = events.filter((e) => e.series_id === s.id);
            const nextEd = eds.find((e) => isUpcoming(e));
            return (
              <div
                key={s.slug}
                className="relative flex min-h-[210px] flex-col justify-between gap-3 border border-line-200 bg-paper-0 p-5 text-ink-950 transition-colors hover:border-gold-500"
              >
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-500">{s.short_name} · {s.sector}</div>
                <h3 className="font-serif text-[22px] leading-snug text-ink-950">
                  <Link to="/events/series/$slug" params={{ slug: s.slug }} className="after:absolute after:inset-0 after:content-['']">
                    {s.name}
                  </Link>
                </h3>
                <div className="text-[13px] text-ink-600">
                  {nextEd ? `Next: ${formatEventDate(nextEd.starts_at)}` : eds.length ? `${eds.length} edition${eds.length > 1 ? "s" : ""}` : "Announcing soon"}
                </div>
                <SiteLink url={s.site_url} name={s.name} />
              </div>
            );
          })}
        </div>
      </section>

      {/* UPCOMING */}
      <section id="upcoming" className="mx-auto max-w-[1400px] scroll-mt-24 px-5 py-16 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Calendar</div>
            <h2 className="mt-1 font-serif text-[36px] text-ink-950 md:text-[44px]">Upcoming</h2>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter events">
            {["all", "in_person", "hybrid", "online"].map((f) => (
              <FilterChip key={f} active={format === f} onClick={() => setFormat(f)}>
                {f === "all" ? "Every format" : FORMAT_LABEL[f]}
              </FilterChip>
            ))}
            <span className="mx-1 w-px bg-line-200" aria-hidden />
            <FilterChip active={theme === "all"} onClick={() => setTheme("all")}>Every theme</FilterChip>
            {themes.map((t) => (
              <FilterChip key={t} active={theme === t} onClick={() => setTheme(t)}>{t}</FilterChip>
            ))}
          </div>
        </div>
        {filtered.length === 0 ? (
          <p className="mt-10 border border-dashed border-line-200 bg-paper-0 p-10 text-center text-[15px] text-ink-600">
            No upcoming events match these filters yet.
          </p>
        ) : (
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {filtered.map((e, i) => (
              <EventTile key={e.slug} ev={e} index={i} large={i === 0 && filtered.length > 2} />
            ))}
          </div>
        )}
      </section>

      {/* PAST */}
      <section id="past" className="scroll-mt-24 border-y border-line-200 bg-paper-100">
        <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-8">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Archive</div>
          <h2 className="mt-1 font-serif text-[36px] text-ink-950 md:text-[44px]">Past &amp; recordings</h2>
          {past.length === 0 ? (
            <p className="mt-6 text-[15px] text-ink-600">Past events will appear here.</p>
          ) : (
            <ul className="mt-8 divide-y divide-line-200 border-y border-line-200">
              {past.map((e) => (
                <li key={e.slug} className="flex flex-wrap items-center gap-4 transition-colors hover:bg-paper-0/70">
                  <Link
                    to="/events/$slug"
                    params={{ slug: e.slug }}
                    className="group flex flex-1 flex-wrap items-center justify-between gap-4 py-5"
                  >
                    <span className="font-serif text-[24px] text-ink-950 transition-colors group-hover:text-gold-500 md:text-[28px]">
                      {e.title}
                    </span>
                    <span className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-600">
                      {e.is_placeholder && <PlaceholderBadge />}
                      {formatEventDate(e.starts_at)} · {FORMAT_LABEL[e.format]}
                    </span>
                  </Link>
                  <SiteLink url={e.site_url} name={e.title} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* HOST CTA */}
      <section className="mx-auto max-w-[1400px] px-5 py-20 md:px-8">
        <div className="grid items-center gap-8 border border-line-200 bg-paper-0 p-8 md:grid-cols-[2fr_1fr] md:p-14">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Host</div>
            <h2 className="mt-2 font-serif text-[34px] leading-tight text-ink-950 md:text-[44px]">Bring GDP Events to your country.</h2>
          </div>
          <Link to="/events/host" className="btn-primary justify-self-start md:justify-self-end">
            Host an event
          </Link>
        </div>
      </section>
    </>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors",
        active ? "border-ink-950 bg-ink-950 text-paper-0" : "border-line-200 bg-paper-0 text-ink-700 hover:border-ink-950 hover:text-ink-950",
      )}
    >
      {children}
    </button>
  );
}
