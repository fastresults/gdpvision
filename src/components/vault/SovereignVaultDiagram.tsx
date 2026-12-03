import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CHAMBERS } from "@/lib/chambers";
import { SignatureRing } from "@/components/marketing/SignatureRing";
import {
  PRIVATE_FEEDS,
  PUBLIC_SOURCES,
} from "@/components/present/second-brain-tooltips";
import { cn } from "@/lib/utils";

export type VaultTourStepId =
  | "promise"
  | "sources"
  | "firewall"
  | "private"
  | "brain"
  | "chambers"
  | "gate";

const W = 1600;
const H = 760;
const FW_X = 344;
const FW_Y = 24;
const FW_W = 952;
const FW_H = 712;
const FW_RIGHT = FW_X + FW_W; // 1296
const BRAIN_CX = 812;
const BRAIN_CY = 394;
const BRAIN_R = 104;

interface TooltipState {
  eyebrow: string;
  title: string;
  body: string;
  items?: string[];
  footer?: string;
  xPct: number;
  yPct: number;
  side: "left" | "right" | "top";
}

const APPROVED_RELEASES = [
  {
    title: "Cleared public reports",
    sub: "Aggregated national indicators",
    y: 236,
    body: "Aggregated, privacy-checked findings approved by the data custodian and a second named official for public or regional reporting.",
    footer: "Underlying ministry rows never leave the server",
  },
  {
    title: "Investor-ready summaries",
    sub: "Verified briefs & bankable evidence",
    y: 350,
    body: "Approved economic summaries and project evidence cleared for lenders, development partners and investors — with full source provenance.",
    footer: "Two-official sign-off recorded in the audit log",
  },
];

