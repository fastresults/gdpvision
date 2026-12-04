import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { adminCheckIn, adminListCheckins } from "@/lib/events/admin-toolkit.functions";
import { EventPicker } from "@/components/events/admin/EventPicker";

export const Route = createFileRoute("/_authenticated/events-admin/registrations")({
  head: () => ({ meta: [{ title: "Registrations & check-in — Events Admin" }, { name: "description", content: "Check delegates in on the day." }, { property: "og:title", content: "Registrations & check-in — Events Admin" }, { property: "og:description", content: "Check-in desk." }] }),
  component: RegistrationsPage,
});

const MSG: Record<string, string> = { ok: "Checked in", already: "Already checked in", cancelled: "Registration was cancelled", not_found: "No registration matches that code" };

function RegistrationsPage() {
  const [eventId, setEventId] = useState("");
  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Check-in desk</div>
        <h1 className="mt-1 font-serif text-[32px] leading-tight text-ink-950">Registrations &amp; check-in</h1>
      </div>
      <p className="max-w-2xl text-[14px] text-ink-600">Attendee lists, waitlist moves and spreadsheet export are in <strong className="font-semibold text-ink-950">Events → Attendees</strong>. Use this desk on the day to check delegates in by name or by scanning their badge code.</p>
      <EventPicker value={eventId} onChange={setEventId} />
      {eventId && <Desk eventId={eventId} />}
    </div>
  );
}

function Desk({ eventId }: { eventId: string }) {
  const listFn = useServerFn(adminListCheckins);
  const checkFn = useServerFn(adminCheckIn);
  const qc = useQueryClient();
  const key = ["events-admin", "checkins", eventId];
  const q = useQuery({ queryKey: key, queryFn: () => listFn({ data: { event_id: eventId } }) });
  const [search, setSearch] = useState("");
  const [code, setCode] = useState("");
  const [badgeFor, setBadgeFor] = useState<string | null>(null);
  const mut = useMutation({ mutationFn: (token: string) => checkFn({ data: { token } }), onSuccess: () => qc.invalidateQueries({ queryKey: key }) });
  const rows = (q.data ?? []).filter((r) => `${r.name} ${r.email} ${r.organisation ?? ""}`.toLowerCase().includes(search.toLowerCase()));
  const done = (q.data ?? []).filter((r) => r.checked_in_at).length;
  const field = "border border-line-200 bg-paper-0 px-3 py-2 text-[14px] text-ink-950 focus:border-ink-950 focus:outline-hidden";
  const badge = (q.data ?? []).find((r) => r.id === badgeFor);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <div className="border border-line-200 bg-paper-0 px-4 py-2.5">
          <span className="font-sans text-[24px] font-bold tabular-nums text-ink-950">{done} / {q.data?.length ?? 0}</span>
          <span className="ml-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-500">checked in</span>
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (/^[0-9a-f-]{36}$/i.test(code.trim())) mut.mutate(code.trim());
            setCode("");
          }}
        >
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Scan or paste badge code" aria-label="Badge code" className={`${field} w-[280px] sm:w-[320px]`} />
          <button type="submit" className="btn-primary">Check in</button>
        </form>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email or organisation" aria-label="Search delegates" className={`${field} w-[280px] sm:w-[300px]`} />
      </div>
      {mut.data && (
        <p className={`border p-3.5 text-[14px] font-semibold ${mut.data.outcome === "ok" ? "border-signal-green bg-paper-0 text-signal-green" : "border-signal-amber bg-paper-0 text-signal-amber"}`}>
          {MSG[mut.data.outcome]}{mut.data.name ? `: ${mut.data.name}` : ""}{mut.data.at ? ` at ${new Date(mut.data.at).toUTCString().slice(17, 22)} UTC` : ""}
        </p>
      )}
      {mut.error && <p className="text-signal-red">{(mut.error as Error).message}</p>}
      {q.isLoading ? <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-ink-500">Loading…</p> : rows.length === 0 ? <p className="text-[14px] text-ink-600">No registrations yet.</p> : (
        <div className="overflow-x-auto border border-line-200 bg-paper-0">
          <table className="w-full text-[14px]">
            <thead className="border-b border-line-200 bg-paper-100 text-left font-mono text-[11px] uppercase tracking-[0.12em] text-ink-600"><tr><th className="px-4 py-3">Delegate</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Checked in</th><th className="px-4 py-3" /></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-line-100 hover:bg-paper-50">
                  <td className="px-4 py-3"><div className="font-medium text-ink-950">{r.name}</div><div className="text-[12px] text-ink-500">{r.email}{r.organisation ? ` · ${r.organisation}` : ""}</div>{r.source?.startsWith("partner:") && <span className="mt-1 inline-block border border-line-200 bg-paper-50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-600">via GDP Events site</span>}</td>
                  <td className="px-4 py-3">
                    <span className={`font-mono text-[11px] uppercase tracking-[0.12em] ${r.status === "waitlist" ? "text-signal-amber" : "text-signal-green"}`}>
                      {r.status === "waitlist" ? "Waitlist" : "Confirmed"}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-sans tabular-nums text-ink-700">{r.checked_in_at ? new Date(r.checked_in_at).toUTCString().slice(5, 22) : "—"}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    <button type="button" className="btn-ghost" onClick={() => setBadgeFor(r.id)}>Badge</button>
                    <button type="button" className="btn-secondary ml-2" disabled={!!r.checked_in_at || mut.isPending} onClick={() => mut.mutate(r.checkin_token)}>Check in</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {badge && (
        <div className="flex flex-wrap items-center gap-6 border border-line-200 bg-paper-0 p-6">
          <QRCodeSVG value={badge.checkin_token} size={160} />
          <div>
            <div className="font-serif text-[26px] text-ink-950">{badge.name}</div>
            <div className="text-[14px] text-ink-600">{badge.organisation}</div>
            <div className="mt-2 font-mono text-[11px] text-ink-500">{badge.checkin_token}</div>
            <div className="mt-3 flex gap-2">
              <button type="button" className="btn-primary" onClick={() => window.print()}>Print badge</button>
              <button type="button" className="btn-ghost" onClick={() => setBadgeFor(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
