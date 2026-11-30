import { useEffect, useRef, useState } from "react";
import { MEASURING_BODIES } from "@/lib/marketing/global-indexes";
import { CHAMBERS } from "@/lib/chambers";
import { SignatureRing } from "@/components/marketing/SignatureRing";
import { cn } from "@/lib/utils";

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

const PUBLIC = [...MEASURING_BODIES.map((b) => b.short), "ECCB", "National statistics offices"];

const PRIVATE = [
  "VAT receipts",
  "Customs manifests",
  "Arrivals, by carrier",
  "Ministry records",
  "Payroll and licences",
  "Cabinet papers",
];

function curve(x1: number, y1: number, x2: number, y2: number) {
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

export function SecondBrainFeed({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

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

  const pubY = (i: number) => 70 + (i * (H - 140)) / (PUBLIC.length - 1);
  const privY = (i: number) => 160 + (i * (H - 320)) / (PRIVATE.length - 1);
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
        {PUBLIC.map((name, i) => {
          const y = pubY(i);
          const d = curve(pubDotX, y, brainLeft, CY + (i - (PUBLIC.length - 1) / 2) * 13);
          return (
            <g key={name} className="prs-rise" style={{ animationDelay: `${i * 90}ms` }}>
              <text
                x={pubDotX - 10}
                y={y + 4}
                textAnchor="end"
                className="prs-label"
                fill="var(--ink-700)"
              >
                {name}
              </text>
              <circle cx={pubDotX} cy={y} r={3.8} fill="var(--ink-400)" />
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
        {PRIVATE.map((name, i) => {
          const y = privY(i);
          const d = curve(
            privX,
            y,
            vaultX + vaultW,
            vaultY + 30 + (i * (vaultH - 60)) / (PRIVATE.length - 1),
          );
          return (
            <g key={name} className="prs-rise" style={{ animationDelay: `${600 + i * 110}ms` }}>
              <text
                x={privX + 12}
                y={y + 4}
                textAnchor="start"
                className="prs-label"
                style={{ fontSize: "12px", letterSpacing: "0.11em" }}
                fill="var(--ink-700)"
              >
                {name}
              </text>
              <circle cx={privX} cy={y} r={3.8} fill="var(--gold-500, #b98a2f)" />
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
            </g>
          );
        })}

        {/* The Vault */}
        <g className="prs-rise" style={{ animationDelay: "1400ms" }}>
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
        className="pointer-events-none absolute"
        style={{
          left: `${((BRAIN_CX - BRAIN_R) / W) * 100}%`,
          top: `${((CY - BRAIN_R) / H) * 100}%`,
          width: `${((BRAIN_R * 2) / W) * 100}%`,
        }}
      >
        <div className="translate-y-1/4">
          <SignatureRing size={BRAIN_R * 2} animate showBrain className="prs-breathe" />
        </div>
      </div>
    </div>
  );
}
