import { ArrowRight } from "lucide-react";
import { Explain } from "@/components/explain/Explain";
import "@/lib/explain/sector-tour-entries";
import type { SectorSummary } from "@/lib/sector/plan.functions";

/** Read-only briefing view of saved sector evidence; never runs the Scout. */
export function SectorTourOverview({ sectors }: { sectors: SectorSummary[] }) {
  const ranked = [...sectors].filter((s) => s.shortlist).sort((a, b) => (b.shortlist?.score ?? 0) - (a.shortlist?.score ?? 0)).slice(0, 6);
  const shares = [...sectors].filter((s) => s.share_pct != null).sort((a, b) => (b.share_pct ?? 0) - (a.share_pct ?? 0)).slice(0, 6);
  return (
    <section data-tour-anchor="sector-overview" className="mb-10 border-y border-line-200 py-6">
      <div className="flex flex-wrap justify-between gap-3">
        <h2 className="font-display text-2xl text-ink-950">From national opportunity to accountable delivery</h2>
        <p className="text-xs text-signal-caution">Saved draft analysis · not an approved national strategy</p>
      </div>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div data-tour-anchor="sector-share-chart">
          <h3 className="font-mono text-xs uppercase text-ink-500"><Explain id="sector.tour-footprint">Economic footprint · saved estimates</Explain></h3>
          <p className="mt-1 text-xs text-ink-500">Indicative sector shares; inspect confidence and sources before use.</p>
          <div className="mt-5 space-y-4">
            {shares.map((s) => (
              <div key={s.code} className="grid grid-cols-[minmax(0,1fr)_minmax(2rem,1fr)_4rem] items-center gap-2 text-xs sm:grid-cols-[10rem_1fr_4rem] sm:gap-3">
                <span className="text-ink-700">{s.label}</span>
                <svg viewBox="0 0 100 8" className="h-3 w-full" preserveAspectRatio="none" aria-hidden="true">
                  <rect width="100" height="8" fill="var(--line-100)" />
                  <rect width={Math.min(100, (s.share_pct ?? 0) * 3)} height="8" fill="var(--sector-10)" />
                </svg>
                <span className="text-right font-mono tabular-nums text-ink-950">{s.share_pct?.toFixed(2)}%</span>
              </div>
            ))}
          </div>
        </div>
        <div data-tour-anchor="sector-scout-chart">
          <h3 className="font-mono text-xs uppercase text-ink-500"><Explain id="sector.tour-scout">Scout shortlist · advisory ranking</Explain></h3>
          <p className="mt-1 text-xs text-ink-500">Saved model recommendations, not forecasts or government decisions.</p>
          <div className="mt-5 space-y-4">
            {ranked.map((s) => (
              <div key={s.code} className="grid grid-cols-[minmax(0,1fr)_minmax(2rem,1fr)_5rem] items-center gap-2 text-xs sm:grid-cols-[10rem_1fr_6rem] sm:gap-3">
                <span className="text-ink-700">{s.label}</span>
                <svg viewBox="0 0 100 8" className="h-3 w-full" preserveAspectRatio="none" aria-hidden="true">
                  <rect width="100" height="8" fill="var(--line-100)" />
                  <rect width={s.shortlist?.score ?? 0} height="8" fill="var(--gold-500)" />
                </svg>
                <span className="text-right text-ink-700">{s.shortlist?.recommendation}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div data-tour-anchor="sector-delivery-chain" className="mt-8 border-t border-line-200 pt-5">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {["Evidence & diagnosis", "Government choice", "Projects & owners", "Independent review", "Cabinet commitment"].map((label, i) => (
            <div key={label} className="flex items-center gap-3">
              <span className="font-display text-3xl text-gold-500">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-sm text-ink-950">{label}</span>
              {i < 4 && <ArrowRight className="ml-auto hidden h-4 w-4 shrink-0 text-ink-400 md:block" aria-hidden />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}