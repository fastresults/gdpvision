import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CHAMBERS } from "@/lib/chambers";
import { SignatureRing } from "@/components/marketing/SignatureRing";
import { cn } from "@/lib/utils";
import { PRIVATE_FEEDS, PUBLIC_SOURCES, VAULT_DETAIL } from "./second-brain-tooltips";

/**
 * The Second Brain, fed. Public measuring bodies stream in from the left;
 * Chamber outputs and reports sit to the right of the brain; private national
 * data sits in the Vault on the far right with a two-way channel between the
 * Vault and the Chambers. Pure SVG + SMIL particles + CSS reveals
 * (see `.prs-*` in src/styles.css). Starts when scrolled into view.
 */

const W = 1680;
const H = 720;
const CY = H / 2;
const BRAIN_R = 152;
const BRAIN_CX = 592;
// The sovereign boundary sits on the Second Brain's left side.
const WALL_X = 406;

interface TooltipState {
  eyebrow: string;
  title: string;
  body: string;
  items?: string[];
  footer?: string;
  accentVar?: string;
  xPct: number;
  yPct: number;
  side: "left" | "right" | "top";
}

function curve(x1: number, y1: number, x2: number, y2: number) {
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

export function SecondBrainFeed({
  className,
  context = "present",
}: {
  className?: string;
  context?: "present" | "vault";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [tip, setTip] = useState<TooltipState | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => es.some((e) => e.isIntersecting) && (setOn(true), io.disconnect()),
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const pubY = (i: number) => 70 + (i * (H - 140)) / (PUBLIC_SOURCES.length - 1);
  const privY = (i: number) => 160 + (i * (H - 320)) / (PRIVATE_FEEDS.length - 1);
  const chamberY = (i: number) => 104 + i * 54;
  const pubDotX = 274;
  const brainLeft = BRAIN_CX - BRAIN_R - 8;
  const brainRight = BRAIN_CX + BRAIN_R + 8;
  const chamberDotX = 836;
  const chambersRight = 1168;
  const vaultX = 1296;
  const vaultW = 124;
  const vaultH = 228;
  const vaultY = CY - vaultH / 2;
  const privX = 1484;
  const channelMidX = (chambersRight + vaultX) / 2;
  const inPath = `M ${vaultX - 4} ${CY - 14} L ${chambersRight + 6} ${CY - 14}`;
  const outPath = `M ${chambersRight + 6} ${CY + 14} L ${vaultX - 4} ${CY + 14}`;

  return (
    <div
      ref={ref}
      className={cn("relative w-full", on && "is-on", className)}
      style={{ aspectRatio: `${W} / ${H}` }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label="Public measuring bodies feed the Second Brain from the left across the approved-findings boundary. To the right of the Second Brain sit the ten Chamber outputs and reports, connected by a two-way channel to the in-country Vault holding private national data."
      >
        <defs>
          <marker
            id="prs-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0L10 5L0 10z" fill="var(--ink-800)" />
          </marker>
        </defs>

        {/* Public streams */}
        {PUBLIC_SOURCES.map((source, i) => {
          const y = pubY(i);
          const d = curve(pubDotX, y, brainLeft, CY + (i - (PUBLIC_SOURCES.length - 1) / 2) * 13);
          const showTip = () =>
            setTip({
              eyebrow: source.area,
              title: source.fullName,
              body: `Feeds: ${source.chambers}`,
              items: source.datasets,
              xPct: ((pubDotX + 18) / W) * 100,
              yPct: (y / H) * 100,
              side: "right",
            });
          return (
            <g key={source.label} className="prs-rise" style={{ animationDelay: `${i * 90}ms` }}>
              <path d={d} fill="none" stroke="var(--line-200)" strokeWidth={1.25} />
              <path
                d={d}
                fill="none"
                stroke="var(--ink-400)"
                strokeWidth={1.25}
                className="prs-draw"
                style={{ animationDelay: `${300 + i * 90}ms` }}
              />
              {!reducedMotion && (
                <circle r={3.2} fill="var(--ink-800)">
                  <animateMotion
                    dur={`${5.5 + (i % 4) * 0.7}s`}
                    begin={`${1.2 + i * 0.35}s`}
                    repeatCount="indefinite"
                    path={d}
                  />
                </circle>
              )}
              <g
                className="cursor-help outline-none"
                tabIndex={0}
                role="button"
                aria-label={`${source.fullName}: ${source.area}`}
                onMouseEnter={showTip}
                onMouseLeave={() => setTip(null)}
                onFocus={showTip}
                onBlur={() => setTip(null)}
              >
                <rect x={16} y={y - 16} width={pubDotX - 6} height={32} fill="transparent" />
                <text
                  x={pubDotX - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="prs-label"
                  fill="var(--ink-700)"
                >
                  {source.label}
                </text>
                <circle cx={pubDotX} cy={y} r={3.8} fill="var(--ink-400)" />
              </g>
            </g>
          );
        })}

        {/* Chamber outputs and reports column (right of the Second Brain) */}
        <g className="prs-rise" style={{ animationDelay: "900ms" }}>
          <text
            x={chamberDotX}
            y={66}
            textAnchor="start"
            className="prs-label"
            fill="var(--ink-800)"
          >
            CHAMBER OUTPUTS AND REPORTS
          </text>
          {CHAMBERS.map((chamber, i) => {
            const y = chamberY(i);
            const startY = CY + (i - (CHAMBERS.length - 1) / 2) * 14;
            const d = curve(brainRight, startY, chamberDotX - 6, y);
            const showTip = () =>
              setTip({
                eyebrow: `Chamber ${chamber.index} · Output & Report`,
                title: chamber.title,
                body: chamber.outcome,
                items: chamber.bullets,
                footer: chamber.purpose,
                accentVar: chamber.accentVar,
                xPct: ((chamberDotX - 14) / W) * 100,
                yPct: (y / H) * 100,
                side: "left",
              });
            return (
              <g key={chamber.index}>
                <path d={d} fill="none" stroke="var(--line-200)" strokeWidth={1.2} />
                <path
                  d={d}
                  fill="none"
                  stroke={`var(${chamber.accentVar})`}
                  strokeWidth={1.3}
                  strokeOpacity={0.65}
                  className="prs-draw"
                  style={{ animationDelay: `${1000 + i * 70}ms` }}
                />
                <g
                  className="cursor-help outline-none"
                  tabIndex={0}
                  role="button"
                  aria-label={`Chamber ${chamber.index} ${chamber.title}: ${chamber.outcome}`}
                  onMouseEnter={showTip}
                  onMouseLeave={() => setTip(null)}
                  onFocus={showTip}
                  onBlur={() => setTip(null)}
                >
                  <rect x={chamberDotX - 10} y={y - 18} width={332} height={36} fill="transparent" />
                  <circle cx={chamberDotX} cy={y} r={4.5} fill={`var(${chamber.accentVar})`} />
                  <text
                    x={chamberDotX + 14}
                    y={y + 4}
                    textAnchor="start"
                    className="prs-label"
                    style={{ fontSize: "11.5px", letterSpacing: "0.09em" }}
                    fill="var(--ink-700)"
                  >
                    {chamber.index} {chamber.title}
                  </text>
                </g>
              </g>
            );
          })}
          {/* Collector spine linking the ten Chambers to the Vault channel */}
          <path
            d={`M ${chambersRight - 10} ${chamberY(0)} L ${chambersRight} ${chamberY(0)} L ${chambersRight} ${chamberY(CHAMBERS.length - 1)} L ${chambersRight - 10} ${chamberY(CHAMBERS.length - 1)}`}
            fill="none"
            stroke="var(--line-200)"
            strokeWidth={1.5}
          />
        </g>

        {/* Private streams into the Vault */}
        {PRIVATE_FEEDS.map((feed, i) => {
          const y = privY(i);
          const d = curve(
            privX,
            y,
            vaultX + vaultW,
            vaultY + 30 + (i * (vaultH - 60)) / (PRIVATE_FEEDS.length - 1),
          );
          const showTip = () =>
            setTip({
              eyebrow: feed.category,
              title: feed.label,
              body: feed.summary,
              footer: feed.custody,
              xPct: ((privX - 16) / W) * 100,
              yPct: (y / H) * 100,
              side: "left",
            });
          return (
            <g key={feed.label} className="prs-rise" style={{ animationDelay: `${600 + i * 110}ms` }}>
              <path d={d} fill="none" stroke="var(--line-200)" strokeWidth={1.25} />
              <path
                d={d}
                fill="none"
                stroke="var(--gold-500, #b98a2f)"
                strokeWidth={1.25}
                className="prs-draw"
                style={{ animationDelay: `${900 + i * 110}ms` }}
              />
              {!reducedMotion && (
                <circle r={3.2} fill="var(--gold-500, #b98a2f)">
                  <animateMotion
                    dur={`${4.5 + (i % 3) * 0.6}s`}
                    begin={`${2 + i * 0.4}s`}
                    repeatCount="indefinite"
                    path={d}
                  />
                </circle>
              )}
              <g
                className="cursor-help outline-none"
                tabIndex={0}
                role="button"
                aria-label={`${feed.label}: ${feed.summary}`}
                onMouseEnter={showTip}
                onMouseLeave={() => setTip(null)}
                onFocus={showTip}
                onBlur={() => setTip(null)}
              >
                <rect x={privX - 10} y={y - 18} width={196} height={36} fill="transparent" />
                <text
                  x={privX + 12}
                  y={y + 4}
                  textAnchor="start"
                  className="prs-label"
                  style={{ fontSize: "12px", letterSpacing: "0.11em" }}
                  fill="var(--ink-700)"
                >
                  {feed.label}
                </text>
                <circle cx={privX} cy={y} r={3.8} fill="var(--gold-500, #b98a2f)" />
              </g>
            </g>
          );
        })}

        {/* The Vault */}
        <g
          className="prs-rise cursor-pointer outline-none"
          style={{ animationDelay: "1400ms" }}
          tabIndex={0}
          role="link"
          aria-label={`${VAULT_DETAIL.title} — ${VAULT_DETAIL.summary}`}
          onMouseEnter={() =>
            setTip({
              eyebrow: VAULT_DETAIL.subtitle,
              title: VAULT_DETAIL.title,
              body: VAULT_DETAIL.summary,
              footer: VAULT_DETAIL.cta,
              xPct: ((vaultX - 16) / W) * 100,
              yPct: (CY / H) * 100,
              side: "left",
            })
          }
          onMouseLeave={() => setTip(null)}
          onFocus={() =>
            setTip({
              eyebrow: VAULT_DETAIL.subtitle,
              title: VAULT_DETAIL.title,
              body: VAULT_DETAIL.summary,
              footer: VAULT_DETAIL.cta,
              xPct: ((vaultX - 16) / W) * 100,
              yPct: (CY / H) * 100,
              side: "left",
            })
          }
          onBlur={() => setTip(null)}
        >
          <rect
            x={vaultX}
            y={vaultY}
            width={vaultW}
            height={vaultH}
            rx={10}
            fill="var(--paper-0)"
            stroke="var(--gold-500, #b98a2f)"
            strokeWidth={2}
          />
          {[0, 1, 2, 3].map((k) => (
            <rect
              key={k}
              x={vaultX + 22}
              y={vaultY + 40 + k * 46}
              width={vaultW - 44}
              height={22}
              rx={3}
              fill="none"
              stroke="var(--line-200)"
            />
          ))}
          <circle
            cx={vaultX + vaultW - 30}
            cy={vaultY + vaultH - 28}
            r={5}
            className="prs-light"
            fill="var(--gold-500, #b98a2f)"
          />
          <text
            x={vaultX + vaultW / 2}
            y={vaultY - 22}
            textAnchor="middle"
            className="prs-label"
            style={{ fontSize: "11.5px", letterSpacing: "0.11em" }}
            fill="var(--ink-700)"
          >
            THE VAULT · IN-COUNTRY
          </text>
          <text
            x={vaultX + vaultW / 2}
            y={vaultY + vaultH + 34}
            textAnchor="middle"
            className="prs-label"
            style={{ fontSize: "11px", letterSpacing: "0.1em" }}
            fill="var(--ink-500)"
          >
            GOVERNMENT-HELD HARDWARE
          </text>
        </g>

        {/* The sovereign wall — caption sits fully to the left of the dashed line */}
        <g className="prs-rise" style={{ animationDelay: "1700ms" }}>
          <text
            x={WALL_X - 14}
            y={22}
            textAnchor="end"
            className="prs-label"
            fill="var(--ink-800)"
          >
            APPROVED FINDINGS ONLY
          </text>
          <text
            x={WALL_X - 14}
            y={38}
            textAnchor="end"
            className="prs-label"
            style={{ fontSize: "11.5px" }}
            fill="var(--ink-500)"
          >
            TWO NAMED OFFICIALS
          </text>
          <line
            x1={WALL_X}
            y1={48}
            x2={WALL_X}
            y2={H - 40}
            stroke="var(--ink-800)"
            strokeWidth={3}
            strokeDasharray="14 10"
            className="prs-wall"
          />
          <text x={W - 24} y={H - 12} textAnchor="end" className="prs-label" fill="var(--ink-800)">
            SOVEREIGN BOUNDARY · PRIVATE ROWS NEVER CROSS
          </text>
        </g>

        {/* Two-way Vault channel: Data in (Vault → Chambers) and Reports back (Chambers → Vault) */}
        <g className="prs-rise" style={{ animationDelay: "2200ms" }}>
          <text
            x={channelMidX}
            y={CY - 28}
            textAnchor="middle"
            className="prs-label"
            style={{ fontSize: "10.5px", letterSpacing: "0.1em" }}
            fill="var(--ink-700)"
          >
            DATA IN
          </text>
          <path
            d={inPath}
            fill="none"
            stroke="var(--ink-800)"
            strokeWidth={2}
            markerEnd="url(#prs-arrow)"
          />
          {reducedMotion ? (
            <circle cx={channelMidX} cy={CY - 14} r={4} fill="var(--ink-950)" />
          ) : (
            <circle r={4} fill="var(--ink-950)">
              <animateMotion dur="3.2s" begin="2.6s" repeatCount="indefinite" path={inPath} />
            </circle>
          )}

          <path
            d={outPath}
            fill="none"
            stroke="var(--gold-500, #b98a2f)"
            strokeWidth={2}
            markerEnd="url(#prs-arrow)"
          />
          {reducedMotion ? (
            <circle cx={channelMidX} cy={CY + 14} r={4} fill="var(--gold-500, #b98a2f)" />
          ) : (
            <circle r={4} fill="var(--gold-500, #b98a2f)">
              <animateMotion dur="3.2s" begin="3.6s" repeatCount="indefinite" path={outPath} />
            </circle>
          )}
          <text
            x={channelMidX}
            y={CY + 38}
            textAnchor="middle"
            className="prs-label"
            style={{ fontSize: "10.5px", letterSpacing: "0.1em" }}
            fill="var(--ink-700)"
          >
            REPORTS BACK
          </text>
        </g>

        {/* Brain caption */}
        <g className="prs-rise" style={{ animationDelay: "2600ms" }}>
          <text x={24} y={H - 12} textAnchor="start" className="prs-label" fill="var(--ink-700)">
            THE SECOND BRAIN · EVERY FIGURE CARRIES SOURCE, METHOD, GRADE AND DATE
          </text>
        </g>
      </svg>

      {/* The brain itself: the National Signature ring with the constellation inside */}
      <div
        className="absolute"
        style={{
          left: `${((BRAIN_CX - BRAIN_R) / W) * 100}%`,
          top: `${((CY - BRAIN_R) / H) * 100}%`,
          width: `${((BRAIN_R * 2) / W) * 100}%`,
        }}
      >
        <div className="translate-y-1/4">
          <Link
            to="/record"
            aria-label="Open the Second Brain — National Record"
            className="block rounded-full transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-800"
            onMouseEnter={() =>
              setTip({
                eyebrow: "Sovereign Corpus · Live Record",
                title: "The Second Brain",
                body: "Joins global measuring-body feeds with approved national findings into one sourced, dated and graded record.",
                footer: "Click to open the National Record →",
                xPct: (BRAIN_CX / W) * 100,
                yPct: ((CY - BRAIN_R - 8) / H) * 100,
                side: "top",
              })
            }
            onMouseLeave={() => setTip(null)}
            onFocus={() =>
              setTip({
                eyebrow: "Sovereign Corpus · Live Record",
                title: "The Second Brain",
                body: "Joins global measuring-body feeds with approved national findings into one sourced, dated and graded record.",
                footer: "Click to open the National Record →",
                xPct: (BRAIN_CX / W) * 100,
                yPct: ((CY - BRAIN_R - 8) / H) * 100,
                side: "top",
              })
            }
            onBlur={() => setTip(null)}
          >
            <SignatureRing size={BRAIN_R * 2} animate showBrain className="prs-breathe" />
          </Link>
        </div>
      </div>

      {/* Overlay for The Vault AI data server */}
      {context === "vault" ? (
        <div
          role="region"
          tabIndex={0}
          aria-label="The Vault — In-Country AI Data Server (current page)"
          className="absolute rounded-lg ring-2 ring-gold-500/80 ring-offset-2 ring-offset-paper-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
          style={{
            left: `${(vaultX / W) * 100}%`,
            top: `${(vaultY / H) * 100}%`,
            width: `${(vaultW / W) * 100}%`,
            height: `${(vaultH / H) * 100}%`,
          }}
          onMouseEnter={() =>
            setTip({
              eyebrow: VAULT_DETAIL.subtitle,
              title: VAULT_DETAIL.title,
              body: VAULT_DETAIL.summary,
              footer: "You are here — Sovereign Vault",
              xPct: ((vaultX - 16) / W) * 100,
              yPct: (CY / H) * 100,
              side: "left",
            })
          }
          onMouseLeave={() => setTip(null)}
          onFocus={() =>
            setTip({
              eyebrow: VAULT_DETAIL.subtitle,
              title: VAULT_DETAIL.title,
              body: VAULT_DETAIL.summary,
              footer: "You are here — Sovereign Vault",
              xPct: ((vaultX - 16) / W) * 100,
              yPct: (CY / H) * 100,
              side: "left",
            })
          }
          onBlur={() => setTip(null)}
        >
          <span className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gold-500 px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-ink-950 shadow-sm">
            You are here
          </span>
        </div>
      ) : (
        <Link
          to="/vault"
          aria-label="Open The Vault — In-Country AI Data Server"
          className="absolute rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
          style={{
            left: `${(vaultX / W) * 100}%`,
            top: `${(vaultY / H) * 100}%`,
            width: `${(vaultW / W) * 100}%`,
            height: `${(vaultH / H) * 100}%`,
          }}
          onMouseEnter={() =>
            setTip({
              eyebrow: VAULT_DETAIL.subtitle,
              title: VAULT_DETAIL.title,
              body: VAULT_DETAIL.summary,
              footer: VAULT_DETAIL.cta,
              xPct: ((vaultX - 16) / W) * 100,
              yPct: (CY / H) * 100,
              side: "left",
            })
          }
          onMouseLeave={() => setTip(null)}
          onFocus={() =>
            setTip({
              eyebrow: VAULT_DETAIL.subtitle,
              title: VAULT_DETAIL.title,
              body: VAULT_DETAIL.summary,
              footer: VAULT_DETAIL.cta,
              xPct: ((vaultX - 16) / W) * 100,
              yPct: (CY / H) * 100,
              side: "left",
            })
          }
          onBlur={() => setTip(null)}
        />
      )}

      {/* Floating data-detail tooltip */}
      {tip && (
        <div
          role="tooltip"
          className={cn(
            "pointer-events-none absolute z-30 w-72 rounded-md border border-line-200 bg-paper-0 p-3.5 text-left shadow-lg",
            tip.side === "right" && "-translate-y-1/2",
            tip.side === "left" && "-translate-x-full -translate-y-1/2",
            tip.side === "top" && "-translate-x-1/2 -translate-y-full",
          )}
          style={{
            left: `${tip.xPct}%`,
            top: `${Math.min(Math.max(tip.yPct, 14), 86)}%`,
          }}
        >
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
            {tip.accentVar && (
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: `var(${tip.accentVar})` }}
              />
            )}
            <span>{tip.eyebrow}</span>
          </div>
          <div className="mt-1 font-display text-sm font-medium text-ink-950">{tip.title}</div>
          <p className="mt-1 text-xs leading-relaxed text-ink-700">{tip.body}</p>
          {tip.items && tip.items.length > 0 && (
            <ul className="mt-2 space-y-1 border-t border-line-100 pt-2 text-[11px] leading-snug text-ink-600">
              {tip.items.map((item) => (
                <li key={item} className="flex gap-1.5">
                  <span className="text-ink-400">·</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
          {tip.footer && (
            <div className="mt-2 border-t border-line-100 pt-1.5 text-[11px] font-medium text-ink-600">
              {tip.footer}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
