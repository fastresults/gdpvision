import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { getPublicSeries } from "@/lib/events/events.functions";
import { isUpcoming } from "@/lib/events/rules";
import { EventTile, formatEventDate, SiteLink } from "@/components/events/EventParts";

const seriesQuery = (slug: string) =>
  queryOptions({ queryKey: ["events", "series", slug], queryFn: () => getPublicSeries({ data: { slug } }) });

export const Route = createFileRoute("/events/series/$slug")({
  loader: async ({ context, params }) => {
    const d = await context.queryClient.ensureQueryData(seriesQuery(params.slug));
    if (!d) throw notFound();
    return { name: d.series.name, summary: d.series.summary, hero: d.events.find((e) => e.hero_url)?.hero_url ?? null };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.name} — GDP Events` : "Summit series — GDP Events";
    const description = loaderData?.summary ?? "Every edition of this GDP Events summit, upcoming and past.";
    const img = loaderData?.hero && loaderData.hero.startsWith("https://") ? loaderData.hero : null;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(img ? [{ property: "og:image", content: img }, { name: "twitter:image", content: img }] : []),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-[1400px] px-5 py-24 md:px-8">
      <h1 className="font-serif text-[40px] text-ink-950">Series not found</h1>
      <Link to="/events" className="btn-primary mt-6 inline-flex">All events</Link>
    </div>
  ),
  component: SeriesPage,
});

function SeriesPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(seriesQuery(slug));
  if (!data) return null;
  const { series, events, media } = data;
  const upcoming = events.filter((e) => isUpcoming(e));
  const past = events.filter((e) => !isUpcoming(e)).reverse();
  return (
    <>
      <section className="border-b border-line-200 bg-paper-0 text-ink-950">
        <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-8 md:py-20">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">
            {series.short_name ?? "Summit"} · {series.sector}
          </div>
          <h1 className="mt-4 max-w-[18ch] font-serif text-[42px] leading-[1.08] text-ink-950 md:text-[60px]">{series.name}</h1>
          {series.summary && <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-ink-700">{series.summary}</p>}
          <a href={series.site_url} target="_blank" rel="noreferrer" className="btn-primary mt-8 inline-flex items-center gap-2">
            Visit summit site <ArrowUpRight size={16} />
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-5 py-16 md:px-8">
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Upcoming</div>
        <h2 className="mt-1 font-serif text-[32px] text-ink-950">Next edition</h2>
        {upcoming.length === 0 ? (
          <p className="mt-4 text-[15px] text-ink-600">The next edition will be announced soon.</p>
        ) : (
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            {upcoming.map((e, i) => <EventTile key={e.slug} ev={e} index={i} />)}
          </div>
        )}
      </section>

      <section className="border-y border-line-200 bg-paper-100">
        <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-8">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Archive</div>
          <h2 className="mt-1 font-serif text-[32px] text-ink-950">Past editions</h2>
          {past.length === 0 ? (
            <p className="mt-4 text-[15px] text-ink-600">This is the series' first edition. Recordings and photos will appear here afterwards.</p>
          ) : (
            <ul className="mt-6 divide-y divide-line-200 border-y border-line-200">
              {past.map((e) => (
                <li key={e.slug} className="flex flex-wrap items-center gap-4">
                  <Link to="/events/$slug" params={{ slug: e.slug }} className="flex flex-1 flex-wrap justify-between gap-4 py-5">
                    <span className="font-serif text-[24px] text-ink-950 hover:text-gold-500">{e.title}</span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-600">{formatEventDate(e.starts_at)}</span>
                  </Link>
                  <SiteLink url={e.site_url} name={e.title} />
                </li>
              ))}
            </ul>
          )}
          {media.filter((m) => m.kind === "photo").length > 0 && (
            <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
              {media.filter((m) => m.kind === "photo").map((m) => (
                <figure key={m.url} className="overflow-hidden border border-line-200 bg-paper-0">
                  <img src={m.url} alt={m.caption ?? ""} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  {(m.caption || m.credit) && <figcaption className="p-2.5 text-[12px] text-ink-600">{m.caption}{m.credit ? ` · ${m.credit}` : ""}</figcaption>}
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
