import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, CalendarDays, MapPin, Users } from "lucide-react";
import { getPublicEvent } from "@/lib/events/events.functions";
import { FORMAT_LABEL, placesLeft, registrationWindow, isUpcoming } from "@/lib/events/rules";
import { Countdown, formatEventDate, PlaceholderBadge } from "@/components/events/EventParts";
import { RegisterForm } from "@/components/events/RegisterForm";

const SITE_URL = "https://gdpvision.com";
const detailQuery = (slug: string) =>
  queryOptions({ queryKey: ["events", "detail", slug], queryFn: () => getPublicEvent({ data: { slug } }) });

export const Route = createFileRoute("/events/$slug")({
  loader: async ({ context, params }) => {
    const d = await context.queryClient.ensureQueryData(detailQuery(params.slug));
    if (!d) throw notFound();
    return d;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Event unavailable — GDP Events" }, { name: "robots", content: "noindex" }] };
    const ev = loaderData.event;
    const title = `${ev.title} — GDP Events`;
    const desc = ev.summary ?? ev.tagline ?? "A GDPVision event.";
    const img = ev.hero_url ? (ev.hero_url.startsWith("http") ? ev.hero_url : SITE_URL + ev.hero_url) : null;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(img ? [{ property: "og:image", content: img }, { name: "twitter:image", content: img }] : []),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-5 py-24 text-center">
      <h1 className="font-serif text-[40px] text-ink-950">Event not found</h1>
      <Link to="/events" className="btn-primary mt-8 inline-flex">All events</Link>
    </div>
  ),
  component: EventPage,
});

function linkTarget(l: { kind: string; ref: string }) {
  switch (l.kind) {
    case "chamber":
      return { href: "/#instrument", kicker: `Chamber ${l.ref}` };
    case "index":
      return { href: "/#measures", kicker: `Index · ${l.ref}` };
    case "op_ed":
      return { href: `/op-eds/${encodeURIComponent(l.ref)}`, kicker: "Op-ed" };
    case "country":
      return { href: "/record", kicker: `Country · ${l.ref}` };
    default:
      return { href: l.ref.startsWith("/") ? l.ref : "/", kicker: "GDPVision" };
  }
}

function EventPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(detailQuery(slug));
  if (!data) return null;
  const { event: ev, sessions, speakers, links, taken } = data;
  const partners = (data as { partners?: { id: string; name: string; tier: string | null; logo_url: string | null; url: string | null }[] }).partners ?? [];
  const regOpen = registrationWindow(ev) === "open";
  const left = placesLeft(ev.capacity, taken);
  const upcoming = isUpcoming(ev);

  return (
    <>
      <section className="relative border-b border-line-200 bg-canvas text-ink-950">
        {ev.hero_url && (
          <div className="relative h-[46vh] min-h-[320px] overflow-hidden border-b border-line-200 bg-paper-100">
            <img src={ev.hero_url} alt="" width={1600} height={912} className="h-full w-full object-cover" />
            {ev.is_placeholder && (
              <div className="absolute left-5 top-5"><PlaceholderBadge /></div>
            )}
          </div>
        )}
        <div className="mx-auto max-w-[1400px] px-5 py-12 md:px-8">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">
            {FORMAT_LABEL[ev.format]}{ev.theme ? ` · ${ev.theme}` : ""}
          </div>
          <h1 className="mt-3 max-w-[18ch] font-serif text-[42px] leading-[1.08] text-ink-950 md:text-[60px]">{ev.title}</h1>
          {ev.tagline && <p className="mt-4 max-w-2xl text-[18px] leading-relaxed text-ink-700">{ev.tagline}</p>}
          <div className="mt-7 flex flex-wrap items-center gap-6 text-[14px] text-ink-700">
            <span className="flex items-center gap-2"><CalendarDays size={16} className="text-gold-500" /> {formatEventDate(ev.starts_at, ev.starts_at ? { weekday: "short" } : {})}{ev.ends_at && ev.starts_at && formatEventDate(ev.ends_at) !== formatEventDate(ev.starts_at) ? ` – ${formatEventDate(ev.ends_at)}` : ""}</span>
            {(ev.venue || ev.city) && <span className="flex items-center gap-2"><MapPin size={16} className="text-gold-500" /> {[ev.venue, ev.city].filter(Boolean).join(", ")}</span>}
            {left != null && upcoming && <span className="flex items-center gap-2"><Users size={16} className="text-gold-500" /> {left > 0 ? `${left} places left` : "Full · waitlist open"}</span>}
          </div>
          {upcoming && <div className="mt-8"><Countdown iso={ev.starts_at} /></div>}
        </div>
      </section>

      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 py-16 md:px-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-16">
          {(ev.summary || ev.body) && (
            <section>
              {ev.summary && <p className="font-serif text-[22px] leading-snug text-ink-950">{ev.summary}</p>}
              {ev.body && (
                <div className="mt-5 space-y-2.5 text-[16px] leading-relaxed text-ink-700">
                  {ev.body.replace(/\*\*/g, "").split(/\n+/).filter((l) => l.trim()).map((l, i) => (
                    <p key={i}>{l.replace(/^-\s+/, "• ")}</p>
                  ))}
                </div>
              )}
            </section>
          )}

          {sessions.length > 0 && (
            <section>
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Schedule</div>
              <h2 className="mt-1 font-serif text-[32px] text-ink-950">Agenda</h2>
              <ol className="mt-6 space-y-4">
                {sessions.map((s, i) => (
                  <li key={s.id} className="flex gap-5 border border-line-200 bg-paper-0 p-5">
                    <div className="w-20 shrink-0 font-mono text-[14px] font-bold tabular-nums text-gold-500">
                      {s.starts_at ? new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(s.starts_at)) : String(i + 1).padStart(2, "0")}
                    </div>
                    <div>
                      <h3 className="font-serif text-[19px] text-ink-950">{s.title}</h3>
                      {s.description && <p className="mt-1 text-[14px] text-ink-700">{s.description}</p>}
                      {s.speaker_names.length > 0 && <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-500">{s.speaker_names.join(", ")}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {speakers.length > 0 && (
            <section>
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Voices</div>
              <h2 className="mt-1 font-serif text-[32px] text-ink-950">Speakers</h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                {speakers.map((sp) => (
                  <li key={sp.id} className="border border-line-200 bg-paper-0 p-5">
                    <div className="font-serif text-[20px] text-ink-950">{sp.name}</div>
                    <div className="mt-1 text-[13px] text-ink-600">{[sp.role, sp.organisation].filter(Boolean).join(" · ")}</div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {partners.length > 0 && (
            <section>
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Institutions</div>
              <h2 className="mt-1 font-serif text-[32px] text-ink-950">Partners</h2>
              <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {partners.map((p) => {
                  const inner = (
                    <>
                      <div className="flex h-16 items-center justify-center">
                        {p.logo_url ? <img src={p.logo_url} alt={p.name} loading="lazy" className="max-h-16 max-w-full object-contain" /> : <span className="text-center text-[15px] font-bold">{p.name}</span>}
                      </div>
                      <div className="mt-3 text-center text-[13px] font-medium text-ink-950">{p.name}</div>
                      {p.tier && <div className="text-center font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500">{p.tier}</div>}
                    </>
                  );
                  return (
                    <li key={p.id} className="border border-line-200 bg-paper-0 p-4">
                      {p.url ? <a href={p.url} target="_blank" rel="noreferrer" className="block">{inner}</a> : inner}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {links.length > 0 && (
            <section>
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Evidence</div>
              <h2 className="mt-1 font-serif text-[32px] text-ink-950">From the Second Brain</h2>
              <p className="mt-2 max-w-xl text-[14px] text-ink-600">The Chambers, indexes and records this event draws on.</p>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {links.map((l) => {
                  const t = linkTarget(l);
                  return (
                    <li key={l.id}>
                      <a href={t.href} className="public-card group flex h-full items-start justify-between gap-4 border border-line-200 bg-surface p-5 transition-colors hover:border-gold-500">
                        <span>
                          <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-ink-500">{t.kicker}</span>
                          <span className="mt-2 block font-serif text-[20px] text-ink-950">{l.label ?? l.ref}</span>
                        </span>
                        <ArrowUpRight size={20} className="shrink-0 text-ink-400 group-hover:text-gold-500" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {ev.hosts.length > 0 && (
            <section>
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Hosts</div>
              <h2 className="mt-1 font-serif text-[26px] text-ink-950">Hosted by</h2>
              <p className="mt-2 text-[16px] text-ink-700">{ev.hosts.join(" · ")}</p>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          {upcoming && ev.registration_url ? (
            <div className="public-card border border-line-200 bg-surface p-6">
              <h3 className="font-serif text-[24px] text-ink-950">Join this summit</h3>
              <p className="mt-2 text-[14px] text-ink-600">Registration is handled on the official summit website.</p>
              <a href={ev.registration_url} target="_blank" rel="noreferrer" className="btn-primary mt-5 inline-flex items-center gap-2">Register on the summit site <ArrowUpRight size={16} /></a>
              {ev.site_url && <a href={ev.site_url} target="_blank" rel="noreferrer" className="mt-4 block font-mono text-[11px] uppercase tracking-[0.14em] text-ink-700 underline decoration-line-200 underline-offset-4 hover:text-ink-950">Visit summit site</a>}
            </div>
          ) : upcoming ? (
            <RegisterForm slug={ev.slug} open={regOpen} />
          ) : (
            <div className="public-card border border-line-200 bg-surface p-6">
              <h3 className="font-serif text-[24px] text-ink-950">This event has finished</h3>
              {ev.recording_url ? (
                <a href={ev.recording_url} target="_blank" rel="noreferrer" className="btn-primary mt-5 inline-flex">Watch the recording</a>
              ) : (
                <p className="mt-2 text-[14px] text-ink-600">A recording is available on request.</p>
              )}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
