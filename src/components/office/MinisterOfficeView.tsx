import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUpRight,
  FileText,
  Landmark,
  MessageCircle,
  Radio,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

import { Explain } from "@/components/explain/Explain";
import { MinisterWorkbench, type WorkbenchTab } from "@/components/office/MinisterWorkbench";
import "@/lib/explain/office-entries";
import type { MinisterOfficePayload } from "@/lib/office/office.functions";

function Sparkline({ points }: { points: Array<{ period: string; value: number }> }) {
  if (points.length < 2) return null;
  const vals = points.map((p) => p.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const coords = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * 80;
      const y = 20 - ((p.value - min) / span) * 16;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 80 22" className="h-5 w-20 shrink-0" aria-hidden="true">
      <polyline fill="none" stroke="currentColor" strokeWidth="1.5" points={coords} className="text-ink-500" />
    </svg>
  );
}

const RAG_DOT: Record<string, string> = {
  green: "bg-[var(--signal-positive)]",
  amber: "bg-[var(--gold-500)]",
  red: "bg-[var(--signal-negative)]",
  neutral: "bg-ink-300",
};

export function MinisterOfficeView({ office }: { office: MinisterOfficePayload }) {
  const [wbOpen, setWbOpen] = useState(true);
  const [wbTab, setWbTab] = useState<WorkbenchTab>("ask");
  const [shockPct, setShockPct] = useState(5);

  const openWorkbench = (tab: WorkbenchTab) => {
    setWbTab(tab);
    setWbOpen(true);
  };

  const onTrack = office.deliverables.filter((d) => d.status === "on_track").length;
  const atRisk = office.deliverables.filter((d) => d.status === "at_risk").length;
  const offTrack = office.deliverables.filter((d) => d.status === "off_track").length;
  const onTrackPct = office.deliverables.length
    ? Math.round((onTrack / office.deliverables.length) * 100)
    : 0;

  const pipelineUsd = office.investments.reduce((sum, i) => sum + (i.capexUsd ?? 0), 0);
  const lenderReadyCount = office.investments.filter((i) => i.lenderReady).length;
  const gdpDelta = ((office.ministry.sectorSharePct / 100) * shockPct * 1.15).toFixed(2);
  const initials = (office.ministry.ministerName ?? office.ministry.name)
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/console/$code/office"
          params={{ code: office.countryCode }}
          className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500 hover:text-ink-950"
        >
          <ArrowLeft size={13} /> All Ministers · {office.countryCode}
        </Link>
        <div className="flex items-center gap-2">
          {!wbOpen && (
            <button type="button" onClick={() => openWorkbench("ask")} className="btn-secondary gap-1.5 text-xs">
              <Sparkles size={13} /> Open Workbench
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 space-y-6">
          {/* PROFILE BAND */}
          <section className="border border-line-200 bg-paper-0 p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                {office.ministry.profile.portrait_url ? (
                  <img
                    src={office.ministry.profile.portrait_url}
                    alt={office.ministry.ministerName ?? office.ministry.name}
                    className="h-16 w-16 shrink-0 border border-line-200 object-cover"
                  />
                ) : (
                  <div className="grid h-16 w-16 shrink-0 place-items-center border border-line-200 bg-paper-100 font-serif text-xl text-ink-800">
                    {initials}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
                    Minister&apos;s Office · {office.countryCode}
                  </p>
                  <h1 className="mt-1 font-serif text-2xl leading-tight text-ink-950 sm:text-3xl">
                    {office.ministry.ministerName ?? "Minister on file"}
                  </h1>
                  <p className="mt-0.5 text-sm font-medium text-ink-800">
                    {office.ministry.name}
                    {office.ministry.profile.party ? ` · ${office.ministry.profile.party}` : ""}
                  </p>
                  {office.ministry.mandate && (
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-600">
                      {office.ministry.mandate}
                    </p>
                  )}
                </div>
              </div>
              <div className="shrink-0 text-left sm:text-right">
                <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
                  GDP Share
                </span>
                <Explain id="office.sector_share">
                  <span className="mt-1 inline-block font-serif text-2xl tabular-nums text-ink-950">
                    {office.ministry.sectorSharePct.toFixed(2)}%
                  </span>
                </Explain>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2 border-t border-line-100 pt-4">
              <button type="button" onClick={() => openWorkbench("ask")} className="btn-primary gap-1.5 text-xs">
                <MessageCircle size={14} /> Ask my Second Brain
              </button>
              <button type="button" onClick={() => openWorkbench("generate")} className="btn-secondary gap-1.5 text-xs">
                <FileText size={14} /> New report
              </button>
              <button
                type="button"
                onClick={() => openWorkbench("generate")}
                className="btn-secondary gap-1.5 text-xs"
              >
                <Radio size={14} /> Draft a message
              </button>
              <button type="button" onClick={() => openWorkbench("analyse")} className="btn-ghost gap-1.5 text-xs">
                <SlidersHorizontal size={14} /> Compare &amp; stress-test
              </button>
            </div>
          </section>

          {/* TODAY'S BRIEF */}
          <section className="border border-line-200 bg-paper-0 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
                Today&apos;s Brief
              </h2>
              <div className="flex flex-wrap gap-4 font-mono text-xs tabular-nums text-ink-700">
                <span>{office.brief.urgentCount} need attention</span>
                <span>{office.brief.signalCount} signals (30d)</span>
                <span>{office.brief.cabinetCount} Cabinet items</span>
              </div>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm text-ink-800">
              {office.brief.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* MY NUMBERS + PROBLEMS I'M SOLVING */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section className="border border-line-200 bg-paper-0 p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
                  My Numbers (Ch01 Ledger)
                </h2>
                <Link
                  to="/admin/countries/$code/ledger"
                  params={{ code: office.countryCode }}
                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500 hover:text-ink-950"
                >
                  Ledger <ArrowUpRight size={12} />
                </Link>
              </div>
              {office.kpis.length === 0 ? (
                <p className="mt-3 text-sm text-ink-500">No KPIs recorded for this ministry yet.</p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {office.kpis.map((k) => (
                    <div key={k.id} className="border border-line-200 bg-paper-50 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium leading-snug text-ink-950">{k.label}</p>
                        <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${RAG_DOT[k.rag]}`} />
                      </div>
                      <div className="mt-2 flex items-end justify-between gap-2">
                        <p className="font-serif text-xl tabular-nums text-ink-950">
                          {k.latestValue !== null ? k.latestValue.toFixed(2) : "—"}
                          {k.unit ? <span className="ml-1 font-sans text-xs text-ink-500">{k.unit}</span> : null}
                        </p>
                        <Sparkline points={k.sparkline} />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] tabular-nums text-ink-500">
                        <span>{k.latestPeriod ?? "Latest"}</span>
                        {k.target !== null && <span>Target: {k.target.toFixed(2)}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="border border-line-200 bg-paper-0 p-5">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
                Problems I&apos;m Solving (Ch02 Sector Dossiers)
              </h2>
              {office.problems.length === 0 ? (
                <p className="mt-3 text-sm text-ink-500">
                  No sector bottlenecks recorded yet. Use the Workbench to generate a sector briefing.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-line-100">
                  {office.problems.map((p) => (
                    <li key={p.id} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-ink-950">{p.title}</p>
                        <span className="shrink-0 font-mono text-[10px] uppercase text-ink-500">
                          {p.evidenceCount} cites
                        </span>
                      </div>
                      {p.summary !== p.title && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-ink-600">{p.summary}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* MY PROMISES (Ch08) */}
          <section className="border border-line-200 bg-paper-0 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
                My Promises (Ch08 Mandate Delivery)
              </h2>
              <Explain id="office.pledge_ontrack">
                <span className="font-mono text-xs tabular-nums text-ink-800">
                  {onTrackPct}% on track ({onTrack} on track · {atRisk} at risk · {offTrack} off track)
                </span>
              </Explain>
            </div>
            {office.deliverables.length === 0 ? (
              <p className="mt-3 text-sm text-ink-500">No mandate deliverables assigned to this ministry yet.</p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {office.deliverables.slice(0, 6).map((d) => (
                  <div key={d.id} className="border border-line-200 bg-paper-50 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-ink-950">{d.title}</p>
                      <span
                        className={`shrink-0 font-mono text-[10px] uppercase ${
                          d.status === "on_track"
                            ? "text-[var(--signal-positive)]"
                            : d.status === "at_risk"
                              ? "text-gold-500"
                              : "text-[var(--signal-negative)]"
                        }`}
                      >
                        {d.status.replace("_", " ")}
                      </span>
                    </div>
                    {d.pledgeTitle && <p className="mt-1 text-xs text-ink-500">Pledge: {d.pledgeTitle}</p>}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* MONEY & INVESTMENT (Ch04) + SIGNALS & REPUTATION (Ch05) */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section className="border border-line-200 bg-paper-0 p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
                  Money &amp; Investment (Ch04)
                </h2>
                <Explain id="office.lender_ready">
                  <span className="font-mono text-xs tabular-nums text-ink-800">
                    {lenderReadyCount}/{office.investments.length} lender-ready
                  </span>
                </Explain>
              </div>
              <p className="mt-1 font-serif text-xl tabular-nums text-ink-950">
                US${(pipelineUsd / 1_000_000).toFixed(2)}m pipeline
              </p>
              <ul className="mt-3 divide-y divide-line-100">
                {office.investments.slice(0, 4).map((inv) => (
                  <li key={inv.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink-950">
                        {inv.title} {inv.isSample ? <span className="text-ink-400">(illustrative)</span> : null}
                      </p>
                      <p className="text-ink-500">{inv.stage ?? "Pipeline"}</p>
                    </div>
                    <span className="shrink-0 font-mono tabular-nums text-ink-800">
                      {inv.capexUsd !== null ? `$${(inv.capexUsd / 1_000_000).toFixed(2)}m` : "—"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="border border-line-200 bg-paper-0 p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
                  Signals &amp; Reputation (Ch05)
                </h2>
                <Explain id="office.signal_pulse">
                  <span className="font-mono text-xs tabular-nums text-ink-800">
                    {office.signals.length} signals · {office.commsDrafts.length} drafts
                  </span>
                </Explain>
              </div>
              {office.signals.length === 0 ? (
                <p className="mt-3 text-sm text-ink-500">No recent press signals in the last 30 days.</p>
              ) : (
                <ul className="mt-3 divide-y divide-line-100">
                  {office.signals.slice(0, 4).map((s) => (
                    <li key={s.id} className="py-2 text-xs">
                      {s.url ? (
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-ink-950 hover:underline"
                        >
                          {s.title}
                        </a>
                      ) : (
                        <p className="font-medium text-ink-950">{s.title}</p>
                      )}
                      {s.excerpt && <p className="mt-0.5 line-clamp-1 text-ink-500">{s.excerpt}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* WHAT-IF (Ch03) */}
          <section className="border border-line-200 bg-paper-0 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
                What-If Sector Sensitivity (Ch03 · Illustrative)
              </h2>
              <Explain id="office.whatif_gdp">
                <span className="font-serif text-lg tabular-nums text-ink-950">
                  {Number(gdpDelta) >= 0 ? `+${gdpDelta}` : gdpDelta} pp GDP
                </span>
              </Explain>
            </div>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
              <input
                type="range"
                min={-25}
                max={25}
                step={1}
                value={shockPct}
                onChange={(e) => setShockPct(Number(e.target.value))}
                aria-label="Sector output shift percentage"
                className="flex-1 accent-[var(--gold-500)]"
              />
              <span className="font-mono text-xs tabular-nums text-ink-700">
                Sector output shift: {shockPct > 0 ? `+${shockPct}%` : `${shockPct}%`}
              </span>
            </div>
          </section>

          {/* CABINET & DELIVERY (Ch06) */}
          <section className="border border-line-200 bg-paper-0 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
                Cabinet &amp; Delivery (Ch06)
              </h2>
              <Landmark size={14} className="text-ink-400" />
            </div>
            {office.cabinetItems.length === 0 ? (
              <p className="mt-3 text-sm text-ink-500">No Cabinet agenda items sponsored by this ministry yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line-100">
                {office.cabinetItems.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <div className="min-w-0">
                      <p className="font-medium text-ink-950">{c.title}</p>
                      <p className="text-ink-500">
                        {c.sessionTitle ?? "Upcoming session"} · {c.status ?? "draft"}
                      </p>
                    </div>
                    {c.readinessScore !== null && (
                      <span className="shrink-0 font-mono tabular-nums text-ink-800">
                        Readiness {c.readinessScore}%
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <MinisterWorkbench
          office={office}
          open={wbOpen}
          activeTab={wbTab}
          onTabChange={setWbTab}
          onClose={() => setWbOpen(false)}
          shockPct={shockPct}
          onShockChange={setShockPct}
        />
      </div>
    </div>
  );
}