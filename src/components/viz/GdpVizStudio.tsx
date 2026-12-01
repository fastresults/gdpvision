import { useState } from "react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getVizOverview, type VizOverview } from "@/lib/country-viz/viz.functions";

import { MacroStrip } from "./MacroStrip";
import { GdpTreemap } from "./GdpTreemap";
import { MinistrySectorHeatmap } from "./MinistrySectorHeatmap";
import { KpiSmallMultiples } from "./KpiSmallMultiples";
import { SectorProfilingMatrix } from "./SectorProfilingMatrix";
import { DebtHorizon } from "./DebtHorizon";
import { EvidenceRail } from "./EvidenceRail";
import { SovereignSankey } from "./SovereignSankey";
import { SectorDossierDrawer } from "@/components/sector/SectorDossierDrawer";

const overviewQuery = (code: string, fetchFn: (input: { data: { countryCode: string } }) => Promise<VizOverview>) =>
  queryOptions({
    queryKey: ["viz", "overview", code],
    queryFn: () => fetchFn({ data: { countryCode: code } }),
    staleTime: 60_000,
  });

export function GdpVizStudio({ code }: { code: string }) {
  const fetchOverview = useServerFn(getVizOverview);
  const { data: overview } = useSuspenseQuery(overviewQuery(code, fetchOverview as any));
  const [sector, setSector] = useState<string | null>(null);
  const [dossierSector, setDossierSector] = useState<string | null>(null);

  const selectedSector = overview.sectors.find((s) => s.code === sector) ?? null;

  return (
    <div className="space-y-6">
      {overview.diagnostics.missing.length > 0 && (
        <div className="rounded border border-signal-negative/50 bg-signal-negative/5 p-3 text-xs text-signal-negative">
          <span className="font-mono uppercase tracking-wider">Missing dependencies · </span>
          {overview.diagnostics.missing.join(" · ")}
        </div>
      )}

      <div data-tour-anchor="ledger-macro-strip">
        <MacroStrip kpis={overview.macro} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2" data-tour-anchor="ledger-treemap">
          <GdpTreemap sectors={overview.sectors} selected={sector} onSelect={setSector} />
        </div>
        <div data-tour-anchor="ledger-evidence-rail">
          <EvidenceRail countryCode={code} sector={selectedSector} />
        </div>
      </div>

      <div data-tour-anchor="ledger-kpi-multiples">
        <div className="mb-2 flex items-baseline justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">Small multiples</div>
            <h3 className="font-serif text-lg">Sector-linked KPI trends</h3>
          </div>
          {sector && (
            <button onClick={() => setSector(null)} className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500 hover:text-ink-950">
              Show all sectors ×
            </button>
          )}
        </div>
        <KpiSmallMultiples countryCode={code} sectors={overview.sectors} series={overview.sectorKpiSeries} allKpis={overview.allKpis} selected={sector} onSelect={setSector} />
        <div className="mt-6" data-tour-anchor="ledger-profiling-matrix">
          <div className="mb-2">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">Profiling matrix</div>
            <h3 className="font-serif text-lg">Sector profiling</h3>
          </div>
          <SectorProfilingMatrix countryCode={code} sectors={overview.sectors} series={overview.sectorKpiSeries} allKpis={overview.allKpis} selected={sector} onSelect={setSector} onOpenDossier={setDossierSector} />
        </div>
      </div>

      <div data-tour-anchor="ledger-sankey">
        <SovereignSankey countryCode={code} />
      </div>

      <div data-tour-anchor="ledger-debt-horizon">
        <DebtHorizon series={overview.fiscalSeries} />
      </div>

      <div data-tour-anchor="ledger-heatmap">
        <MinistrySectorHeatmap
          ministries={overview.ministries}
          sectors={overview.sectors}
          matrix={overview.ministrySectorMatrix}
          selected={sector}
          onSelectSector={setSector}
        />
      </div>

      <SectorDossierDrawer countryCode={code} sectorCode={dossierSector} onClose={() => setDossierSector(null)} />
    </div>
  );
}
