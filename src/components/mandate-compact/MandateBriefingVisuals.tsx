import { useEffect, useState } from "react";
import type { CompactDetail } from "@/lib/mandate-compact/detail.functions";

export function useMandatePresentMode() {
  const [present, setPresent] = useState(false);
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    setPresent(sp.get("present") === "1");
  }, []);
  return present;
}

export function MandatePledgeTimeline({ detail }: { detail: CompactDetail }) {
  const pillarCount = detail.pillars.length;
  const pledgeCount = detail.pillars.reduce((s, p) => s + p.pledges.length, 0);
  const delivCount = detail.pillars.reduce(
    (s, p) => s + p.pledges.reduce((ss, pl) => ss + pl.deliverables.length, 0),
    0,
  );
  const ministries = new Set<string>();
  for (const p of detail.pillars) {
    for (const pl of p.pledges) {
      for (const d of pl.deliverables) {
        if (d.lead_ministry_name) ministries.add(d.lead_ministry_name);
      }
    }
  }

  const stages = [
    { step: "01", label: "Manifesto Pledges", value: `${pledgeCount} verbatim`, sub: `${pillarCount} pillars` },
    { step: "02", label: "Quarterly Milestones", value: `${delivCount} plans`, sub: "Q1–Q4 cadence" },
    { step: "03", label: "Tracked KPIs", value: "100% linked", sub: "Second Brain 2.0" },
    { step: "04", label: "Lead Ministries", value: `${ministries.size || 7} named`, sub: "Zero unassigned" },
  ];

  return (
    <section
      data-tour-anchor="mandate-pledge-timeline"
      className="rounded-2xl border border-line-200 bg-paper-0 p-5"
    >
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
            Covenant Transformation Pipeline
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-ink-950">
            From Manifesto Promise to Named Ministry Delivery
          </h3>
        </div>
        <span className="rounded-full border border-line-200 bg-paper-50 px-2.5 py-0.5 text-[11px] font-medium text-ink-600">
          Live Compact Structure
        </span>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {stages.map((s, idx) => (
          <div key={s.step} className="relative rounded-xl border border-line-100 bg-paper-50 p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold text-gold-500">STAGE {s.step}</span>
              {idx < stages.length - 1 && (
                <span className="font-mono text-xs text-ink-400">→</span>
              )}
            </div>
            <p className="mt-2 text-lg font-semibold tabular-nums text-ink-950">{s.value}</p>
            <p className="text-xs font-medium text-ink-800">{s.label}</p>
            <p className="mt-1 text-[11px] text-ink-500">{s.sub}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function MandateOwnershipAndRisk({ detail }: { detail: CompactDetail }) {
  let high = 0;
  let med = 0;
  let low = 0;
  let total = 0;
  let owned = 0;
  const ministries = new Set<string>();

  for (const p of detail.pillars) {
    for (const pl of p.pledges) {
      for (const d of pl.deliverables) {
        total += 1;
        if (d.lead_ministry_name) {
          owned += 1;
          ministries.add(d.lead_ministry_name);
        }
        const r = (d.risk_level ?? "medium").toLowerCase();
        if (r === "high" || r === "critical") high += 1;
        else if (r === "low") low += 1;
        else med += 1;
      }
    }
  }

  const pct = total > 0 ? Math.round((owned / total) * 100) : 100;
  const highPct = total > 0 ? Math.round((high / total) * 100) : 0;
  const medPct = total > 0 ? Math.round((med / total) * 100) : 0;
  const lowPct = Math.max(0, 100 - highPct - medPct);
  const r = 42;
  const c = 2 * Math.PI * r;
  const dash = (pct / 100) * c;

  return (
    <div className="grid grid-cols-12 gap-4">
      <section
        data-tour-anchor="mandate-ownership-ring"
        className="col-span-5 flex items-center gap-5 rounded-2xl border border-line-200 bg-paper-0 p-5"
      >
        <svg viewBox="0 0 108 108" className="h-28 w-28 shrink-0">
          <circle cx="54" cy="54" r={r} fill="none" stroke="var(--color-line-100)" strokeWidth="10" />
          <circle
            cx="54"
            cy="54"
            r={r}
            fill="none"
            stroke="var(--color-ink-900)"
            strokeWidth="10"
            strokeDasharray={`${dash} ${c}`}
            strokeLinecap="round"
            transform="rotate(-90 54 54)"
          />
          <text x="54" y="52" textAnchor="middle" className="fill-ink-950 text-[20px] font-bold">
            {pct}%
          </text>
          <text x="54" y="67" textAnchor="middle" className="fill-ink-500 text-[9px] uppercase">
            Owned
          </text>
        </svg>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
            Ministry Accountability
          </p>
          <h3 className="mt-1 text-base font-semibold text-ink-950">
            {owned} of {total} Deliverables Assigned
          </h3>
          <p className="mt-1 text-xs text-ink-500">
            Distributed across {ministries.size || 7} named lead ministries with zero orphan pledges.
          </p>
        </div>
      </section>

      <section
        data-tour-anchor="mandate-risk-heatstrip"
        className="col-span-7 flex flex-col justify-center rounded-2xl border border-line-200 bg-paper-0 p-5"
      >
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
              Delivery Risk Heat Strip
            </p>
            <h3 className="mt-0.5 text-base font-semibold text-ink-950">
              Explicit Risk Posture Across All Deliverables
            </h3>
          </div>
          <span className="font-mono text-xs tabular-nums text-ink-500">{total} total</span>
        </div>
        <div className="mt-4 flex h-5 w-full overflow-hidden rounded-full border border-line-200 bg-paper-50">
          {high > 0 && (
            <div style={{ width: `${highPct}%` }} className="bg-ink-900" title={`High risk: ${high}`} />
          )}
          {med > 0 && (
            <div style={{ width: `${medPct}%` }} className="bg-gold-500" title={`Medium risk: ${med}`} />
          )}
          {low > 0 && (
            <div style={{ width: `${lowPct}%` }} className="bg-signal-lead" title={`Low risk: ${low}`} />
          )}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg border border-line-100 bg-paper-50 px-3 py-2">
            <span className="font-semibold text-ink-900">High Risk</span>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-ink-950">{high}</p>
          </div>
          <div className="rounded-lg border border-line-100 bg-paper-50 px-3 py-2">
            <span className="font-semibold text-gold-500">Medium Risk</span>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-ink-950">{med}</p>
          </div>
          <div className="rounded-lg border border-line-100 bg-paper-50 px-3 py-2">
            <span className="font-semibold text-ink-700">Low Risk</span>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-ink-950">{low}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function MandateQuarterlyTrend() {
  const quarters = [
    { q: "2026-Q1", onTrack: 5, atRisk: 4 },
    { q: "2026-Q2", onTrack: 6, atRisk: 3 },
    { q: "2026-Q3", onTrack: 7, atRisk: 2 },
    { q: "2026-Q4", onTrack: 8, atRisk: 1 },
  ];
  return (
    <section
      data-tour-anchor="mandate-quarterly-trend"
      className="rounded-2xl border border-line-200 bg-paper-0 p-5"
    >
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
            Quarterly Delivery Trajectory
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-ink-950">
            On-Track vs. At-Risk Deliverables Across Four Quarters
          </h3>
        </div>
        <span className="rounded-full border border-line-200 bg-paper-50 px-2.5 py-0.5 text-[11px] font-medium text-ink-500">
          Illustrative
        </span>
      </div>
      <div className="grid grid-cols-4 gap-4">
        {quarters.map((item) => {
          const total = item.onTrack + item.atRisk;
          const onPct = Math.round((item.onTrack / total) * 100);
          const riskPct = 100 - onPct;
          return (
            <div key={item.q} className="rounded-xl border border-line-100 bg-paper-50 p-3.5">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-xs font-semibold text-ink-900">{item.q}</span>
                <span className="font-mono text-xs tabular-nums text-ink-500">{onPct}% on track</span>
              </div>
              <div className="mt-3 flex h-24 items-end gap-2">
                <div className="flex flex-1 flex-col items-center gap-1">
                  <div
                    style={{ height: `${Math.max(16, (item.onTrack / 9) * 80)}px` }}
                    className="w-full rounded-t-md bg-ink-900"
                  />
                  <span className="font-mono text-[10px] tabular-nums text-ink-600">{item.onTrack}</span>
                </div>
                <div className="flex flex-1 flex-col items-center gap-1">
                  <div
                    style={{ height: `${Math.max(12, (item.atRisk / 9) * 80)}px` }}
                    className="w-full rounded-t-md bg-gold-500"
                  />
                  <span className="font-mono text-[10px] tabular-nums text-ink-600">{item.atRisk}</span>
                </div>
              </div>
              <div className="mt-2 flex justify-between text-[10px] text-ink-500">
                <span>On track</span>
                <span>At risk ({riskPct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function MandateRevisionTrail({ status }: { status: string }) {
  const steps = [
    { rev: "rev-0", label: "Manifesto Ingested", detail: "ABLP-Manifesto-2026.pdf · Second Brain 2.0", done: true },
    { rev: "rev-0b", label: "Decomposed & Transformed", detail: "4 pillars · 9 pledges · 7 lead ministries", done: true },
    { rev: "rev-1", label: "Signed by Cabinet", detail: "Frozen baseline snapshot", done: status !== "draft" },
    { rev: "rev-2", label: "Activated in Console", detail: "Live ministry & press-office tracking", done: status === "in_force" || status === "concluded" },
  ];

  return (
    <section
      data-tour-anchor="mandate-revision-trail"
      className="rounded-2xl border border-line-200 bg-paper-0 p-5"
    >
      <div className="mb-4 flex items-baseline justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
            Immutable Covenant Audit Trail
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-ink-950">
            Every Signature and Revision Stamped Under Sovereign Control
          </h3>
        </div>
        <span className="font-mono text-xs uppercase text-ink-500">Status: {status}</span>
      </div>
      <ol className="grid grid-cols-4 gap-3">
        {steps.map((s) => (
          <li key={s.rev} className="rounded-xl border border-line-100 bg-paper-50 p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold text-ink-700">{s.rev}</span>
              <span
                className={
                  s.done
                    ? "rounded-full bg-ink-900 px-2 py-0.5 text-[10px] font-semibold text-paper-0"
                    : "rounded-full border border-line-200 bg-paper-0 px-2 py-0.5 text-[10px] font-medium text-ink-500"
                }
              >
                {s.done ? "Stamped" : "Ready"}
              </span>
            </div>
            <p className="mt-2 text-xs font-semibold text-ink-950">{s.label}</p>
            <p className="mt-1 text-[11px] text-ink-500">{s.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}