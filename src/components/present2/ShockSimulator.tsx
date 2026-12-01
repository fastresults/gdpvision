import { useMemo, useState } from "react";
import { Explain } from "@/components/explain/Explain";
import "@/lib/explain/present2-entries";
import {
  SHOCK_SECTORS,
  simulateShock,
  type ShockSectorId,
} from "@/lib/present2/shock";
import { cn } from "@/lib/utils";

export function ShockSimulator() {
  const [sectorId, setSectorId] = useState<ShockSectorId>("tourism");
  const [severity, setSeverity] = useState(25);

  const outcome = useMemo(
    () => simulateShock(sectorId, severity),
    [sectorId, severity],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-200 pb-3">
        <span className="text-xs font-medium uppercase tracking-wider text-ink-500">
          Illustrative Caribbean small-island shock model
        </span>
        <span className="text-xs text-ink-500">
          Example elasticities — click any figure to inspect the formula
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SHOCK_SECTORS.map((s) => {
          const active = s.id === sectorId;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSectorId(s.id)}
              aria-pressed={active}
              className={cn(
                "rounded-lg border p-3.5 text-left transition-colors",
                active
                  ? "card-choice-active border-ink-950 bg-paper-0"
                  : "card-choice border-line-200 bg-paper-50 hover:bg-paper-0",
              )}
            >
              <div className="text-sm font-semibold text-ink-950">{s.label}</div>
              <p className="mt-1 text-xs leading-relaxed text-ink-600">{s.example}</p>
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-line-200 bg-paper-0 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="present2-shock-slider" className="text-sm font-medium text-ink-900">
            Shock severity ({outcome.sector.label})
          </label>
          <span className="font-mono text-lg font-semibold tabular-nums text-ink-950">
            −{outcome.severityPct}%
          </span>
        </div>
        <input
          id="present2-shock-slider"
          type="range"
          min={5}
          max={50}
          step={5}
          value={severity}
          onChange={(e) => setSeverity(Number(e.target.value))}
          className="mt-3 w-full accent-ink-950"
        />
        <div className="mt-1 flex justify-between text-xs text-ink-500">
          <span>5% mild</span>
          <span>25% severe</span>
          <span>50% acute</span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-md border border-line-200 bg-paper-50 p-4">
            <div className="text-xs uppercase tracking-wide text-ink-500">GDP impact</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink-950">
              <Explain id="present2.shock.gdp" ctx={outcome}>
                {outcome.gdpDeltaPct.toFixed(2)} pp
              </Explain>
            </div>
          </div>
          <div className="rounded-md border border-line-200 bg-paper-50 p-4">
            <div className="text-xs uppercase tracking-wide text-ink-500">Workforce exposed</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink-950">
              <Explain id="present2.shock.jobs" ctx={outcome}>
                {outcome.jobsDeltaPct.toFixed(2)}%
              </Explain>
            </div>
          </div>
          <div className="rounded-md border border-line-200 bg-paper-50 p-4">
            <div className="text-xs uppercase tracking-wide text-ink-500">Primary fiscal balance</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink-950">
              <Explain id="present2.shock.fiscal" ctx={outcome}>
                {outcome.fiscalDeltaPct.toFixed(2)} pp
              </Explain>
            </div>
          </div>
          <div className="rounded-md border border-line-200 bg-paper-50 p-4">
            <div className="text-xs uppercase tracking-wide text-ink-500">Stabilisation window</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink-950">
              ~{outcome.recoveryMonths} mo
            </div>
          </div>
        </div>

        <div className="mt-5 border-t border-line-200 pt-4">
          <div className="text-xs font-medium uppercase tracking-wider text-ink-500">
            Cabinet policy levers modelled in Chamber 03
          </div>
          <ul className="mt-2 grid gap-2 md:grid-cols-3">
            {outcome.sector.policyLevers.map((lever) => (
              <li
                key={lever}
                className="rounded-md border border-line-100 bg-paper-50 px-3 py-2 text-sm text-ink-800"
              >
                {lever}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}