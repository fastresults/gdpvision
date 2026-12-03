import { FileText, MessageCircle, Radio, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";

import { Explain } from "@/components/explain/Explain";
import type { WorkbenchTab } from "@/components/office/MinisterWorkbench";
import { AnimatedNumber } from "@/components/office/sections/AnimatedNumber";
import type { MinistryHealthResult } from "@/lib/office/health-score";
import type { MinisterOfficePayload } from "@/lib/office/office.functions";

interface Props {
  office: MinisterOfficePayload;
  accent: string;
  health: MinistryHealthResult;
  onTrackPct: number;
  pipelineUsd: number;
  onOpenWorkbench: (tab: WorkbenchTab) => void;
}

const STATUS_CHIP: Record<MinistryHealthResult["status"], string> = {
  on_track: "border-[var(--signal-positive)]/30 bg-[var(--signal-positive)]/10 text-[var(--signal-positive)]",
  watch: "border-gold-500/40 bg-gold-500/10 text-gold-500",
  act_now: "border-[var(--signal-negative)]/30 bg-[var(--signal-negative)]/10 text-[var(--signal-negative)]",
};

function HealthRing({
  health,
  accent,
  pipelineCount,
  lenderReadyCount,
}: {
  health: MinistryHealthResult;
  accent: string;
  pipelineCount: number;
  lenderReadyCount: number;
}) {
  const r = 42;
  const circ = 2 * Math.PI * r;
  const dash = circ * (1 - health.score / 100);
  const stroke =
    health.status === "on_track"
      ? "var(--signal-positive)"
      : health.status === "watch"
        ? accent
        : "var(--signal-negative)";

  const drivers = [
    { label: "KPIs", value: health.components.kpiScore !== null ? `${health.components.kpiScore}` : "—", href: "#kpis" },
    { label: "Pledges", value: health.components.pledgeScore !== null ? `${health.components.pledgeScore}` : "—", href: "#pledges" },
    { label: "Press", value: health.components.pressScore !== null ? `${health.components.pressScore}` : "—", href: "#press" },
    { label: "Pipeline", value: `${lenderReadyCount}/${pipelineCount}`, href: "#investment" },
  ];

  return (
    <div className="flex flex-col items-center">
      <Explain id="office.health_score">
        <div className="office-glow relative grid h-28 w-28 place-items-center">
          <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r={r} fill="none" stroke="var(--line-200)" strokeWidth="7" />
            <circle
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke={stroke}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dash}
              className="transition-[stroke-dashoffset] duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-serif text-3xl leading-none text-ink-950">
              <AnimatedNumber value={health.score} />
            </span>
            <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-ink-500">Health</span>
          </div>
        </div>
      </Explain>
      <span
        className={`mt-2 inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] ${STATUS_CHIP[health.status]}`}
      >
        {health.statusLabel}
      </span>
      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
        {drivers.map((d) => (
          <a
            key={d.label}
            href={d.href}
            className="flex items-center justify-between gap-2 rounded border border-line-200 bg-paper-100/80 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-600 transition-colors hover:border-ink-500 hover:text-ink-950"
          >
            <span>{d.label}</span>
            <span className="tabular-nums text-ink-950">{d.value}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export function HeroBand({ office, accent, health, onTrackPct, pipelineUsd, onOpenWorkbench }: Props) {
  const [greeting, setGreeting] = useState("Welcome, Minister");

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good morning, Minister" : h < 18 ? "Good afternoon, Minister" : "Good evening, Minister");
  }, []);

  const initials = (office.ministry.ministerName ?? office.ministry.name)
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <section
      className="office-panel office-enter relative overflow-hidden border border-line-200 bg-paper-0 p-6 sm:p-7"
      style={{
        backgroundImage: `linear-gradient(135deg, color-mix(in oklab, ${accent} 12%, var(--paper-0)) 0%, var(--paper-0) 58%, color-mix(in oklab, var(--gold-500) 8%, var(--paper-0)) 100%)`,
      }}
    >
      <div className="h-1 w-full absolute inset-x-0 top-0" style={{ background: accent }} aria-hidden="true" />

      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          {office.ministry.profile.portrait_url ? (
            <img
              src={office.ministry.profile.portrait_url}
              alt={office.ministry.ministerName ?? office.ministry.name}
              className="h-20 w-20 shrink-0 rounded-full border-2 object-cover shadow-sm"
              style={{ borderColor: accent }}
            />
          ) : (
            <div
              className="grid h-20 w-20 shrink-0 place-items-center rounded-full border-2 bg-paper-0 font-serif text-2xl text-ink-900 shadow-sm"
              style={{ borderColor: accent }}
            >
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-600">
              {greeting} · {office.countryCode}
            </p>
            <h1 className="mt-1 font-serif text-3xl leading-tight text-ink-950 sm:text-4xl">
              {office.ministry.ministerName ?? "Minister on file"}
            </h1>
            <p className="mt-1 text-sm font-medium text-ink-800">
              {office.ministry.name}
              {office.ministry.profile.party ? ` · ${office.ministry.profile.party}` : ""}
            </p>
            {office.ministry.mandate && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-600">{office.ministry.mandate}</p>
            )}
          </div>
        </div>

        <div className="shrink-0 self-start md:self-center">
          <HealthRing
            health={health}
            accent={accent}
            pipelineCount={office.investments.length}
            lenderReadyCount={office.investments.filter((i) => i.lenderReady).length}
          />
        </div>
      </div>

      {/* 3 GIANT HEADLINE NUMBERS */}
      <div className="mt-6 grid grid-cols-1 gap-4 border-t border-line-200/80 pt-5 sm:grid-cols-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-500">GDP Share</p>
          <Explain id="office.sector_share">
            <p className="mt-1 font-serif text-3xl text-ink-950 sm:text-4xl">
              <AnimatedNumber value={office.ministry.sectorSharePct} decimals={2} suffix="%" />
            </p>
          </Explain>
          <p className="mt-0.5 text-xs text-ink-500">Mapped national output</p>
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-500">Pledges On Track</p>
          <Explain id="office.pledge_ontrack">
            <p className="mt-1 font-serif text-3xl text-ink-950 sm:text-4xl">
              <AnimatedNumber value={onTrackPct} suffix="%" />
            </p>
          </Explain>
          <p className="mt-0.5 text-xs text-ink-500">{office.deliverables.length} mandate deliverables</p>
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-500">Investment Pipeline</p>
          <Explain id="office.lender_ready">
            <p className="mt-1 font-serif text-3xl text-ink-950 sm:text-4xl">
              <AnimatedNumber value={pipelineUsd / 1_000_000} decimals={2} prefix="US$" suffix="m" />
            </p>
          </Explain>
          <p className="mt-0.5 text-xs text-ink-500">{office.investments.length} active projects</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-line-100 pt-4">
        <button type="button" onClick={() => onOpenWorkbench("ask")} className="btn-accent gap-1.5 text-xs">
          <MessageCircle size={14} /> Ask Second Brain
        </button>
        <button type="button" onClick={() => onOpenWorkbench("generate")} className="btn-primary gap-1.5 text-xs">
          <FileText size={14} /> New report
        </button>
        <button type="button" onClick={() => onOpenWorkbench("generate")} className="btn-secondary gap-1.5 text-xs">
          <Radio size={14} /> Draft a message
        </button>
        <button type="button" onClick={() => onOpenWorkbench("analyse")} className="btn-ghost gap-1.5 text-xs">
          <SlidersHorizontal size={14} /> Compare &amp; stress-test
        </button>
      </div>
    </section>
  );
}