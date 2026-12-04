import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { adminBrainStatus, adminDeepScrape, adminListSeries, adminSyncApply, adminSyncBrain, adminSyncPreview } from "@/lib/events/admin-toolkit.functions";

export const Route = createFileRoute("/_authenticated/events-admin/sync")({
  head: () => ({ meta: [{ title: "Site sync — Events Admin" }, { name: "description", content: "Refresh editions from each summit website and sync GDP Events to the Second Brain." }, { property: "og:title", content: "Site sync — Events Admin" }, { property: "og:description", content: "Refresh from summit websites and sync the Second Brain." }] }),
  component: SyncPage,
});

function SyncPage() {
  const fn = useServerFn(adminListSeries);
  const q = useQuery({ queryKey: ["admin", "event-series"], queryFn: () => fn() });
  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Synchronisation</div>
        <h1 className="mt-1 font-serif text-[32px] leading-tight text-ink-950">Site sync</h1>
      </div>
      <BrainSyncPanel />
      <p className="max-w-2xl text-[14px] text-ink-600">Re-read a summit website and compare it with its latest edition here. Nothing is saved until you choose which changes to apply.</p>
      <div className="space-y-4">
        {(q.data ?? []).map((s) => <SyncRow key={s.id} id={s.id} name={s.name} site={s.site_url} last={s.last_synced_at} />)}
      </div>
    </div>
  );
}

function BrainSyncPanel() {
  const statusFn = useServerFn(adminBrainStatus);
  const syncFn = useServerFn(adminSyncBrain);
  const qc = useQueryClient();
  const status = useQuery({ queryKey: ["admin", "events-brain"], queryFn: () => statusFn() });
  const m = useMutation({ mutationFn: () => syncFn(), onSuccess: () => void qc.invalidateQueries({ queryKey: ["admin", "events-brain"] }) });
  const s = status.data;
  const r = m.data;
  return (
    <section aria-labelledby="brain-sync-title" className="border border-gold-500/40 bg-paper-0 p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-gold-500">Second Brain</div>
          <h2 id="brain-sync-title" className="mt-1 font-serif text-[24px] text-ink-950">Publish to Second Brain</h2>
          <p className="mt-1.5 text-[14px] text-ink-700">
            Send everything in GDP Events to the Second Brain in one click: every published edition with its dates, venue, agenda, speakers and partners, including changes made by hand here. Drafts and archived editions are hidden from it. Registrations are never sent.
          </p>
          {s && (
            <p className="mt-2 text-[13px] text-ink-600">
              Now holds <span className="font-sans font-bold tabular-nums text-ink-950">{s.summits}</span> summits · <span className="font-sans font-bold tabular-nums text-ink-950">{s.topics}</span> topics · <span className="font-sans font-bold tabular-nums text-ink-950">{s.speakers}</span> speakers · <span className="font-sans font-bold tabular-nums text-ink-950">{s.partners}</span> partners
              {s.last_updated ? ` · last updated ${new Date(s.last_updated).toUTCString().slice(5, 22)} UTC` : ""}
            </p>
          )}
        </div>
        <button type="button" className="btn-primary" disabled={m.isPending} onClick={() => m.mutate()}>
          {m.isPending ? "Syncing…" : "Sync to Second Brain"}
        </button>
      </div>
      {m.error && <p role="alert" className="mt-3 font-semibold text-signal-red">{(m.error as Error).message}</p>}
      {r && !r.ok && <p role="alert" className="mt-3 font-semibold text-signal-red">{r.error}</p>}
      {r && r.ok && (
        <p role="status" className="mt-3 border border-signal-green bg-paper-50 p-3 text-[13px] font-medium text-signal-green">
          Synced {r.editions} published editions · {r.added} added · {r.updated} updated · {r.hidden} hidden{r.updated === 0 && r.added === 0 && r.hidden === 0 ? " — already up to date" : ""}. Re-running never creates duplicates.
        </p>
      )}
    </section>
  );
}

