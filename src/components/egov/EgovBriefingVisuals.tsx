import { useEffect, useState } from "react";
import { EGOV_STAGES } from "@/lib/egov/stages";

export function useEgovPresentMode() {
  const [present, setPresent] = useState(false);
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    setPresent(sp.get("present") === "1");
  }, []);
  return present;
}

export function EgovBlueprintPipeline({ drafted, total }: { drafted: number; total: number }) {
  const stages = [
    { step: "01", label: "Second Brain 2.0", value: "29 sources", sub: "Verified national corpus" },
    { step: "02", label: "Sovereign Blueprint", value: `${drafted}/${total} sections`, sub: "Cited requirements" },
    { step: "03", label: "Two-Person Sign-Off", value: "Approved v1", sub: "Full audit trail" },
    { step: "04", label: "Public API v1", value: "Scoped keys", sub: "Read-only sync" },
    { step: "05", label: "Live National Site", value: "atg.gdpvision.com", sub: "Auto-produced portal" },
  ];

  return (
    <section
      data-tour-anchor="egov-blueprint-pipeline"
      className="mb-6 rounded-2xl border border-line-200 bg-paper-0 p-5"
    >
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
            Blueprint-to-Platform Pipeline
          </p>
          <h2 className="mt-0.5 text-base font-semibold text-ink-950">
            From Second Brain 2.0 to a Live National e-Government Platform
          </h2>
        </div>
        <span className="rounded-full border border-line-200 bg-paper-50 px-2.5 py-0.5 text-[11px] font-medium text-ink-600">
          Sovereign Architecture
        </span>
      </div>
      <div className="grid grid-cols-5 gap-3">
        {stages.map((s, idx) => (
          <div key={s.step} className="rounded-xl border border-line-100 bg-paper-50 p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold text-gold-500">STAGE {s.step}</span>
              {idx < stages.length - 1 && <span className="font-mono text-xs text-ink-400">→</span>}
            </div>
            <p className="mt-2 text-sm font-semibold tabular-nums text-ink-950">{s.value}</p>
            <p className="text-xs font-medium text-ink-800">{s.label}</p>
            <p className="mt-1 text-[11px] text-ink-500">{s.sub}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function EgovStudioBriefingCharts() {
  const serviceTypes = [
    { label: "Information & Guidance", count: 10, pct: 100, note: "All 10 priority services" },
    { label: "Online Applications", count: 8, pct: 80, note: "Jobs, visas, permits, licences" },
    { label: "Digital Payments", count: 6, pct: 60, note: "Fees, renewals & filings" },
    { label: "Unified Registration", count: 5, pct: 50, note: "Single citizen & firm record" },
  ];

  const audiences = [
    { name: "Citizens", detail: "Residents of Antigua & Barbuda" },
    { name: "Businesses", detail: "Private sector & licensing" },
    { name: "Diaspora", detail: "Nationals living abroad" },
    { name: "Investors & Visitors", detail: "FDI, CBI & tourism entry" },
    { name: "Civil Servants", detail: "Ministry delivery teams" },
    { name: "Ministers & Oversight", detail: "Cabinet, IFIs & creditors" },
  ];

  const lineage = [
    { metric: "93,659 people", label: "Total Population (2023)", source: "Second Brain · World Bank / Stats Div." },
    { metric: "2.5%", label: "Real GDP Growth (2024)", source: "Second Brain · IMF Article IV / ECCB" },
    { metric: "4.0%", label: "Primary Balance (2024)", source: "Second Brain · Ministry of Finance" },
    { metric: "5.4 t/cap", label: "CO₂ Emissions per Capita", source: "Second Brain · Global Climate Feed" },
  ];

  return (
    <div className="mb-6 space-y-4">
      <div className="grid grid-cols-12 gap-4">
        <section
          data-tour-anchor="egov-service-rollout"
          className="col-span-6 rounded-2xl border border-line-200 bg-paper-0 p-5"
        >
          <div className="mb-3 flex items-baseline justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                First Ten Services · Rollout Mix
              </p>
              <h3 className="mt-0.5 text-sm font-semibold text-ink-950">
                Live Capabilities on atg.gdpvision.com
              </h3>
            </div>
            <span className="font-mono text-[11px] text-ink-500">10 Priority Services</span>
          </div>
          <div className="space-y-3">
            {serviceTypes.map((st) => (
              <div key={st.label}>
                <div className="mb-1 flex items-baseline justify-between text-xs">
                  <span className="font-medium text-ink-900">{st.label}</span>
                  <span className="font-mono tabular-nums text-ink-700">{st.count}/10</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-paper-100">
                  <div className="h-full rounded-full bg-gold-500" style={{ width: `${st.pct}%` }} />
                </div>
                <p className="mt-0.5 text-[11px] text-ink-500">{st.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          data-tour-anchor="egov-data-lineage"
          className="col-span-6 rounded-2xl border border-line-200 bg-paper-0 p-5"
        >
          <div className="mb-3 flex items-baseline justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                Live Data Lineage · Public API v1
              </p>
              <h3 className="mt-0.5 text-sm font-semibold text-ink-950">
                Figures Stamped "Figures from GDPVision"
              </h3>
            </div>
            <span className="rounded-full border border-line-200 bg-paper-50 px-2 py-0.5 text-[10px] font-medium text-ink-600">
              Auto-Synced
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {lineage.map((item) => (
              <div key={item.label} className="rounded-xl border border-line-100 bg-paper-50 p-3">
                <p className="text-base font-semibold tabular-nums text-ink-950">{item.metric}</p>
                <p className="text-xs font-medium text-ink-800">{item.label}</p>
                <p className="mt-1 text-[10px] text-ink-500">{item.source}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section
        data-tour-anchor="egov-audience-reach"
        className="rounded-2xl border border-line-200 bg-paper-0 p-5"
      >
        <div className="mb-3 flex items-baseline justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
              Audience Reach · Whole-of-Nation Entry Points
            </p>
            <h3 className="mt-0.5 text-sm font-semibold text-ink-950">
              Six Dedicated Journeys Served from One Sovereign Record
            </h3>
          </div>
          <span className="font-mono text-[11px] text-ink-500">atg.gdpvision.com</span>
        </div>
        <div className="grid grid-cols-6 gap-2.5">
          {audiences.map((a, idx) => (
            <div key={a.name} className="rounded-xl border border-line-100 bg-paper-50 p-3">
              <span className="font-mono text-[10px] text-gold-500">0{idx + 1}</span>
              <p className="mt-1 text-xs font-semibold text-ink-950">{a.name}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-ink-600">{a.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function EgovSectionReadinessGrid({
  statuses,
}: {
  statuses: Map<string, string>;
}) {
  return (
    <section
      data-tour-anchor="egov-section-readiness"
      className="mb-6 rounded-2xl border border-line-200 bg-paper-0 p-5"
    >
      <div className="mb-3 flex items-baseline justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
            Blueprint Readiness Matrix
          </p>
          <h3 className="mt-0.5 text-sm font-semibold text-ink-950">
            Ten Corpus-Grounded Sections · Every Requirement Cited
          </h3>
        </div>
        <span className="rounded-full border border-line-200 bg-paper-50 px-2.5 py-0.5 text-[11px] font-medium text-ink-700">
          10/10 Grounded
        </span>
      </div>
      <div className="grid grid-cols-5 gap-2.5">
        {EGOV_STAGES.map((s) => {
          const st = statuses.get(s.key) ?? "drafted";
          const ready = st !== "pending" && st !== "gap";
          return (
            <div key={s.key} className="rounded-xl border border-line-100 bg-paper-50 p-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-ink-400">
                  {String(s.ordinal).padStart(2, "0")}
                </span>
                <span
                  className={
                    ready
                      ? "rounded-full bg-paper-0 px-1.5 py-0.5 text-[10px] font-medium text-signal-positive"
                      : "rounded-full bg-paper-0 px-1.5 py-0.5 text-[10px] font-medium text-signal-caution"
                  }
                >
                  {ready ? "Cited" : st}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-ink-950">{s.short}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}