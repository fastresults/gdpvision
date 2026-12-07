import { useState } from "react";
import {
  Building2,
  CheckSquare,
  Cog,
  FolderKanban,
  Gauge,
  Globe,
  GraduationCap,
  HardHat,
  HeartPulse,
  Inbox,
  Landmark,
  Plane,
  Scale,
  Send,
  Users,
  Wallet,
  Wheat,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  CHAMBER_SHORT_LABELS,
  MINISTRY_OS_TOOLKIT,
  type PortfolioIconName,
  type PortfolioTemplate,
  type ToolkitIconName,
} from "@/lib/present/portfolio-services";

const PORTFOLIO_ICONS: Record<PortfolioIconName, LucideIcon> = {
  Landmark,
  HeartPulse,
  GraduationCap,
  Plane,
  Wheat,
  HardHat,
  Zap,
  Scale,
  Globe,
  Users,
  Building2,
};

const TOOLKIT_ICONS: Record<ToolkitIconName, LucideIcon> = {
  Inbox,
  FolderKanban,
  CheckSquare,
  Wallet,
  Gauge,
  Send,
};

export interface MinistryOsTileProps {
  cardKey: string;
  tourAnchor?: string;
  template: PortfolioTemplate;
  ministryTitle: string;
  subtitle: string;
  subtitleMuted?: boolean;
  statusLabel: string;
  statusHighlight?: boolean;
  deskHref?: string | null;
  egovHref?: string | null;
  onInspect: () => void;
}

