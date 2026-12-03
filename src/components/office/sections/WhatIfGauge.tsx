import { Explain } from "@/components/explain/Explain";

interface Props {
  sectorSharePct: number;
  shockPct: number;
  onShockChange: (v: number) => void;
  accent: string;
}

export function WhatIfGauge({ sectorSharePct, shockPct, onShockChange, accent }: Props) {
  const gdpDelta = (sectorSharePct / 100) * shockPct * 1.15;
  const maxAbs = Math.max(0.5, (sectorSharePct / 100) * 25 * 1.15);
  const fillPct = Math.min(50, (Math.abs(gdpDelta) / maxAbs) * 50);
  const isPos = gdpDelta >= 0;

  return (
    <section className="office-panel office-enter flex flex-col justify-between border border-line-200 bg-paper-0 p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
            What-If Sensitivity · Ch03 Illustrative
          </h2>
          <Explain id="office.whatif_gdp">
            <span
              className={`font-serif text-2xl tabular-nums ${
                isPos ? "text-[var(--signal-positive)]" : "text-[var(--signal-negative)]"
              }`}
            >
              {isPos ? `+${gdpDelta.toFixed(2)}` : gdpDelta.toFixed(2)} pp GDP
            </span>
          </Explain>
        </div>

        {/* LIVE CENTERED BAR GAUGE */}
        <div className="mt-5">
          <div className="relative h-6 w-full overflow-hidden rounded-full bg-paper-100">
            <div className="absolute inset-y-0 left-1/2 w-0.5 bg-ink-400" aria-hidden="true" />
            <div
              className="office-glow absolute inset-y-0 transition-all duration-200"
              style={{
                left: isPos ? "50%" : `${50 - fillPct}%`,
                width: `${fillPct}%`,
                background: isPos ? accent : "var(--signal-negative)",
              }}
            />
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[10px] tabular-nums text-ink-500">
            <span>-{maxAbs.toFixed(2)} pp</span>
            <span>0.00 pp</span>
            <span>+{maxAbs.toFixed(2)} pp</span>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-2 border-t border-line-100 pt-4">
        <div className="flex items-center justify-between font-mono text-xs tabular-nums text-ink-800">
          <span>Sector output shift</span>
          <span>{shockPct > 0 ? `+${shockPct}%` : `${shockPct}%`}</span>
        </div>
        <input
          type="range"
          min={-25}
          max={25}
          step={1}
          value={shockPct}
          onChange={(e) => onShockChange(Number(e.target.value))}
          aria-label="Sector output shift percentage"
          className="w-full accent-[var(--gold-500)]"
        />
        <p className="text-xs text-ink-500">
          Drag to preview first-order national GDP impact across this ministry&apos;s {sectorSharePct.toFixed(2)}% GDP share.
        </p>
      </div>
    </section>
  );
}