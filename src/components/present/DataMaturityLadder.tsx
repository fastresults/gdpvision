import { useState } from "react";
import { ArrowUp, CheckCircle2, ChevronDown, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type RungZone = "baseline" | "gdpvision" | "horizon" | "benchmark";

interface LadderRung {
  n: number;
  label: string;
  zone: RungZone;
  tag: string;
  summary: string;
  modules: string[];
  governmentChange: string;
  investorView: string;
  unlocks: string;
}

const RUNGS: LadderRung[] = [
  {
    n: 6,
    label: "Developed-economy measurement",
    zone: "benchmark",
    tag: "Developed economies",
    summary: "High-frequency automated telemetry across customs, revenue, energy and tourism.",
    modules: ["Automated ministry APIs", "Continuous national telemetry"],
    governmentChange: "Policy can respond to economic shifts in days rather than waiting for annual reviews.",
    investorView: "Near real-time national data with transparent, continuous reporting.",
    unlocks: "Supports the lowest risk premium and rapid, evidence-led economic policy.",
  },
  {
    n: 5,
    label: "Regional benchmark standing",
    zone: "horizon",
    tag: "OECS & CARICOM",
    summary: "Standardized cross-island benchmarks and pooled investor evidence under national control.",
    modules: ["OECS / CARICOM benchmarking", "GDP Events & FDI Activation"],
    governmentChange: "Ministries benchmark performance quarterly against regional peers under sovereign control.",
    investorView: "Like-for-like OECS and CARICOM comparisons backed by verified national records.",
    unlocks: "Positions small states with a stronger hand with lenders and pooled regional investment cases.",
  },
  {
    n: 4,
    label: "Monthly, managed delivery",
    zone: "gdpvision",
    tag: "GDPVision climb · Operations",
    summary: "Monthly KPI tracking, scenario modelling, FDI pipeline and ministerial delivery.",
    modules: ["Minister's Desk", "Ministry OS", "Chamber 04 FDI & Scenarios"],
    governmentChange: "Every minister manages live monthly targets instead of reacting to year-old reports.",
    investorView: "Targets tracked every month alongside a visible, active investment pipeline.",
    unlocks: "Builds investor confidence and supports deal flow tracked through Chamber 04.",
  },
  {
    n: 3,
    label: "One agreed national framework",
    zone: "gdpvision",
    tag: "GDPVision climb · Governance",
    summary: "One sovereign taxonomy across all 12 sectors with dual-official release approval.",
    modules: ["Ten Chambers", "Dual Sign-Off", "Explainable Methodology"],
    governmentChange: "Cabinet, Parliament and ministries work from one agreed, auditable national taxonomy.",
    investorView: "The same definitions used by Cabinet, Parliament and international partners.",
    unlocks: "Supports faster approvals, clearer rules and stronger ease of doing business.",
  },
  {
    n: 2,
    label: "One trusted national record",
    zone: "gdpvision",
    tag: "GDPVision climb · Foundation",
    summary: "Global agency feeds joined with protected national data inside the government firewall.",
    modules: ["Second Brain 2.0", "Sovereign Vault", "IMF · World Bank · UN · ECCB"],
    governmentChange: "Global agency feeds join protected national records inside the government firewall.",
    investorView: "Every figure carries its source, date and method — nothing is lost or unverified.",
    unlocks: "Creates a credible base for lender and investor due diligence.",
  },
  {
    n: 1,
    label: "Where most small island states are today",
    zone: "baseline",
    tag: "You are here",
    summary: "Fragmented PDFs, siloed ministry spreadsheets, annual lags and no shared audit trail.",
    modules: ["Disconnected spreadsheets", "Manual reporting"],
    governmentChange: "Decisions stall while ministries reconcile conflicting numbers across departments.",
    investorView: "Many small island states do not maintain indicators used by global indexes, weakening investor confidence and FDI readiness.",
    unlocks: "Higher perceived risk, slow approvals and investment going elsewhere.",
  },
];

const MICRO = "font-mono text-[10px] uppercase tracking-[0.18em]";

export function DataMaturityLadder() {
  const [selected, setSelected] = useState<number>(1);
  const activeStage = selected > 0 ? selected : 1;
  const fillPercent = Math.round((activeStage / 6) * 100);

  return (
    <div className="rounded-xl border border-line-200 bg-paper-0 p-4 shadow-sm sm:p-5">
      <div className="mb-4 border-b border-line-200 pb-3.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gold-500/15 text-gold-500">
            <ArrowUp className="h-3 w-3" aria-hidden />
          </span>
          <span className={cn(MICRO, "font-semibold text-ink-950")}>
            National Data Maturity Ladder
          </span>
        </div>
        <h3 className="mt-2 font-serif text-lg leading-snug font-semibold text-ink-950 sm:text-xl">
          From fragmented records to investor-grade trust
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-700">
          Small island states start at Rung 1. Developed economies work at Rung 6. GDPVision takes a
          country up Rungs 2–4 and opens the way to 5.
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-700">
            <span className="h-2 w-2 rounded-full border border-ink-500 bg-paper-100" aria-hidden />
            You are here (1)
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-950">
            <span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden />
            GDPVision climb (2–4)
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
            <span className="h-2 w-2 rounded-full border border-gold-500 bg-paper-0" aria-hidden />
            Regional &amp; global standing (5–6)
          </span>
        </div>
      </div>

      {/* Mobile horizontal trust & investability gauge */}
      <div className="mb-3 rounded-lg border border-line-200 bg-paper-50/70 px-3 py-2 sm:hidden">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-700">
            Trust · Ease of doing business · Investment readiness
          </span>
          <span className="shrink-0 font-mono text-[10px] font-semibold tabular-nums text-ink-950">
            Rung {activeStage}/6
          </span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-line-100">
          <div
            className="h-full rounded-full bg-gold-500 transition-all duration-300"
            style={{ width: `${fillPercent}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_52px]">
        <div className="relative flex flex-col gap-2">
          {/* Climb spine: muted top, dashed gold 4->5, solid gold 1->4 */}
          <div
            className="pointer-events-none absolute top-4 bottom-4 left-[26px] flex flex-col items-center"
            aria-hidden
          >
            <ArrowUp className="-mt-1.5 h-3 w-3 shrink-0 text-gold-500" />
            <div className="h-[18%] w-[2px] bg-line-200" />
            <div className="h-[18%] w-0 border-l-2 border-dashed border-gold-500" />
            <div className="w-[2px] flex-1 bg-gold-500" />
          </div>

          {RUNGS.map((rung) => {
            const isCore = rung.zone === "gdpvision";
            const isBaseline = rung.zone === "baseline";
            const isHorizon = rung.zone === "horizon";
            const isOpen = selected === rung.n;

            return (
              <div key={rung.n} className="flex flex-col gap-2">
                <div
                  className={cn(
                    "prs-maturity-rung relative rounded-lg border transition-colors",
                    isCore
                      ? "border-ink-950 bg-paper-0"
                      : isHorizon
                        ? "border-gold-500/50 bg-paper-50/70"
                        : isBaseline
                          ? "border-dashed border-ink-500/60 bg-paper-100/60"
                          : "border-line-200 bg-paper-50/40",
                  )}
                  style={{
                    ...(isCore ? { borderWidth: 1.5 } : {}),
                    ...(isOpen ? { zoom: 1.25 } : {}),
                  }}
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
                            : isBaseline
                              ? "border border-ink-700 bg-paper-0 text-ink-950"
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
                            isCore || isBaseline ? "text-ink-950" : "text-ink-700",
                          )}
                        >
                          {rung.label}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em]",
                            isCore
                              ? "bg-gold-500/15 font-semibold text-ink-950"
                              : isBaseline
                                ? "border border-ink-500/40 bg-paper-0 font-semibold text-ink-950"
                                : isHorizon
                                  ? "bg-paper-100 text-ink-700"
                                  : "text-ink-500",
                          )}
                        >
                          {isCore && (
                            <CheckCircle2 className="h-2.5 w-2.5 text-gold-500" aria-hidden />
                          )}
                          {isHorizon && (
                            <Sparkles className="h-2.5 w-2.5 text-gold-500" aria-hidden />
                          )}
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
                    <div className="border-t border-line-200/80 bg-paper-50/60 px-4 py-3 sm:pl-[52px]">
                      <div className="space-y-2 text-xs leading-relaxed text-ink-700">
                        <p>
                          <span className="font-semibold text-ink-950">
                            What changes in government:{" "}
                          </span>
                          {rung.governmentChange}
                        </p>
                        <p>
                          <span className="font-semibold text-ink-950">
                            What investors and partners see:{" "}
                          </span>
                          {rung.investorView}
                        </p>
                        <p>
                          <span className="font-semibold text-ink-950">What it unlocks: </span>
                          {rung.unlocks}
                        </p>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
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

                        {rung.n < 6 && (
                          <button
                            type="button"
                            onClick={() => setSelected(rung.n + 1)}
                            className="btn-secondary inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px]"
                          >
                            <ArrowUp className="h-3 w-3 text-gold-500" aria-hidden />
                            Next step up
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {rung.n === 5 && (
                  <div className="relative z-10 flex items-center gap-2 pl-[44px]">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/50 bg-paper-0 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-700">
                      <ArrowUp className="h-2.5 w-2.5 text-gold-500" aria-hidden />
                      GDPVision prepares the country for regional standing
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Desktop vertical trust & investability gauge */}
        <div
          className="hidden flex-col items-center justify-between rounded-lg border border-line-200 bg-paper-50/70 py-3 sm:flex"
          aria-label={`Trust, ease of doing business and investment readiness at Rung ${activeStage} of 6`}
        >
          <span className="font-mono text-[10px] font-semibold tabular-nums text-ink-950">
            {activeStage}/6
          </span>
          <div className="my-2 flex flex-1 items-center gap-2">
            <div className="relative h-full min-h-[220px] w-2 overflow-hidden rounded-full bg-line-100">
              <div
                className="absolute right-0 bottom-0 left-0 rounded-full bg-gold-500 transition-all duration-300"
                style={{ height: `${fillPercent}%` }}
              />
            </div>
            <span
              className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-500"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
            >
              Trust · Ease of doing business · Investment readiness
            </span>
          </div>
          <ArrowUp className="h-3 w-3 text-gold-500" aria-hidden />
        </div>
      </div>

      <p className="mt-3 text-right font-mono text-[10px] tracking-[0.12em] text-ink-500">
        Climb the ladder: each step makes the national record more trusted, and investment easier to
        win.
      </p>
    </div>
  );
}