import { Download, Loader2 } from "lucide-react";

import { Explain } from "@/components/explain/Explain";
import type { EvidenceCounts } from "@/lib/calculator/evidence";

import { ChamberWaterfall } from "./ChamberWaterfall";
import { STANCE_LABEL, formatUsd, type Stance, type ValueResult } from "@/lib/calculator/model";

const STANCES: Stance[] = ["conservative", "central", "optimistic"];

/**
 * The verdict. Sticky on desktop, a persistent sheet on mobile. It never
 * leaves the screen while the sliders move — the number is the argument.
 * Every figure here is interrogable through <Explain>.
 */
export function VerdictRail({
  result,
  stance,
  onStance,
  onDownload,
  busy,
  evidence,
  onEvidence,
}: {
  result: ValueResult;
  stance: Stance;
  onStance: (s: Stance) => void;
  onDownload: () => void;
  busy?: boolean;
  evidence: EvidenceCounts;
  onEvidence: () => void;
}) {
  const peak = Math.max(...result.path.map((p) => p.usd), 1);

  return (
    <div className="public-card overflow-hidden border border-line-200 bg-surface">
      <div className="border-b border-line-200 px-5 py-5 sm:px-6">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-500">
          Estimated economic gain · year three
        </div>
        <div className="mt-3 font-serif text-[38px] leading-[1] tracking-tight text-ink-950 tabular-nums md:text-[46px]">
          <Explain id="calc.uplift" label="Estimated economic gain">
            {formatUsd(result.upliftUsd)}
          </Explain>
        </div>
        <div className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-700">
          <Explain id="calc.pp" label="Uplift as a share of GDP">
            {result.upliftPpOfGdp.toFixed(2)} percentage points of GDP
          </Explain>
        </div>
        <button
          type="button"
          onClick={onEvidence}
          className="btn-ghost mt-4 w-full border-t border-line-100 px-0 pt-3 text-left"
        >
          <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-500">
            Public estimate · review the data
          </span>
          <span className="mt-1.5 block text-[12px] leading-relaxed text-ink-700">
            {evidence.record} supported by national records · {evidence.reference} based on
            reference assumptions · {evidence.adjusted} adjusted by you
          </span>
        </button>
      </div>

      <dl className="grid grid-cols-3 divide-x divide-line-200 border-b border-line-200 text-center">
        <div className="px-2 py-4">
          <dt className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-500">
            Return
          </dt>
          <dd className="mt-2 font-serif text-[20px] text-ink-950 tabular-nums">
            <Explain id="calc.return" label="Return multiple">
              {result.returnMultiple >= 1 ? `${result.returnMultiple.toFixed(1)}×` : "—"}
            </Explain>
          </dd>
        </div>
        <div className="px-2 py-4">
          <dt className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-500">
            Cost recovered
          </dt>
          <dd className="mt-2 font-serif text-[20px] text-ink-950 tabular-nums">
            <Explain id="calc.payback" label="Payback period">
              {result.paybackMonths === null || result.paybackMonths >= 120
                ? "—"
                : `${Math.round(result.paybackMonths)} mo`}
            </Explain>
          </dd>
        </div>
        <div className="px-2 py-4">
          <dt className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-500">
            Cost / yr
          </dt>
          <dd className="mt-2 font-serif text-[20px] text-ink-950 tabular-nums">
            <Explain id="calc.cost" label="Annual cost">
              {formatUsd(result.annualCostUsd)}
            </Explain>
          </dd>
        </div>
      </dl>

      <div className="border-b border-line-200 px-5 py-5 sm:px-6">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
          <Explain id="calc.path" label="Three-year path">
            Three-year path
          </Explain>
        </div>
        <div className="mt-4 flex items-end gap-2" aria-hidden>
          {result.path.map((p) => (
            <div key={p.year} className="flex-1">
              <div
                className="w-full bg-ink-700"
                style={{ height: `${Math.max((p.usd / peak) * 56, 2)}px` }}
              />
              <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500">
                Y{p.year}
              </div>
              <div className="font-mono text-[10.5px] tabular-nums text-ink-700">
                {formatUsd(p.usd)}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-b border-line-200 px-5 py-5 sm:px-6">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
          <Explain id="calc.waterfall" label="Estimated gain by Chamber">
            By chamber
          </Explain>
        </div>
        <div className="mt-4">
          <ChamberWaterfall chambers={result.chambers} />
        </div>
      </div>

      <div className="border-b border-line-200 px-5 py-5 sm:px-6">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
          <Explain id="calc.stance" label="Planning outlook">
            Planning outlook
          </Explain>
        </div>
        <div className="mt-3 flex border border-line-200">
          {STANCES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onStance(s)}
              aria-pressed={stance === s}
              className={
                stance === s
                  ? "btn-primary flex-1 px-2 py-2 font-mono text-[10px] uppercase tracking-[0.14em]"
                  : "btn-ghost flex-1 px-2 py-2 font-mono text-[10px] uppercase tracking-[0.14em]"
              }
            >
              {STANCE_LABEL[s]}
            </button>
          ))}
        </div>
        <p className="mt-4 text-[12px] leading-relaxed text-ink-500">
          This model helps frame a decision; it does not predict the future. Every factor is stated,
          limited, and capped at{" "}
          <Explain id="calc.ceiling" label="The ceiling">
            1.2 per cent of GDP
          </Explain>
          . Show the calculations to inspect all of it.
        </p>
      </div>

      <div className="px-5 py-5 sm:px-6">
        <button
          type="button"
          onClick={onDownload}
          disabled={busy}
          className="btn-primary inline-flex w-full items-center justify-center gap-2 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.18em] disabled:opacity-50"
        >
          {busy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="h-3.5 w-3.5" />
          )}
          Download the justification
        </button>
      </div>
    </div>
  );
}
