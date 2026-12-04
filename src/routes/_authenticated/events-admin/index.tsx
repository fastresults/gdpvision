import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { eventsDashboard } from "@/lib/events/admin-toolkit.functions";
import { formatEventDate } from "@/components/events/EventParts";

export const Route = createFileRoute("/_authenticated/events-admin/")({
  head: () => ({ meta: [{ title: "Dashboard — Events Admin" }, { name: "description", content: "GDP Events at a glance." }, { property: "og:title", content: "Dashboard — Events Admin" }, { property: "og:description", content: "GDP Events at a glance." }] }),
  component: Dashboard,
});

const GAP_LABEL: Record<string, string> = { dates: "Dates", venue: "Venue", description: "Description", photo: "Photo", agenda: "Agenda", speakers: "Speakers" };

function Dashboard() {
  const fn = useServerFn(eventsDashboard);
  const q = useQuery({ queryKey: ["events-admin", "dashboard"], queryFn: () => fn() });
  if (q.isLoading) return <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-ink-500">Loading…</p>;
  if (q.error) return <p className="text-signal-red">{(q.error as Error).message}</p>;
  const d = q.data!;
  const published = d.events.filter((e) => e.status === "published").length;
  const waitlist = d.events.reduce((n, e) => n + e.waitlist, 0);
  return (
    <div className="space-y-8">
      <div>
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Overview</div>
        <h1 className="mt-1 font-serif text-[32px] leading-tight text-ink-950">Events Dashboard</h1>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Editions" value={d.events.length} />
        <Stat label="Published" value={published} accent="text-signal-green" />
        <Stat label="Registrations this week" value={d.registrationsThisWeek} accent="text-gold-500" />
        <Stat label="On waitlists" value={waitlist} accent={waitlist > 0 ? "text-signal-amber" : undefined} />
      </div>
      <section>
        <h2 className="font-serif text-[24px] text-ink-950">Editions and gaps to fill</h2>
        <div className="mt-4 overflow-x-auto border border-line-200 bg-paper-0">
          <table className="w-full text-[14px]">
            <thead className="border-b border-line-200 bg-paper-100 text-left font-mono text-[11px] uppercase tracking-[0.12em] text-ink-600">
              <tr><th className="px-4 py-3">Edition</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Confirmed / waitlist</th><th className="px-4 py-3">Still missing</th></tr>
            </thead>
            <tbody>
              {d.events.map((e) => (
                <tr key={e.id} className="border-t border-line-100 hover:bg-paper-50">
                  <td className="px-4 py-3 font-medium text-ink-950">{e.title}</td>
                  <td className="px-4 py-3 text-ink-700">{formatEventDate(e.starts_at)}</td>
                  <td className="px-4 py-3">
                    <span className={`font-mono text-[11px] uppercase tracking-[0.12em] ${e.status === "published" ? "text-signal-green" : "text-ink-500"}`}>
                      {e.status === "published" ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-sans font-bold tabular-nums text-ink-950">
                    {e.confirmed} / {e.waitlist}{e.capacity ? ` of ${e.capacity}` : ""}
                  </td>
                  <td className="px-4 py-3">
                    {e.gaps.length === 0 ? (
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-signal-green">Complete</span>
                    ) : (
                      <span className="flex flex-wrap gap-1.5">
                        {e.gaps.map((g) => <span key={g} className="border border-line-200 bg-paper-50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-700">{GAP_LABEL[g]}</span>)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[14px] text-ink-600">
          Fill gaps in <Link to="/events-admin/events" className="text-ink-950 underline decoration-line-200 underline-offset-4 hover:decoration-gold-500">Events</Link> and <Link to="/events-admin/programme" className="text-ink-950 underline decoration-line-200 underline-offset-4 hover:decoration-gold-500">Agenda, speakers &amp; media</Link>. <span className="font-sans font-bold tabular-nums text-ink-950">{d.enquiries}</span> host enquiries waiting in <Link to="/events-admin/enquiries" className="text-ink-950 underline decoration-line-200 underline-offset-4 hover:decoration-gold-500">Enquiries</Link>.
        </p>
      </section>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: string }) {
  return (
    <div className="border border-line-200 bg-paper-0 p-5">
      <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-500">{label}</div>
      <div className={`mt-2 font-sans text-[36px] font-bold leading-none tabular-nums ${accent ?? "text-ink-950"}`}>{value}</div>
    </div>
  );
}