function curve(x1: number, y1: number, x2: number, y2: number) {
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

export function SovereignVaultDiagram({
  className,
  activeStep = null,
}: {
  className?: string;
  activeStep?: VaultTourStepId | null;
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
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const animate = on && !reducedMotion;
  const pubY = (i: number) => 112 + (i * 584) / (PUBLIC_SOURCES.length - 1);
  const privY = (i: number) => 170 + (i * 450) / (PRIVATE_FEEDS.length - 1);
  const chamberY = (i: number) => 148 + i * 54;

  const groupOpacity = (group: VaultTourStepId | "blocked" | "approved") => {
    if (!activeStep || activeStep === "promise") return 1;
    if (activeStep === group) return 1;
    if (activeStep === "gate" && (group === "blocked" || group === "approved")) return 1;
    if (group === "firewall") return 0.45;
    return 0.25;
  };
  const firewallGlow = activeStep === "promise" || activeStep === "firewall";

  return (
    <div
      ref={ref}
      className={cn("relative w-full select-none", on && "is-on", className)}
      style={{ aspectRatio: `${W} / ${H}` }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label="Public global sources stream one-way into the Sovereign Firewall. Inside the government-held Vault server sit private sovereign data, the Second Brain and local AI running all calculations on premises, and Chamber 01 to 10 internal outputs. On the right wall, a locked release gate requires two named officials to approve findings before cleared reports exit; raw rows, models and methods are blocked."
      >
        <defs>
          <marker
            id="vault-arrow-gold"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M0 0L10 5L0 10z" fill="var(--gold-500)" />
          </marker>
        </defs>

        {/* ZONE 2: SOVEREIGN FIREWALL PERIMETER */}
        <g
          id="vault-group-firewall"
          style={{ opacity: groupOpacity("firewall"), transition: "opacity 400ms ease" }}
        >
          <rect
            x={FW_X}
            y={FW_Y}
            width={FW_W}
            height={FW_H}
            rx={16}
            fill="var(--paper-0)"
            stroke={firewallGlow ? "var(--gold-500)" : "var(--ink-950)"}
            strokeWidth={firewallGlow ? 3.4 : 2.2}
          />
          <rect
            x={FW_X + 7}
            y={FW_Y + 7}
            width={FW_W - 14}
            height={FW_H - 14}
            rx={11}
            fill="none"
            stroke="var(--gold-500)"
            strokeWidth={firewallGlow ? 1.8 : 1.2}
            strokeDasharray="6 6"
          />

          {/* Firewall header bar */}
          <g>
            <rect x={FW_X + 24} y={FW_Y + 20} width={16} height={13} rx={2.5} fill="none" stroke="var(--gold-500)" strokeWidth={1.6} />
            <path d={`M ${FW_X + 27.5} ${FW_Y + 20} v -3.5 a 4.5 4.5 0 0 1 9 0 v 3.5`} fill="none" stroke="var(--gold-500)" strokeWidth={1.6} />
            <text x={FW_X + 50} y={FW_Y + 31} fill="var(--ink-950)" fontSize="12.5" fontWeight="600" fontFamily="var(--font-mono)" letterSpacing="0.14em">
              SOVEREIGN FIREWALL · GOVERNMENT-HELD VAULT SERVER
            </text>
            <rect x={FW_RIGHT - 282} y={FW_Y + 14} width={258} height={26} rx={13} fill="var(--paper-50)" stroke="var(--line-200)" strokeWidth={1} />
            <text x={FW_RIGHT - 153} y={FW_Y + 31} textAnchor="middle" fill="var(--ink-700)" fontSize="10.5" fontFamily="var(--font-mono)" letterSpacing="0.12em">
              ON-PREMISES · ZERO EXTERNAL ACCESS
            </text>
            <line x1={FW_X + 24} y1={FW_Y + 52} x2={FW_RIGHT - 24} y2={FW_Y + 52} stroke="var(--line-200)" strokeWidth={1} />
          </g>
        </g>

        {/* ZONE 1: OUTSIDE — PUBLIC GLOBAL SOURCES & INBOUND STREAMS */}
        <g
          id="vault-group-sources"
          style={{ opacity: groupOpacity("sources"), transition: "opacity 400ms ease" }}
        >
          <text x={24} y={44} fill="var(--ink-500)" fontSize="11" fontFamily="var(--font-mono)" letterSpacing="0.16em">
            OUTSIDE · PUBLIC SOURCES
          </text>
          <text x={24} y={64} fill="var(--ink-700)" fontSize="12.5" fontFamily="var(--font-sans)">
            Inbound only · nothing flows back
          </text>

          {PUBLIC_SOURCES.map((source, i) => {
          const y = pubY(i);
          const targetY = BRAIN_CY + (i - (PUBLIC_SOURCES.length - 1) / 2) * 14;
          const d = curve(278, y, BRAIN_CX - BRAIN_R - 14, targetY);
          const showTip = () =>
            setTip({
              eyebrow: "Public global source · Inbound only",
              title: source.fullName,
              body: source.area,
              items: source.datasets,
              footer: `Feeds ${source.chambers} · never receives private data`,
              xPct: (286 / W) * 100,
              yPct: (y / H) * 100,
              side: "right",
            });
          return (
            <g
              key={source.label}
              tabIndex={0}
              role="button"
              aria-label={`${source.fullName} — inbound public source`}
              className="cursor-pointer outline-none"
              onMouseEnter={showTip}
              onMouseLeave={() => setTip(null)}
              onFocus={showTip}
              onBlur={() => setTip(null)}
            >
              <path
                d={d}
                fill="none"
                stroke={activeStep === "sources" ? "var(--gold-500)" : "var(--line-200)"}
                strokeWidth={activeStep === "sources" ? 1.8 : 1.25}
              />
              {animate && (
                <circle r={activeStep === "sources" ? 3.2 : 2.6} fill={activeStep === "sources" ? "var(--gold-500)" : "var(--ink-700)"}>
                  <animateMotion dur={`${4.4 + (i % 4) * 0.55}s`} repeatCount="indefinite" begin={`${(i * 0.35).toFixed(2)}s`} path={d} />
                </circle>
              )}
              <circle cx={278} cy={y} r={3.5} fill="var(--ink-700)" />
              <text x={264} y={y + 4.5} textAnchor="end" fill="var(--ink-950)" fontSize="13.5" fontFamily="var(--font-sans)">
                {source.label}
              </text>
            </g>
          );
        })}

        {/* Inbound badge on left firewall edge */}
        <g>
          <rect x={FW_X - 52} y={72} width={84} height={22} rx={11} fill="var(--paper-0)" stroke="var(--ink-700)" strokeWidth={1.1} />
          <text x={FW_X - 10} y={86.5} textAnchor="middle" fill="var(--ink-950)" fontSize="9.5" fontFamily="var(--font-mono)" letterSpacing="0.1em">
            INBOUND →
          </text>
        </g>
        </g>

        {/* INSIDE COLUMN 1: PRIVATE SOVEREIGN DATA */}
        <g
          id="vault-group-private"
          style={{ opacity: groupOpacity("private"), transition: "opacity 400ms ease" }}
        >
        <text x={372} y={108} fill="var(--ink-500)" fontSize="10.5" fontFamily="var(--font-mono)" letterSpacing="0.15em">
          PRIVATE SOVEREIGN DATA
        </text>
        <text x={372} y={126} fill="var(--ink-700)" fontSize="12" fontFamily="var(--font-sans)">
          Held inside firewall · never leaves
        </text>

        {PRIVATE_FEEDS.map((feed, i) => {
          const y = privY(i);
          const cardH = 54;
          const cardY = y - cardH / 2;
          const d = curve(608, y, BRAIN_CX - BRAIN_R - 14, BRAIN_CY + (i - 2.5) * 26);
          const showTip = () =>
            setTip({
              eyebrow: `Private sovereign record · ${feed.category}`,
              title: feed.label,
              body: feed.summary,
              footer: feed.custody,
              xPct: (612 / W) * 100,
              yPct: (y / H) * 100,
              side: "right",
            });
          return (
            <g
              key={feed.label}
              tabIndex={0}
              role="button"
              aria-label={`${feed.label} — private sovereign data`}
              className="cursor-pointer outline-none"
              onMouseEnter={showTip}
              onMouseLeave={() => setTip(null)}
              onFocus={showTip}
              onBlur={() => setTip(null)}
            >
              <path d={d} fill="none" stroke="var(--gold-500)" strokeOpacity={0.55} strokeWidth={1.4} markerEnd="url(#vault-arrow-gold)" />
              {animate && (
                <circle r={2.8} fill="var(--gold-500)">
                  <animateMotion dur={`${3.4 + (i % 3) * 0.5}s`} repeatCount="indefinite" begin={`${(i * 0.45).toFixed(2)}s`} path={d} />
                </circle>
              )}
              <rect x={372} y={cardY} width={236} height={cardH} rx={8} fill="var(--paper-50)" stroke="var(--line-200)" strokeWidth={1.2} />
              <circle cx={388} cy={y} r={3.5} fill="var(--gold-500)" />
              <text x={402} y={y - 3} fill="var(--ink-950)" fontSize="13.5" fontWeight="500" fontFamily="var(--font-sans)">
                {feed.label}
              </text>
              <text x={402} y={y + 14} fill="var(--ink-500)" fontSize="10.5" fontFamily="var(--font-mono)">
                {feed.category.split(" · ")[0]}
              </text>
            </g>
          );
        })}
        </g>

        {/* INSIDE COLUMN 2: SECOND BRAIN & LOCAL AI */}
        <g
          id="vault-group-brain"
          style={{ opacity: groupOpacity("brain"), transition: "opacity 400ms ease" }}
        >
          <rect
            x={BRAIN_CX - BRAIN_R - 22}
            y={BRAIN_CY - BRAIN_R - 86}
            width={(BRAIN_R + 22) * 2}
            height={(BRAIN_R + 22) * 2 + 134}
            rx={14}
            fill="var(--paper-50)"
            stroke={activeStep === "brain" ? "var(--gold-500)" : "var(--ink-700)"}
            strokeWidth={activeStep === "brain" ? 2.4 : 1.3}
          />
          <text x={BRAIN_CX} y={BRAIN_CY - BRAIN_R - 58} textAnchor="middle" fill="var(--ink-950)" fontSize="11.5" fontWeight="600" fontFamily="var(--font-mono)" letterSpacing="0.14em">
            SECOND BRAIN &amp; LOCAL AI
          </text>
          <text x={BRAIN_CX} y={BRAIN_CY - BRAIN_R - 40} textAnchor="middle" fill="var(--ink-500)" fontSize="11" fontFamily="var(--font-sans)">
            Resides on government server
          </text>
          <text x={BRAIN_CX} y={BRAIN_CY + BRAIN_R + 30} textAnchor="middle" fill="var(--ink-800)" fontSize="11.5" fontFamily="var(--font-sans)">
            All calculations, models &amp; methods
          </text>
          <text x={BRAIN_CX} y={BRAIN_CY + BRAIN_R + 48} textAnchor="middle" fill="var(--ink-500)" fontSize="10.5" fontFamily="var(--font-mono)" letterSpacing="0.08em">
            RUN LOCALLY · NEVER EXPORTED
          </text>
        </g>

        {/* INSIDE COLUMN 3: CHAMBER 01-10 OUTPUTS & INTERNAL REPORTS */}
        <g
          id="vault-group-chambers"
          style={{ opacity: groupOpacity("chambers"), transition: "opacity 400ms ease" }}
        >
        <text x={972} y={108} fill="var(--ink-500)" fontSize="10.5" fontFamily="var(--font-mono)" letterSpacing="0.15em">
          CHAMBER 01–10 OUTPUTS
        </text>
        <text x={972} y={126} fill="var(--ink-700)" fontSize="12" fontFamily="var(--font-sans)">
          Internal reports for Cabinet &amp; ministries
        </text>

        {CHAMBERS.map((ch, i) => {
          const y = chamberY(i);
          const d = curve(BRAIN_CX + BRAIN_R + 14, BRAIN_CY + (i - 4.5) * 16, 972, y);
          const showTip = () =>
            setTip({
              eyebrow: `Chamber ${ch.index} · Internal government output`,
              title: ch.title,
              body: ch.outcome,
              footer: "Generated inside the Sovereign Firewall for Cabinet and ministries",
              xPct: (964 / W) * 100,
              yPct: (y / H) * 100,
              side: "left",
            });
          return (
            <g
              key={ch.index}
              tabIndex={0}
              role="button"
              aria-label={`Chamber ${ch.index} ${ch.title}`}
              className="cursor-pointer outline-none"
              onMouseEnter={showTip}
              onMouseLeave={() => setTip(null)}
              onFocus={showTip}
              onBlur={() => setTip(null)}
            >
              <path d={d} fill="none" stroke="var(--line-200)" strokeWidth={1.25} />
              {animate && (
                <circle r={2.4} fill="var(--ink-700)">
                  <animateMotion dur={`${3.8 + (i % 4) * 0.45}s`} repeatCount="indefinite" begin={`${(i * 0.3).toFixed(2)}s`} path={d} />
                </circle>
              )}
              <rect x={972} y={y - 19} width={236} height={38} rx={6} fill="var(--paper-50)" stroke="var(--line-200)" strokeWidth={1} />
              <circle cx={985} cy={y} r={3.2} fill={`var(${ch.accentVar})`} />
              <text x={996} y={y + 4.5} fill="var(--ink-500)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="600">
                {ch.index}
              </text>
              <text x={1018} y={y + 4.5} fill="var(--ink-950)" fontSize="11.5" fontFamily="var(--font-sans)">
                {ch.title}
              </text>
            </g>
          );
        })}
        </g>

        {/* OUTBOUND CONNECTOR THROUGH RELEASE GATE */}
        <g
          id="vault-group-gate"
          style={{ opacity: groupOpacity("gate"), transition: "opacity 400ms ease" }}
        >
        <path d={`M 1208 320 L ${FW_RIGHT + 62} 320`} fill="none" stroke="var(--gold-500)" strokeWidth={2} markerEnd="url(#vault-arrow-gold)" />
        <path d={curve(FW_RIGHT + 62, 320, 1372, 268)} fill="none" stroke="var(--gold-500)" strokeWidth={1.6} markerEnd="url(#vault-arrow-gold)" />
        <path d={curve(FW_RIGHT + 62, 320, 1372, 382)} fill="none" stroke="var(--gold-500)" strokeWidth={1.6} markerEnd="url(#vault-arrow-gold)" />

        {/* RELEASE GATE BADGE ON RIGHT FIREWALL WALL */}
        <g
          tabIndex={0}
          role="button"
          aria-label="Outbound release gate — two named officials, approved findings only"
          className="cursor-pointer outline-none"
          onMouseEnter={() =>
            setTip({
              eyebrow: "Outbound security gate",
              title: "Two named officials · Approved findings only",
              body: "No finding leaves government premises without privacy checks and formal sign-off from the data custodian and a second named official.",
              footer: "Every approval and release is written to a tamper-resistant audit log",
              xPct: ((FW_RIGHT - 16) / W) * 100,
              yPct: (320 / H) * 100,
              side: "left",
            })
          }
          onMouseLeave={() => setTip(null)}
          onFocus={() =>
            setTip({
              eyebrow: "Outbound security gate",
              title: "Two named officials · Approved findings only",
              body: "No finding leaves government premises without privacy checks and formal sign-off from the data custodian and a second named official.",
              footer: "Every approval and release is written to a tamper-resistant audit log",
              xPct: ((FW_RIGHT - 16) / W) * 100,
              yPct: (320 / H) * 100,
              side: "left",
            })
          }
          onBlur={() => setTip(null)}
        >
          <rect x={FW_RIGHT - 68} y={272} width={136} height={96} rx={10} fill="var(--paper-0)" stroke="var(--gold-500)" strokeWidth={2} />
          <text x={FW_RIGHT} y={297} textAnchor="middle" fill="var(--gold-500)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)" letterSpacing="0.12em">
            RELEASE GATE
          </text>
          <text x={FW_RIGHT} y={318} textAnchor="middle" fill="var(--ink-950)" fontSize="12" fontWeight="600" fontFamily="var(--font-sans)">
            Two named officials
          </text>
          <text x={FW_RIGHT} y={337} textAnchor="middle" fill="var(--ink-700)" fontSize="11.5" fontFamily="var(--font-sans)">
            Approved findings
          </text>
          <text x={FW_RIGHT} y={353} textAnchor="middle" fill="var(--ink-700)" fontSize="11.5" fontFamily="var(--font-sans)">
            only
          </text>
        </g>
        </g>

        {/* BLOCKED INDICATOR ON RIGHT FIREWALL WALL */}
        <g
          id="vault-group-blocked"
          style={{ opacity: groupOpacity("blocked"), transition: "opacity 400ms ease" }}
          tabIndex={0}
          role="button"
          aria-label="Blocked at firewall — raw rows, models and methods never exit"
          className="cursor-pointer outline-none"
          onMouseEnter={() =>
            setTip({
              eyebrow: "Blocked at perimeter",
              title: "Raw records, models & methods stay inside",
              body: "Underlying ministry rows, taxpayer or passenger records, and local AI calculations cannot cross the Sovereign Firewall.",
              footer: "Government retains full custody of hardware and encryption keys",
              xPct: ((FW_RIGHT - 16) / W) * 100,
              yPct: (520 / H) * 100,
              side: "left",
            })
          }
          onMouseLeave={() => setTip(null)}
          onFocus={() =>
            setTip({
              eyebrow: "Blocked at perimeter",
              title: "Raw records, models & methods stay inside",
              body: "Underlying ministry rows, taxpayer or passenger records, and local AI calculations cannot cross the Sovereign Firewall.",
              footer: "Government retains full custody of hardware and encryption keys",
              xPct: ((FW_RIGHT - 16) / W) * 100,
              yPct: (520 / H) * 100,
              side: "left",
            })
          }
          onBlur={() => setTip(null)}
        >
          <rect x={FW_RIGHT - 68} y={482} width={136} height={76} rx={10} fill="var(--paper-50)" stroke="var(--ink-950)" strokeWidth={1.6} strokeDasharray="4 3" />
          <text x={FW_RIGHT} y={507} textAnchor="middle" fill="var(--ink-950)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)" letterSpacing="0.12em">
            × BLOCKED
          </text>
          <text x={FW_RIGHT} y={527} textAnchor="middle" fill="var(--ink-700)" fontSize="11.5" fontFamily="var(--font-sans)">
            Raw rows, models
          </text>
          <text x={FW_RIGHT} y={544} textAnchor="middle" fill="var(--ink-700)" fontSize="11.5" fontFamily="var(--font-sans)">
            &amp; methods
          </text>
        </g>

        {/* ZONE 3: OUTSIDE RIGHT — APPROVED RELEASES */}
        <g
          id="vault-group-approved"
          style={{ opacity: groupOpacity("approved"), transition: "opacity 400ms ease" }}
        >
        <text x={1372} y={44} fill="var(--ink-500)" fontSize="11" fontFamily="var(--font-mono)" letterSpacing="0.16em">
          OUTSIDE · APPROVED ONLY
        </text>
        <text x={1372} y={64} fill="var(--ink-700)" fontSize="12.5" fontFamily="var(--font-sans)">
          Cleared external outputs
        </text>

        {APPROVED_RELEASES.map((rel) => {
          const showTip = () =>
            setTip({
              eyebrow: "Approved external release",
              title: rel.title,
              body: rel.body,
              footer: rel.footer,
              xPct: (1354 / W) * 100,
              yPct: ((rel.y + 34) / H) * 100,
              side: "left",
            });
          return (
            <g
              key={rel.title}
              tabIndex={0}
              role="button"
              aria-label={rel.title}
              className="cursor-pointer outline-none"
              onMouseEnter={showTip}
              onMouseLeave={() => setTip(null)}
              onFocus={showTip}
              onBlur={() => setTip(null)}
            >
              <rect x={1372} y={rel.y} width={220} height={74} rx={10} fill="var(--paper-0)" stroke="var(--gold-500)" strokeWidth={1.4} />
              <text x={1386} y={rel.y + 29} fill="var(--ink-950)" fontSize="13" fontWeight="600" fontFamily="var(--font-sans)">
                {rel.title}
              </text>
              <text x={1386} y={rel.y + 50} fill="var(--ink-500)" fontSize="11" fontFamily="var(--font-sans)">
                {rel.sub}
              </text>
            </g>
          );
        })}
        </g>
      </svg>

      {/* Interactive SignatureRing centered inside the Second Brain & Local AI box */}
      <Link
        to="/record"
        aria-label="Explore the live Second Brain record"
        className="absolute flex items-center justify-center rounded-full transition-opacity duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-500"
        style={{
          left: `${((BRAIN_CX - BRAIN_R) / W) * 100}%`,
          top: `${((BRAIN_CY - BRAIN_R) / H) * 100}%`,
          width: `${((BRAIN_R * 2) / W) * 100}%`,
          height: `${((BRAIN_R * 2) / H) * 100}%`,
          opacity: groupOpacity("brain"),
        }}
        onMouseEnter={() =>
          setTip({
            eyebrow: "Inside government hardware",
            title: "The Second Brain & Local AI",
            body: "Combines inbound public statistics with private ministry records strictly inside the Sovereign Firewall. Every calculation, model and method runs on government premises.",
            footer: "Click to inspect the live Second Brain record →",
            xPct: (BRAIN_CX / W) * 100,
            yPct: ((BRAIN_CY - BRAIN_R - 12) / H) * 100,
            side: "top",
          })
        }
        onMouseLeave={() => setTip(null)}
        onFocus={() =>
          setTip({
            eyebrow: "Inside government hardware",
            title: "The Second Brain & Local AI",
            body: "Combines inbound public statistics with private ministry records strictly inside the Sovereign Firewall. Every calculation, model and method runs on government premises.",
            footer: "Click to inspect the live Second Brain record →",
            xPct: (BRAIN_CX / W) * 100,
            yPct: ((BRAIN_CY - BRAIN_R - 12) / H) * 100,
            side: "top",
          })
        }
        onBlur={() => setTip(null)}
      >
        <SignatureRing size={BRAIN_R * 2} animate={!reducedMotion} showBrain className="h-full w-full" />
      </Link>

      {/* Floating tooltip */}
      {tip && (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-30 w-72 rounded-lg border border-line-200 bg-paper-0 p-3.5 shadow-lg"
          style={{
            left: `${Math.min(Math.max(tip.xPct, 12), 88)}%`,
            top: `${Math.min(Math.max(tip.yPct, 12), 86)}%`,
            transform:
              tip.side === "left"
                ? "translate(-100%, -50%)"
                : tip.side === "top"
                  ? "translate(-50%, -100%)"
                  : "translate(0, -50%)",
          }}
        >
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
            {tip.eyebrow}
          </div>
          <div className="mt-1 font-serif text-[16px] leading-snug text-ink-950">{tip.title}</div>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-700">{tip.body}</p>
          {tip.items && tip.items.length > 0 && (
            <ul className="mt-2 space-y-1 border-t border-line-200 pt-2 text-[11.5px] text-ink-700">
              {tip.items.slice(0, 3).map((item) => (
                <li key={item}>· {item}</li>
              ))}
            </ul>
          )}
          {tip.footer && (
            <div className="mt-2 border-t border-line-200 pt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-gold-500">
              {tip.footer}
            </div>
          )}
        </div>
      )}
    </div>
  );
}