function SyncRow({ id, name, site, last }: { id: string; name: string; site: string; last: string | null }) {
  const preview = useServerFn(adminSyncPreview);
  const apply = useServerFn(adminSyncApply);
  const qc = useQueryClient();
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const pm = useMutation({ mutationFn: () => preview({ data: { series_id: id } }), onSuccess: () => { setPicked({}); void qc.invalidateQueries({ queryKey: ["admin", "event-series"] }); } });
  const am = useMutation({
    mutationFn: () => {
      const r = pm.data!;
      if (!r.ok || !r.event) throw new Error("No edition to update.");
      return apply({ data: { event_id: r.event.id, snapshot_id: r.snapshot_id, summary: picked.summary ? r.found.description ?? undefined : undefined, hero_url: picked.hero_url ? r.found.image ?? undefined : undefined } });
    },
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ["admin", "events"] }); pm.reset(); },
  });
  const deep = useServerFn(adminDeepScrape);
  const dm = useMutation({ mutationFn: () => deep({ data: { series_id: id } }), onSuccess: () => { void qc.invalidateQueries({ queryKey: ["admin", "event-series"] }); } });
  const d = dm.data;
  const r = pm.data;
  return (
    <section className="border border-line-200 bg-paper-0 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-[20px] text-ink-950">{name}</h2>
          <a href={site} target="_blank" rel="noreferrer" className="text-[13px] text-ink-600 underline decoration-line-200 underline-offset-4 hover:text-ink-950">{site.replace("https://", "")}</a>
          <span className="ml-3 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-500">{last ? `Last read ${new Date(last).toUTCString().slice(5, 22)}` : "Not read yet"}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" disabled={pm.isPending} onClick={() => pm.mutate()}>
            {pm.isPending ? "Reading…" : "Refresh from site"}
          </button>
          <button type="button" className="btn-primary" disabled={dm.isPending} onClick={() => dm.mutate()}>
            {dm.isPending ? "Reading every page…" : "Deep scrape"}
          </button>
        </div>
      </div>
      {d && !d.ok && <p className="mt-3 text-signal-red">{d.error}</p>}
      {d && d.ok && (
        <div className="mt-4 border border-line-200 bg-paper-50 p-3 text-[13px] text-ink-800">
          <p className="font-semibold text-ink-950">
            Read {d.found.pages} pages · {d.found.sessions} sessions · {d.found.speakers} speakers · {d.found.partners} partners · {d.found.photos} photos · {d.brain_records} Second Brain records updated
          </p>
          {d.found.conflicts.length > 0 && (
            <ul className="mt-2 list-disc pl-5">{d.found.conflicts.map((c) => <li key={c}>{c}</li>)}</ul>
          )}
          <p className="mt-2 text-[12px] text-ink-500">Only empty fields are filled; nothing already set is overwritten. Re-runs update, never duplicate.</p>
        </div>
      )}
      {pm.error && <p className="mt-3 text-signal-red">{(pm.error as Error).message}</p>}
      {r && !r.ok && <p className="mt-3 text-signal-red">{r.error}</p>}
      {r && r.ok && (
        <div className="mt-4 space-y-3">
          {r.changes.length === 0 ? (
            <p className="text-[14px] text-ink-600">No differences found against {r.event?.title ?? "this series"}.</p>
          ) : (
            r.changes.map((c) => (
              <div key={c.field} className="border border-line-200 bg-paper-50 p-3 text-[14px]">
                <div className="flex items-center gap-2 font-medium text-ink-950">
                  {c.field !== "date_text" && (
                    <input type="checkbox" aria-label={`Apply ${c.label}`} checked={!!picked[c.field]} onChange={(e) => setPicked((p) => ({ ...p, [c.field]: e.target.checked }))} />
                  )}
                  {c.label}
                  {c.field === "date_text" && <span className="text-[12px] font-normal text-ink-500">(update dates by hand in Events)</span>}
                </div>
                <div className="mt-1 grid gap-2 md:grid-cols-2">
                  <div><span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500">Here now</span><p className="break-words text-ink-700">{c.current ?? "—"}</p></div>
                  <div><span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500">On the website</span><p className="break-words text-ink-950">{c.found}</p></div>
                </div>
              </div>
            ))
          )}
          {r.changes.some((c) => c.field !== "date_text") && (
            <button type="button" className="btn-accent" disabled={am.isPending || !Object.values(picked).some(Boolean)} onClick={() => am.mutate()}>
              Apply selected changes
            </button>
          )}
          {am.error && <p className="text-signal-red">{(am.error as Error).message}</p>}
        </div>
      )}
    </section>
  );
}
