import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { adminListSeries, adminSaveSeries } from "@/lib/events/admin-toolkit.functions";
import { EVENT_COLOURS } from "@/lib/events/rules";
import { formatEventDate } from "@/components/events/EventParts";

export const Route = createFileRoute("/_authenticated/events-admin/series")({
  head: () => ({ meta: [{ title: "Series — Events Admin" }, { name: "description", content: "The summit series and their editions." }, { property: "og:title", content: "Series — Events Admin" }, { property: "og:description", content: "Summit series." }] }),
  component: SeriesPage,
});

type S = Awaited<ReturnType<typeof adminListSeries>>[number];

function SeriesPage() {
  const fn = useServerFn(adminListSeries);
  const q = useQuery({ queryKey: ["admin", "event-series"], queryFn: () => fn() });
  const [editing, setEditing] = useState<S | null>(null);
  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">Catalogue</div>
        <h1 className="mt-1 font-serif text-[32px] leading-tight text-ink-950">Summit series</h1>
      </div>
      {q.isLoading && <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-ink-500">Loading…</p>}
      <div className="grid gap-6 md:grid-cols-2">
        {(q.data ?? []).map((s) => {
          const eds = ((s.events ?? []) as { id: string; slug: string; title: string; edition_label: string | null; status: string; starts_at: string | null; archived: boolean }[]).filter((e) => !e.archived);
          return (
            <article key={s.id} className="border border-line-200 bg-paper-0 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-500">{s.short_name} · {s.sector}</div>
                  <h2 className="mt-1 font-serif text-[22px] text-ink-950">{s.name}</h2>
                  <a href={s.site_url} target="_blank" rel="noreferrer" className="text-[13px] text-ink-600 underline decoration-line-200 underline-offset-4 hover:text-ink-950">{s.site_url.replace("https://", "")}</a>
                </div>
                <button type="button" className="btn-secondary" onClick={() => setEditing(s)}>Edit</button>
              </div>
              <ul className="mt-4 divide-y divide-line-100 border-t border-line-100 text-[13px]">
                {eds.length === 0 && <li className="py-2 text-ink-500">No editions yet.</li>}
                {eds.map((e) => (
                  <li key={e.id} className="flex justify-between gap-3 py-2 text-ink-800">
                    <span className="font-medium text-ink-950">{e.edition_label ?? e.slug}</span>
                    <span className="text-ink-600">{formatEventDate(e.starts_at)} · {e.status === "published" ? "Published" : "Draft"}</span>
                  </li>
                ))}
              </ul>
              <Link to="/events/series/$slug" params={{ slug: s.slug }} className="mt-3 inline-block font-mono text-[11px] uppercase tracking-[0.14em] text-gold-500 underline decoration-gold-300 underline-offset-4 hover:text-ink-950">Public series page</Link>
            </article>
          );
        })}
      </div>
      {editing && <SeriesEditor s={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function SeriesEditor({ s, onClose }: { s: S; onClose: () => void }) {
  const save = useServerFn(adminSaveSeries);
  const qc = useQueryClient();
  const mut = useMutation({
    mutationFn: (fd: FormData) => {
      const v = (k: string) => String(fd.get(k) ?? "").trim() || null;
      return save({ data: { id: s.id, slug: s.slug, name: v("name")!, short_name: v("short_name"), site_url: v("site_url")!, sector: v("sector"), colour: String(fd.get("colour")) as "sea", logo_url: v("logo_url"), summary: v("summary"), position: s.position } });
    },
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ["admin", "event-series"] }); onClose(); },
  });
  const field = "border border-line-200 bg-paper-50 px-3 py-2 text-[14px] text-ink-950 focus:border-ink-950 focus:outline-hidden";
  return (
    <form className="grid gap-4 border border-line-200 bg-paper-0 p-6 md:grid-cols-2" onSubmit={(e) => { e.preventDefault(); mut.mutate(new FormData(e.currentTarget)); }}>
      <h2 className="font-serif text-[24px] text-ink-950 md:col-span-2">Edit {s.short_name ?? s.name}</h2>
      <label className="grid gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-600">Name<input name="name" defaultValue={s.name} required className={field} /></label>
      <label className="grid gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-600">Short name<input name="short_name" defaultValue={s.short_name ?? ""} className={field} /></label>
      <label className="grid gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-600">Website<input name="site_url" type="url" defaultValue={s.site_url} required className={field} /></label>
      <label className="grid gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-600">Sector<input name="sector" defaultValue={s.sector ?? ""} className={field} /></label>
      <label className="grid gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-600">Logo address<input name="logo_url" defaultValue={s.logo_url ?? ""} className={field} /></label>
      <label className="grid gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-600">Colour
        <select name="colour" defaultValue={s.colour} className={field}>{EVENT_COLOURS.map((c) => <option key={c}>{c}</option>)}</select>
      </label>
      <label className="grid gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-600 md:col-span-2">Series story<textarea name="summary" rows={3} defaultValue={s.summary ?? ""} className={field} /></label>
      {mut.error && <p className="text-signal-red md:col-span-2">{(mut.error as Error).message}</p>}
      <div className="flex gap-3 md:col-span-2">
        <button type="submit" className="btn-primary" disabled={mut.isPending}>Save series</button>
        <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
