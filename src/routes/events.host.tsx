import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { listPublicEvents, submitHostEnquiry } from "@/lib/events/events.functions";
import { EventTile, type EventCardData } from "@/components/events/EventParts";

function SummitsStrip() {
  const q = useQuery({ queryKey: ["events", "public"], queryFn: () => listPublicEvents() });
  const evs = (q.data ?? []) as EventCardData[];
  if (!evs.length) return null;
  return (
    <section className="mx-auto max-w-[1400px] px-5 pt-16 md:px-8">
      <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Calendar</div>
      <h2 className="mt-1 font-serif text-[32px] text-ink-950">Our summits</h2>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {evs.map((ev, i) => (
          <li key={ev.slug}><EventTile ev={ev} index={i} /></li>
        ))}
      </ul>
    </section>
  );
}

const TITLE = "Host a GDP Event in your country";
const DESCRIPTION =
  "Bring a GDPVision summit, ministers' roundtable or public briefing to your country. Tell us what you have in mind and we'll shape it with you.";

export const Route = createFileRoute("/events/host")({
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
  component: HostPage,
});

const FORMATS = [
  { t: "Leadership summit", b: "Heads of Government and ministers test national choices side by side." },
  { t: "Ministers' roundtable", b: "A closed working session on one decision and the data behind it." },
  { t: "Investor forum", b: "Investors and government compare options in the Investment & Resilience Studio." },
  { t: "Public briefing", b: "Open the National Record and the Caribbean Indices to citizens and the press." },
];

function HostPage() {
  const send = useServerFn(submitHostEnquiry);
  const mut = useMutation({ mutationFn: (d: Record<string, string>) => send({ data: d as never }) });

  return (
    <>
      <section className="border-b border-line-200 bg-canvas text-ink-950">
        <div className="mx-auto max-w-[1400px] px-5 py-20 md:px-8">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Host</div>
          <h1 className="mt-3 max-w-[16ch] font-serif text-[48px] leading-[1.05] text-ink-950 md:text-[64px]">Host an event.</h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink-700">
            Bring GDPVision to your capital. We design the session around one real national decision and bring the
            live data to the room.
          </p>
        </div>
      </section>

      <SummitsStrip />

      <section className="mx-auto max-w-[1400px] px-5 py-16 md:px-8">
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Programmes</div>
        <h2 className="mt-1 font-serif text-[32px] text-ink-950">Formats</h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FORMATS.map((f) => (
            <li key={f.t} className="border border-line-200 bg-paper-0 p-6">
              <div className="font-serif text-[22px] text-ink-950">{f.t}</div>
              <p className="mt-2.5 text-[14px] leading-relaxed text-ink-700">{f.b}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-[900px] px-5 pb-24 md:px-8">
        {mut.isSuccess ? (
          <div role="status" className="border border-gold-500 bg-paper-0 p-8">
            <h2 className="font-serif text-[32px] text-ink-950">Thank you.</h2>
            <p className="mt-2 text-[15px] text-ink-700">We've received your enquiry and will reply within a few working days.</p>
          </div>
        ) : (
          <form
            className="public-card border border-line-200 bg-surface p-8"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              mut.mutate(Object.fromEntries(Array.from(fd.entries()).map(([k, v]) => [k, String(v)])));
            }}
          >
            <h2 className="font-serif text-[28px] text-ink-950">Tell us about your event</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Input name="name" label="Full name" required />
              <Input name="email" label="Email" type="email" required />
              <Input name="organisation" label="Organisation" />
              <Input name="country" label="Country" />
            </div>
            <label className="mt-4 grid gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-600">
              What would you like to host?
              <textarea name="message" required minLength={10} maxLength={3000} rows={5} className="border border-line-200 bg-paper-50 px-3 py-2 font-sans text-[14px] normal-case tracking-normal text-ink-950 focus:border-ink-950 focus:outline-hidden" />
            </label>
            {mut.error && <p role="alert" className="mt-4 text-[13px] font-medium text-signal-negative">{(mut.error as Error).message}</p>}
            <button type="submit" disabled={mut.isPending} className="btn-primary mt-6">
              {mut.isPending ? "Sending…" : "Send enquiry"}
            </button>
          </form>
        )}
      </section>
    </>
  );
}

function Input({ label, ...p }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="grid gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-600">
      {label}
      <input {...p} maxLength={p.type === "email" ? 320 : 200} className="border border-line-200 bg-paper-50 px-3 py-2 font-sans text-[14px] normal-case tracking-normal text-ink-950 focus:border-ink-950 focus:outline-hidden" />
    </label>
  );
}
