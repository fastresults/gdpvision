import { BookOpenText, Gauge } from "lucide-react";

import type { OfficeKpi, OfficePeerBenchmark } from "@/lib/office/office.functions";
import type { KpiBriefSummary } from "@/lib/office/plan";

import { DeskPanel, EmptyNote } from "./deskUi";
import { KpiChartCard } from "./KpiChartCard";

const RAG_ORDER: Record<OfficeKpi["rag"], number> = { red: 0, amber: 1, green: 2, neutral: 3 };

export function NumbersWall({
  kpis,
  benchmarks,
  briefSummaries = {},
  onOpen,
  onOpenPlan,
}: {
  kpis: OfficeKpi[];
  benchmarks: OfficePeerBenchmark[];
  briefSummaries?: Record<string, KpiBriefSummary>;
  onOpen: (kpi: OfficeKpi) => void;
  onOpenPlan?: (kpiId?: string) => void;
}) {
  const top = [...kpis].sort((a, b) => RAG_ORDER[a.rag] - RAG_ORDER[b.rag]).slice(0, 6);

  return (
    <DeskPanel
      title="My numbers"
      icon={<Gauge size={12} />}
      aside={
        <div className="flex items-center gap-2.5">
          <span className="text-[11px] text-ink-400">Ch 01 · National Data Ledger</span>
          {onOpenPlan && (
            <button
              type="button"
              onClick={() => onOpenPlan()}
              title="Open Minister's Growth Plan"
              aria-label="Open Minister's Growth Plan"
              className="inline-flex items-center gap-1 rounded-full border border-gold-500/40 bg-paper-0 px-2 py-0.5 text-[10px] font-medium text-gold-500 transition-colors hover:border-gold-500 hover:bg-paper-100"
            >
              <BookOpenText size={11} />
              <span>Plan</span>
            </button>
          )}
        </div>
      }
    >
      {top.length === 0 ? (
        <EmptyNote>No KPIs are mapped to this ministry yet. Add them in the National Data Ledger.</EmptyNote>
      ) : (
        <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 xl:grid-cols-3">
          {top.map((k) => (
            <KpiChartCard
              key={k.id}
              kpi={k}
              benchmarks={benchmarks}
              {...(briefSummaries[k.id] ? { briefSummary: briefSummaries[k.id] } : {})}
              onOpen={onOpen}
              onOpenPlan={onOpenPlan}
            />
          ))}
        </div>
      )}
    </DeskPanel>
  );
}