export function MinistryOsTile({
  cardKey,
  tourAnchor,
  template,
  ministryTitle,
  subtitle,
  subtitleMuted = false,
  statusLabel,
  statusHighlight = false,
  deskHref,
  egovHref,
  onInspect,
}: MinistryOsTileProps) {
  const [active, setActive] = useState(false);
  const PortfolioIcon = PORTFOLIO_ICONS[template.icon];

  return (
    <article
      data-portfolio-card={cardKey}
      data-tour-anchor={tourAnchor}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      className={`group flex flex-col justify-between overflow-hidden rounded-xl border bg-paper-0 transition-colors ${
        active ? "border-gold-500 ring-1 ring-gold-500/25" : "border-line-200"
      }`}
    >
      <div>
        {/* 1. OS header band */}
        <div className="border-b border-line-100 bg-paper-100/80 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gold-500/60 bg-paper-0 text-ink-950"
            >
              <PortfolioIcon className="h-4 w-4 text-gold-500" />
            </span>
            <span
              className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] ${
                statusHighlight
                  ? "border-gold-500/50 bg-paper-0 text-gold-500"
                  : "border-line-200 bg-paper-0 text-ink-600"
              }`}
            >
              {statusLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={onInspect}
            className="mt-2 block w-full text-left font-serif text-[15.5px] font-semibold leading-tight text-ink-950 hover:text-gold-500"
          >
            {template.systemName}
          </button>
          <div className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-ink-800">
            {ministryTitle}
          </div>
          <p
            className={`mt-0.5 truncate text-[10.5px] leading-snug ${
              subtitleMuted ? "italic text-ink-500" : "text-ink-600"
            }`}
          >
            {subtitle}
          </p>
        </div>

        {/* 2. Mini wiring circuit: Second Brain ⇄ OS Core ⇄ e-Gov + Chambers sync */}
        <div className="border-b border-line-100 bg-paper-50/50 px-3 py-2">
          <svg
            viewBox="0 0 220 62"
            role="img"
            aria-label={`Continuous synchronization between Second Brain, ${template.systemName}, Chambers, and e-government`}
            className="h-[58px] w-full"
          >
            {/* Return sync arc: e-Gov back to Second Brain */}
            <path
              d="M 193 13 C 193 2, 27 2, 27 13"
              fill="none"
              stroke="var(--gold-500)"
              strokeOpacity={active ? 0.65 : 0.35}
              strokeWidth="1"
              strokeDasharray="2 3"
            />
            {/* Main horizontal bus: Second Brain ⇄ OS Core ⇄ e-Gov */}
            <path
              d="M 52 26 C 72 26, 72 26, 86 26"
              fill="none"
              stroke="var(--gold-500)"
              strokeWidth={active ? 1.8 : 1.3}
              strokeDasharray="3 3"
              className="motion-reduce:animate-none"
            />
            <path
              d="M 134 26 C 148 26, 148 26, 168 26"
              fill="none"
              stroke="var(--gold-500)"
              strokeWidth={active ? 1.8 : 1.3}
              strokeDasharray="3 3"
              className="motion-reduce:animate-none"
            />
            {/* Vertical drop from OS Core into Chambers */}
            <path
              d="M 110 43 L 110 59"
              fill="none"
              stroke="var(--gold-500)"
              strokeWidth={active ? 1.8 : 1.3}
              strokeDasharray="2 2"
            />
            <circle cx="69" cy="26" r="2.2" fill="var(--gold-500)" className="animate-pulse motion-reduce:animate-none" />
            <circle cx="151" cy="26" r="2.2" fill="var(--gold-500)" className="animate-pulse motion-reduce:animate-none" />
            <circle cx="110" cy="52" r="2" fill="var(--gold-500)" className="animate-pulse motion-reduce:animate-none" />

            <rect x="2" y="13" width="50" height="26" rx="6" fill="var(--paper-0)" stroke="var(--line-200)" />
            <text x="27" y="24" textAnchor="middle" fontSize="6.8" fontFamily="monospace" fill="var(--ink-500)">
              SECOND
            </text>
            <text x="27" y="33" textAnchor="middle" fontSize="7.2" fontFamily="monospace" fontWeight="600" fill="var(--ink-950)">
              BRAIN
            </text>

            <rect
              x="86"
              y="9"
              width="48"
              height="34"
              rx="8"
              fill="var(--paper-0)"
              stroke="var(--gold-500)"
              strokeWidth={active ? 1.6 : 1.2}
            />
            <text x="110" y="24" textAnchor="middle" fontSize="7" fontFamily="monospace" fontWeight="700" fill="var(--ink-950)">
              OS CORE
            </text>
            <text x="110" y="34" textAnchor="middle" fontSize="6.4" fontFamily="monospace" fill="var(--gold-500)">
              SYNCED
            </text>

            <rect x="168" y="13" width="50" height="26" rx="6" fill="var(--paper-0)" stroke="var(--line-200)" />
            <text x="193" y="24" textAnchor="middle" fontSize="6.8" fontFamily="monospace" fill="var(--ink-500)">
              PUBLIC
            </text>
            <text x="193" y="33" textAnchor="middle" fontSize="7.2" fontFamily="monospace" fontWeight="600" fill="var(--ink-950)">
              e-GOV
            </text>
          </svg>

          {/* 3. Chamber plug-ins */}
          <div className="mb-1 text-center font-mono text-[8px] uppercase tracking-[0.14em] text-ink-500">
            Synced with Chambers
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1" aria-label="Blueprint Chamber connections">
            {template.chambers.map((ch) => (
              <span
                key={ch}
                className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[9px] transition-colors ${
                  active
                    ? "border-gold-500/60 bg-paper-0 text-ink-950"
                    : "border-line-200 bg-paper-0 text-ink-700"
                }`}
              >
                <span className="font-semibold text-gold-500">{ch}</span>
                <span>{CHAMBER_SHORT_LABELS[ch]}</span>
              </span>
            ))}
          </div>
        </div>

        {/* 4. Shared 6-workspace toolkit strip */}
        <div className="border-b border-line-100 px-3 py-2">
          <div className="mb-1 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.14em] text-ink-500">
            <span>6 workspaces</span>
            <span>Blueprint</span>
          </div>
          <div className="grid grid-cols-6 gap-1">
            {MINISTRY_OS_TOOLKIT.map((tool) => {
              const ToolIcon = TOOLKIT_ICONS[tool.icon];
              return (
                <span
                  key={tool.label}
                  title={`${tool.label}: ${tool.detail}`}
                  aria-label={tool.label}
                  className="flex h-6 items-center justify-center rounded border border-line-100 bg-paper-50 text-ink-700"
                >
                  <ToolIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              );
            })}
          </div>
        </div>

        {/* 5. Top automations */}
        <ul className="space-y-1.5 px-3 py-2.5 text-[11px] leading-snug text-ink-700">
          {template.services.slice(0, 2).map((service) => (
            <li key={service} className="flex items-start gap-1.5">
              <Cog className="mt-0.5 h-3 w-3 shrink-0 text-gold-500" aria-hidden="true" />
              <span className="line-clamp-2">{service}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 6. Footer actions */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-line-100 bg-paper-50/60 px-3 py-2">
        {deskHref ? (
          <>
            <a href={deskHref} className="btn-secondary px-2 py-1 font-mono text-[9.5px]">
              Open desk
            </a>
            {egovHref ? (
              <a href={egovHref} className="btn-ghost px-2 py-1 font-mono text-[9.5px] text-gold-500">
                e-Gov blueprint
              </a>
            ) : (
              <button
                type="button"
                onClick={onInspect}
                className="btn-ghost px-2 py-1 font-mono text-[9.5px]"
              >
                Schematic →
              </button>
            )}
          </>
        ) : (
          <button
            type="button"
            onClick={onInspect}
            className="btn-ghost w-full justify-between px-2 py-1 font-mono text-[9.5px]"
          >
            <span>Inspect OS schematic</span>
            <span aria-hidden="true">→</span>
          </button>
        )}
      </div>
    </article>
  );
}