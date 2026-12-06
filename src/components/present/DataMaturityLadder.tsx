import { useState } from "react";
import { ArrowUp, CheckCircle2, ChevronDown, Lock, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type RungZone = "baseline" | "gdpvision" | "horizon" | "benchmark";

interface LadderRung {
  n: number;
  label: string;
  zone: RungZone;
  tag: string;
  summary: string;
  modules: string[];
  cabinetImpact: string;
}

const RUNGS: LadderRung[] = [
  {
    n: 6,
    label: "Real-time measurement",
    zone: "benchmark",
    tag: "Developed economies",
    summary: "High-frequency automated telemetry across customs, revenue, energy and tourism.",
    modules: ["Automated ministry APIs", "Continuous national telemetry"],
    cabinetImpact: "Policy responds to economic shifts in days rather than waiting for annual reviews.",
  },
  {
    n: 5,
    label: "Quarterly target & regional pooling",
    zone: "horizon",
    tag: "OECS & CARICOM",
    summary: "Standardized cross-island benchmarks and pooled investor evidence under national control.",
    modules: ["OECS / CARICOM benchmarking", "GDP Events & FDI Activation"],
    cabinetImpact: "Small states negotiate with lenders and global investors using comparable, verified regional data.",
  },
  {
    n: 4,
    label: "Consistent monthly indicators",
    zone: "gdpvision",
    tag: "GDPVision · Operations",
    summary: "Monthly KPI tracking, scenario modelling, FDI pipeline and ministerial delivery.",
    modules: ["Minister's Desk", "Ministry OS", "Chamber 04 FDI & Scenarios"],
    cabinetImpact: "Every minister manages live monthly targets instead of reacting to year-old reports.",
  },
  {
    n: 3,
    label: "Canonized framework",
    zone: "gdpvision",
    tag: "GDPVision · Governance",
    summary: "One sovereign taxonomy across all 12 sectors with dual-official release approval.",
    modules: ["Ten Chambers", "Dual Sign-Off", "Explainable Methodology"],
    cabinetImpact: "Cabinet, Parliament and international partners work from one agreed, auditable definition.",
  },
  {
    n: 2,
    label: "Structured national record",
    zone: "gdpvision",
    tag: "GDPVision · Foundation",
    summary: "Global agency feeds joined with protected national data inside the government firewall.",
    modules: ["Second Brain 2.0", "Sovereign Vault", "IMF · World Bank · UN · ECCB"],
    cabinetImpact: "Every figure carries its source, method, confidence and date — nothing is lost or unverified.",
  },
  {
    n: 1,
    label: "Unstructured",
    zone: "baseline",
    tag: "Most OECS states today",
    summary: "Fragmented PDFs, siloed ministry spreadsheets, annual lags and no shared audit trail.",
    modules: ["Disconnected spreadsheets", "Manual reporting"],
    cabinetImpact: "Decisions stall while ministries reconcile conflicting numbers across departments.",
  },
];

const MICRO = "font-mono text-[10px] uppercase tracking-[0.18em]";

export function DataMaturityLadder() {
  const [selected, setSelected] = useState<number>(4);

  return (
    <div className="rounded-xl border border-line-200 bg-paper-0 p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line-200 pb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gold-500/15 text-gold-500">
            <ArrowUp className="h-3 w-3" aria-hidden />
          </span>
          <span className={cn(MICRO, "font-semibold text-ink-950")}>
            National Data Maturity Ladder
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-950">
            <span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden />
            GDPVision Core (2–4)
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
            <Lock className="h-2.5 w-2.5" aria-hidden />
            Sovereign control
          </span>
        </div>
      </div>

      <div className="relative flex flex-col gap-2">
        <div
          className="pointer-events-none absolute top-4 bottom-4 left-[18px] w-[2px] bg-line-200"
          aria-hidden
        />

        {RUNGS.map((rung) => {
          const isCore = rung.zone === "gdpvision";
          const isBaseline = rung.zone === "baseline";
          const isHorizon = rung.zone === "horizon";
          const isOpen = selected === rung.n;

          return (
            <div
              key={rung.n}
              className={cn(
                "relative rounded-lg border transition-colors",
                isCore
                  ? "border-ink-950 bg-paper-0"
                  : isHorizon
                    ? "border-gold-500/50 bg-paper-50/70"
                    : isBaseline
                      ? "border-dashed border-line-200 bg-paper-100/50"
                      : "border-line-200 bg-paper-50/40",
              )}
              style={isCore ? { borderWidth: 1.5 } : undefined}
            >
              {isCore && (
                <span
                  className="pointer-events-none absolute top-2 bottom-2 left-0 w-[3px] rounded-r bg-gold-500"
                  aria-hidden
                />
              )}

              <button
                type="button"
                onClick={() => setSelected(isOpen ? 0 : rung.n)}
                aria-expanded={isOpen}
                className="flex w-full items-start gap-3 px-3.5 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
              >
                <span
                  className={cn(
                    "relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-nums",
                    isCore
                      ? "bg-ink-950 text-paper-0"
                      : isHorizon
                        ? "border border-gold-500 bg-paper-0 text-ink-950"
                        : "border border-line-200 bg-paper-0 text-ink-500",
                  )}
                >
                  {rung.n}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <span
                      className={cn(
                        "text-[15px] leading-snug font-semibold",
                        isCore ? "text-ink-950" : "text-ink-700",
                      )}
                    >
                      {rung.label}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em]",
                        isCore
                          ? "bg-gold-500/15 font-semibold text-ink-950"
                          : isHorizon
                            ? "bg-paper-100 text-ink-700"
                            : "text-ink-500",
                      )}
                    >
                      {isCore && <CheckCircle2 className="h-2.5 w-2.5 text-gold-500" aria-hidden />}
                      {isHorizon && <Sparkles className="h-2.5 w-2.5 text-gold-500" aria-hidden />}
                      {rung.tag}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{rung.summary}</p>
                </div>

                <ChevronDown
                  className={cn(
                    "mt-1 h-4 w-4 shrink-0 text-ink-500 transition-transform",
                    isOpen && "rotate-180 text-ink-950",
                  )}
                  aria-hidden
                />
              </button>

              {isOpen && (
                <div className="border-t border-line-200/80 bg-paper-50/60 px-4 py-3 pl-[52px]">
                  <div className="flex flex-wrap gap-1.5">
                    {rung.modules.map((mod) => (
                      <span
                        key={mod}
                        className={cn(
                          "rounded border px-2 py-0.5 font-mono text-[10px]",
                          isCore
                            ? "border-ink-950/20 bg-paper-0 text-ink-950"
                            : "border-line-200 bg-paper-0 text-ink-700",
                        )}
                      >
                        {mod}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-ink-700">
                    <span className="font-semibold text-ink-950">Cabinet impact: </span>
                    {rung.cabinetImpact}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-right font-mono text-[10px] tracking-[0.12em] text-ink-500">
        Select any rung to inspect platform modules &amp; Cabinet impact
      </p>
    </div>
  );
}