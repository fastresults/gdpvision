import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { eventsAdminAccess } from "@/lib/events/admin-toolkit.functions";
import { Wordmark } from "@/components/marketing/Wordmark";
import { scrollToTop } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/events-admin")({
  head: () => ({
    meta: [
      { title: "Events Admin — GDP Events" },
      { name: "description", content: "Run GDP Events: summit series, editions, programme, registrations, check-in and site sync." },
      { property: "og:title", content: "Events Admin — GDP Events" },
      { property: "og:description", content: "The GDP Events administration workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: EventsAdminLayout,
});

const NAV = [
  { to: "/events-admin", label: "Dashboard", exact: true },
  { to: "/events-admin/series", label: "Series" },
  { to: "/events-admin/events", label: "Events" },
  { to: "/events-admin/programme", label: "Agenda, speakers & media" },
  { to: "/events-admin/registrations", label: "Registrations & check-in" },
  { to: "/events-admin/sync", label: "Site sync" },
  { to: "/events-admin/enquiries", label: "Enquiries" },
] as const;

function EventsAdminLayout() {
  const accessFn = useServerFn(eventsAdminAccess);
  const access = useQuery({ queryKey: ["events-admin", "access"], queryFn: () => accessFn() });

  return (
    <div className="min-h-dvh bg-paper-50 text-ink-950 antialiased">
      <header className="sticky top-0 z-30 border-b border-line-200 bg-paper-0/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-5 py-3.5 md:px-8">
          <div className="flex items-center gap-3.5">
            <Link to="/" onClick={() => scrollToTop()} aria-label="GDPVision home" className="shrink-0">
              <Wordmark className="h-7" />
            </Link>
            <span aria-hidden className="h-5 w-px bg-line-200" />
            <Link to="/events-admin" className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-600 hover:text-ink-950">
              Events Admin
            </Link>
          </div>
          <div className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-600">
            <Link to="/events" className="transition-colors hover:text-ink-950">View public site</Link>
            <Link to="/admin/countries" className="transition-colors hover:text-ink-950">Super Admin</Link>
          </div>
        </div>
        <nav aria-label="Events Admin" className="mx-auto flex max-w-[1400px] gap-1 overflow-x-auto border-t border-line-100 px-5 md:px-8">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: "exact" in n }}
              className="whitespace-nowrap border-b-2 border-transparent px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-500 transition-colors hover:text-ink-950"
              activeProps={{ className: "!border-gold-500 !text-ink-950 font-semibold" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-[1400px] px-5 py-8 md:px-8">
        {access.isLoading ? (
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-ink-500">Checking access…</p>
        ) : !access.data?.admin ? (
          <div className="border border-line-200 bg-paper-0 p-6 text-[15px] text-ink-800">
            Only administrators can use Events Admin.
          </div>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  );
}
