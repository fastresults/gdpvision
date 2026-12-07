import { useState, type CSSProperties } from "react";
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
  index?: number;
  inView?: boolean;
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
  index = 0,
  inView = true,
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
  const indexStyle = { "--os-index": index } as CSSProperties;

  return (
    <article
      data-portfolio-card={cardKey}
      data-tour-anchor={tourAnchor}
      data-os-paused={inView ? "false" : "true"}
      style={indexStyle}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      className={`os-tile-enter group flex flex-col justify-between overflow-hidden rounded-xl border bg-paper-0 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_4px_12px_rgba(15,23,42,0.03)] transition-[transform,border-color,box-shadow] duration-200 motion-reduce:transition-colors ${
        active
          ? "-translate-y-0.5 border-gold-500 shadow-[0_4px_12px_rgba(15,23,42,0.06),0_10px_24px_rgba(196,154,60,0.12)] motion-reduce:translate-y-0"
          : "border-line-200"
      }`}
    >
      <div>
        {/* 1. OS header band */}
        <div className="px-3.5 pt-3.5 pb-3">
          <div className="flex items-start justify-between gap-2">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gold-500/45 bg-paper-100/90 text-ink-950 ring-1 ring-inset ring-gold-500/15 transition-colors group-hover:border-gold-500 group-hover:bg-paper-0"
            >
              <PortfolioIcon className="h-5 w-5 text-ink-950 transition-colors group-hover:text-gold-500" />
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 pt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-600">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  statusHighlight ? "bg-gold-500" : "bg-ink-300"
                }`}
              />
              <span>{statusLabel}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={onInspect}
            className="mt-2.5 block w-full truncate text-left font-serif text-[16.5px] font-bold leading-tight text-ink-950 transition-colors hover:text-gold-500 group-hover:text-gold-500"
          >
            {template.systemName}
          </button>
          <div className="mt-1 line-clamp-2 min-h-[2.45em] text-[11.5px] leading-snug text-ink-700">
            {ministryTitle}
          </div>
          <p
            className={`mt-0.5 truncate text-[10.5px] leading-snug ${
              subtitleMuted ? "italic text-ink-500" : "text-ink-500"
            }`}
          >
            {subtitle}
          </p>
        </div>

        {/* 2. Mini wiring circuit: Second Brain ⇄ OS Core ⇄ e-Gov + Chambers sync */}
        <div className="border-y border-line-100 bg-paper-50/90 px-3 py-2.5">
          <svg
            viewBox="0 0 220 62"
            role="img"
            aria-label={`Continuous synchronization between Second Brain, ${template.systemName}, Chambers, and e-government`}
            className="prs-ministry-circuit h-[60px] w-full overflow-visible"
          >
            {/* Return sync arc: e-Gov back to Second Brain */}
            <path
              d="M 193 13 C 193 3, 27 3, 27 13"
              fill="none"
              stroke="var(--gold-500)"
              strokeOpacity={active ? 0.7 : 0.38}
              strokeWidth="1"
              strokeDasharray="2 3"
            />
            {/* Main horizontal bus: Second Brain ⇄ OS Core ⇄ e-Gov */}
            <path
              d="M 52 26 L 86 26"
              fill="none"
              stroke="var(--gold-500)"
              strokeWidth={active ? 1.8 : 1.3}
              strokeDasharray="3 3"
              className="os-anim-dash"
            />
            <path
              d="M 134 26 L 168 26"
              fill="none"
              stroke="var(--gold-500)"
              strokeWidth={active ? 1.8 : 1.3}
              strokeDasharray="3 3"
              className="os-anim-dash"
            />
            {/* Vertical drop from OS Core into Chambers */}
            <path
              d="M 110 43 L 110 59"
              fill="none"
              stroke="var(--gold-500)"
              strokeWidth={active ? 1.8 : 1.3}
              strokeDasharray="2 2"
              className="os-anim-dash"
            />
            {/* Traveling gold data pulse along bus + return arc */}
            <circle r="2.5" fill="var(--gold-500)" className="os-anim-pulse" />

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
              strokeWidth={active ? 1.7 : 1.25}
              className="os-anim-breathe"
            />
            <text x="110" y="24" textAnchor="middle" fontSize="7" fontFamily="monospace" fontWeight="700" fill="var(--ink-950)">
              OS CORE
            </text>
            <circle cx="95.5" cy="31.8" r="1.7" fill="var(--gold-500)" className="os-anim-live" />
            <text x="112" y="34" textAnchor="middle" fontSize="6.2" fontFamily="monospace" fill="var(--gold-500)">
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
          <div className="mb-1.5 text-center font-mono text-[8px] uppercase tracking-[0.14em] text-ink-500">
            Synced with Chambers
          </div>
          <div
            className="flex min-h-[44px] flex-wrap content-start items-center justify-center gap-1"
            aria-label="Blueprint Chamber connections"
          >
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
        <div className="border-b border-line-100 px-3.5 py-2.5">
          <div className="mb-1.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-ink-500">
            6 workspaces
          </div>
          <div className="prs-ministry-toolkit grid grid-cols-6 gap-1">
            {MINISTRY_OS_TOOLKIT.map((tool, toolIdx) => {
              const ToolIcon = TOOLKIT_ICONS[tool.icon];
              return (
                <span
                  key={tool.label}
                  title={`${tool.label}: ${tool.detail}`}
                  aria-label={tool.label}
                  style={{ transitionDelay: `${toolIdx * 28}ms` }}
                  className="flex h-6 items-center justify-center rounded border border-line-100 bg-paper-50 text-ink-700 transition-[transform,border-color,color] duration-150 group-hover:-translate-y-0.5 group-hover:border-gold-500/40 group-hover:text-ink-950 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
                >
                  <ToolIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="prs-ministry-toolkit-label hidden">{tool.label}</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* 5. Top automations */}
        <ul className="min-h-[68px] space-y-1.5 px-3.5 py-2.5 text-[11px] leading-snug text-ink-700">
          {template.services.slice(0, 2).map((service) => (
            <li key={service} className="flex items-start gap-1.5">
              <Cog
                className="mt-0.5 h-3 w-3 shrink-0 text-gold-500 transition-transform duration-300 group-hover:rotate-90 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                aria-hidden="true"
              />
              <span className="line-clamp-2">{service}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 6. Footer actions */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-line-100 bg-paper-50/70 px-3.5 py-2.5">
        {deskHref ? (
          <>
            <a href={deskHref} className="btn-secondary px-2.5 py-1 font-mono text-[9.5px]">
              Open desk
            </a>
            {egovHref ? (
              <a href={egovHref} className="btn-ghost px-2 py-1 font-mono text-[9.5px] text-gold-500">
                e-Gov blueprint →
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