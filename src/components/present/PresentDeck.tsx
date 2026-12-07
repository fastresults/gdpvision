import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, ExternalLink } from "lucide-react";
import { CHAMBERS, type Chamber } from "@/lib/chambers";
import { CHAMBER_ENGINE_MAP } from "@/components/marketing/engine-pillars";
import { GDP_EVENTS, type GdpEvent } from "@/lib/present/events";
import { DEMO_COUNTRY, chamberDemo } from "@/lib/present/chambers";
import { Wordmark } from "@/components/marketing/Wordmark";
import sealAsset from "@/assets/favicon-seal.png.asset.json";
import { VaultDiagramTour } from "@/components/vault/VaultDiagramTour";
import { LiveFrame } from "./LiveFrame";
import { TourPlayer } from "./TourPlayer";
import { AntiguaBrainStep } from "./AntiguaBrainStep";
import { PlatformWiringStep } from "./PlatformWiringStep";
import { DataMaturityLadder } from "./DataMaturityLadder";
import { OwnershipNotice } from "@/components/legal/OwnershipNotice";
import { PersonalMessageStep } from "./PersonalMessageStep";
import { BackToTopButton } from "./BackToTopButton";
import { AskTheLedger, type AskLedgerLink } from "@/components/ledger/AskTheLedger";
import { useServerFn } from "@tanstack/react-start";
import { askBriefingLedger, transcribeBriefingAudio } from "@/lib/present/ledger-public.functions";
import { ChamberGlyph } from "./ChamberGlyph";
import { cn, scrollToTop } from "@/lib/utils";
import { Illustration } from "@/components/marketing/Illustration";
import floorFirstAsset from "@/assets/illustrations/floor-first-masterpiece.jpg.asset.json";
import { DataDecisionFlow } from "@/components/marketing/DataDecisionFlow";
import { ChamberDecisionJourneys } from "@/components/marketing/ChamberDecisionJourneys";
import { IndexBand } from "@/components/marketing/IndexBand";
import { ViewerPreloadProvider, useViewerPreload } from "./ViewerPreloadCoordinator";

/**
 * The live briefing at /present: a full-viewport, scroll-snapped walk through
 * GDPVision for a room. Arrow keys and space move between steps. Every step
 * reveals when it scrolls into view (`.prs-*` keyframes in src/styles.css).
 */

const MICRO = "font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500";
const H2 =
  "font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[1.02] tracking-[-0.01em] text-ink-950";
const LEDE = "text-[clamp(1.1rem,1.6vw,1.45rem)] leading-[1.5] text-ink-700";

const STATEMENT_ITEMS = [
  {
    key: "what",
    label: "What it is",
    title: "A living national operating system, not another static report.",
    body: "GDPVision unifies official statistics, global measuring-body benchmarks, ministry mandates, sector dossiers and investor intelligence into one Second Brain. Ten Chambers, each Minister’s Desk and Ministry OS turn that record into daily executive action.",
  },
  {
    key: "why",
    label: "The shift",
    title: "From siloed spreadsheets to Cabinet-ready decisions.",
    body: "Before: delayed ministry data, missing global-index indicators and costly consultant PDFs that expire on arrival. Now: every minister enters Cabinet with the same verified numbers, tested policy options and trade-offs on jobs, revenue and debt in plain sight.",
  },
  {
    key: "who",
    label: "Who it serves",
    title: "Built for the people who govern — and the country that counts on them.",
    body: "The Prime Minister and Cabinet gain one trusted record. Ministries run their daily work through Ministry OS instead of chasing spreadsheets. Investors and lenders see a country that commands its own numbers. Citizens see public funds directed where they build real jobs.",
  },
  {
    key: "outcome",
    label: "The economic payoff",
    title: "Shorter due diligence, sharper budgets, and credible growth.",
    body: "When a government answers investors in days instead of months, stress-tests policies before spending public funds, and tracks delivery through e-government, capital moves with conviction and waste shrinks. Modelled potential is always kept distinct from measured results.",
  },
];

function useInView<T extends HTMLElement>(threshold = 0.45) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => es.some((e) => e.isIntersecting) && (setOn(true), io.disconnect()),
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, on] as const;
}

interface StepProps {
  id: string;
  label: string;
  tone?: "paper" | "tint";
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

function Step({ id, tone = "paper", children, className, contentClassName }: StepProps) {
  const [ref, on] = useInView<HTMLElement>(0.4);
  return (
    <section
      id={id}
      ref={ref}
      data-step
      className={cn(
        "prs-step relative flex min-h-dvh scroll-mt-16 snap-start flex-col justify-center border-b border-line-200 px-6 py-20 md:px-16 lg:px-24",
        tone === "tint" && "bg-paper-100/50",
        on && "is-on",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute left-6 top-20 bottom-20 w-[2px] bg-ink-950 md:left-10"
        aria-hidden
      />
      <div className={cn("mx-auto w-full max-w-[1400px]", contentClassName)}>{children}</div>
    </section>
  );
}

function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={cn("prs-rise", className)} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function DecisionEngineStep() {
  return (
    <Step
      id="engine"
      label="The decision engine"
      className="pr-0 md:h-dvh md:min-h-dvh md:max-h-dvh md:justify-start md:overflow-hidden md:pr-0 md:pb-0 md:pt-[70px] lg:pr-0"
      contentClassName="max-w-none md:grid md:h-full md:min-h-0 md:grid-rows-[auto_minmax(0,1fr)]"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 pr-6 md:pr-16 lg:pr-24">
        <div className="min-w-0">
          <Reveal>
            <div className={MICRO}>08 · The decision engine</div>
          </Reveal>
          <Reveal delay={100}>
            <h2 className={cn(H2, "mt-2 text-[clamp(1.8rem,3.4vw,3rem)]")}>
              How government turns national data into economic progress.
            </h2>
          </Reveal>
          <Reveal delay={200}>
            <p className={cn(LEDE, "mt-1 text-[clamp(1rem,1.2vw,1.15rem)]")}>
              Bring information together, protect sensitive records and turn data into approved
              action—with clear responsibility for delivery.
            </p>
          </Reveal>
        </div>
      </div>
      <div className="mt-4 flex min-h-[70dvh] w-full min-w-0 md:mt-2 md:min-h-0 md:overflow-hidden">
        <PresentationFlowStage />
      </div>
    </Step>
  );
}

function PresentationFlowStage() {
  return (
    <div className="h-full w-full min-w-0">
      <DataDecisionFlow presentation />
    </div>
  );
}

function ChamberJourneyStep() {
  return (
    <Step id="journeys" label="By Chamber" tone="tint">
      <Reveal>
        <div className={MICRO}>09 · By Chamber</div>
      </Reveal>
      <Reveal delay={100}>
        <h2 className={cn(H2, "mt-4 text-[clamp(1.8rem,3.4vw,3rem)]")}>
          See how GDPVision helps government tackle a real national priority.
        </h2>
      </Reveal>
      <Reveal delay={200}>
        <p className={cn(LEDE, "mt-3 text-[clamp(1rem,1.2vw,1.15rem)]")}>
          Choose a situation facing government. Follow it into a Chamber—a connected digital
          workspace—and review the data, choices and actions it prepares for Cabinet and ministries.
        </p>
      </Reveal>
      <div className="mt-6 flex min-h-[70dvh] w-full min-w-0 lg:h-[80dvh] lg:overflow-hidden">
        <ChamberDecisionJourneys />
      </div>
    </Step>
  );
}

function ViewerReadiness() {
  const { states, expected } = useViewerPreload();
  const values = Object.values(states);
  const launched = values.filter((state) => state !== "pending").length;
  const ready = values.filter((state) => state === "ready").length;
  const signin = values.filter((state) => state === "signin").length;
  const slow = values.filter((state) => state === "slow" || state === "failed").length;
  const done = launched === expected;
  const detail = slow
    ? `${slow} slow`
    : signin
      ? `${ready} loaded · ${signin} sign-in`
      : launched === expected
        ? `${ready} loaded`
        : "launching";
  return (
    <span
      className={cn(MICRO, "hidden tabular-nums sm:inline", done && "text-gold-500")}
      aria-live="polite"
    >
      {launched} / {expected} viewers launched · {detail}
    </span>
  );
}

type RolloutBloc = "oecs" | "caricom";

const OECS_COUNTRIES = [
  "Antigua & Barbuda",
  "Dominica",
  "Grenada",
  "Montserrat",
  "St. Kitts & Nevis",
  "Saint Lucia",
  "St. Vincent & the Grenadines",
  "Anguilla",
  "British Virgin Islands",
] as const;

const CARICOM_COUNTRIES = [
  "Antigua & Barbuda",
  "Bahamas",
  "Barbados",
  "Belize",
  "Dominica",
  "Grenada",
  "Guyana",
  "Haiti",
  "Jamaica",
  "Montserrat",
  "St. Kitts & Nevis",
  "Saint Lucia",
  "St. Vincent & the Grenadines",
  "Suriname",
  "Trinidad & Tobago",
] as const;

const OECS_SET = new Set<string>(OECS_COUNTRIES);
const CARICOM_SET = new Set<string>(CARICOM_COUNTRIES);

const ROLLOUT_BLOCS: Record<
  RolloutBloc,
  {
    label: string;
    countries: readonly string[];
    note: string;
    otherLabel: string;
    otherSet: Set<string>;
    activeBorder: string;
    badgeTone: string;
  }
> = {
  oecs: {
    label: "OECS",
    countries: OECS_COUNTRIES,
    note: "Shared currency and central bank — one model serves nine economies.",
    otherLabel: "Also in CARICOM",
    otherSet: CARICOM_SET,
    activeBorder: "border-bloc-oecs text-ink-950",
    badgeTone: "bg-bloc-oecs-soft text-bloc-oecs",
  },
  caricom: {
    label: "CARICOM",
    countries: CARICOM_COUNTRIES,
    note: "Fifteen member states — a regional market for shared data, benchmarks and investment.",
    otherLabel: "Also in OECS",
    otherSet: OECS_SET,
    activeBorder: "border-bloc-caricom text-ink-950",
    badgeTone: "bg-bloc-caricom-soft text-bloc-caricom",
  },
};

function RolloutRegionsPanel() {
  const [active, setActive] = useState<RolloutBloc>("oecs");
  const bloc = ROLLOUT_BLOCS[active];
  const tabs: RolloutBloc[] = ["oecs", "caricom"];

  function onTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, current: RolloutBloc) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      setActive(current === "oecs" ? "caricom" : "oecs");
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive("oecs");
    } else if (e.key === "End") {
      e.preventDefault();
      setActive("caricom");
    }
  }

  return (
    <div>
      <div className={MICRO}>Rolling out across two regions</div>
      <div
        role="tablist"
        aria-label="Rollout regions"
        className="mt-4 flex flex-wrap gap-6 border-b border-line-200"
      >
        {tabs.map((key) => {
          const item = ROLLOUT_BLOCS[key];
          const selected = active === key;
          return (
            <button
              key={key}
              id={`rollout-tab-${key}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`rollout-panel-${key}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(key)}
              onKeyDown={(e) => onTabKeyDown(e, key)}
              className={cn(
                "-mb-px flex items-center gap-2.5 border-b-2 pb-3 pt-1 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500",
                selected ? item.activeBorder : "border-transparent text-ink-500 hover:text-ink-900",
              )}
            >
              <span className="font-serif text-xl font-medium tracking-tight">{item.label}</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums",
                  selected ? item.badgeTone : "bg-paper-100 text-ink-500",
                )}
              >
                {item.countries.length}
              </span>
            </button>
          );
        })}
      </div>

      <div
        key={active}
        id={`rollout-panel-${active}`}
        role="tabpanel"
        aria-labelledby={`rollout-tab-${active}`}
        className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"
      >
        {bloc.countries.map((name) => {
          const isLive = name === "Antigua & Barbuda";
          const inOther = bloc.otherSet.has(name);
          return (
            <div
              key={name}
              className="card-surface-static flex items-start justify-between gap-2 rounded-lg px-4 py-3"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-ink-950">{name}</div>
                {inOther ? (
                  <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500">
                    {bloc.otherLabel}
                  </div>
                ) : null}
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]",
                  isLive
                    ? "bg-gold-500/15 font-medium text-gold-hover"
                    : "bg-paper-100 text-ink-500",
                )}
              >
                {isLive ? "Live today" : "Next in rollout"}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-sm text-ink-600">{bloc.note}</p>
    </div>
  );
}

function EgovStep() {
  const [ref, on] = useInView<HTMLElement>(0.4);
  const [wide, setWide] = useState(false);
  return (
    <section
      id="egov"
      ref={ref}
      data-step
      data-label="Digital government"
      className={cn(
        "prs-step relative flex min-h-dvh snap-start flex-col justify-center border-b border-line-200 px-6 py-16 md:px-16 lg:px-0 lg:pt-[57px] lg:pb-2",
        on && "is-on",
      )}
    >
      <div
        className={cn(
          "grid w-full min-w-0 items-center gap-10 lg:gap-0",
          wide ? "grid-cols-1" : "lg:grid-cols-2",
        )}
      >
        <div className={cn("prs-rise min-w-0 lg:pl-24 lg:pr-10", wide && "hidden")}>
          <div className={MICRO}>11 · Digital government</div>
          <h2 className={cn(H2, "mt-4")}>
            The Second Brain builds the nation's website, and keeps it current
          </h2>
          <p className={cn(LEDE, "mt-5")}>
            The same trusted data that briefs Cabinet feeds a public API. Chamber 09 turns it into
            an eGov site that updates itself when the record changes. Shown here as a demonstration
            for Antigua and Barbuda.
          </p>
        </div>
        <div className="prs-rise min-w-0 w-full" style={{ animationDelay: "200ms" }}>
          <LiveFrame
            preloadId="egov"
            src="https://atg.gdpvision.com"
            label="atg.gdpvision.com"
            title="Antigua and Barbuda eGov website"
            wide={wide}
            onWide={() => setWide(true)}
            onNarrow={() => setWide(false)}
          />
        </div>
      </div>
    </section>
  );
}

function EventStep({ ev, index }: { ev: GdpEvent; index: number }) {
  const [ref, on] = useInView<HTMLElement>(0.4);
  const [wide, setWide] = useState(false);
  const host = ev.url ? ev.url.replace(/^https?:\/\//, "").replace(/\/$/, "") : null;

  return (
    <section
      id={`event-${ev.id}`}
      ref={ref}
      data-step
      className={cn(
        "prs-step relative flex min-h-dvh snap-start flex-col justify-center border-b border-line-200 px-6 py-16 md:px-16 lg:px-0 lg:pt-[57px] lg:pb-2",
        on && "is-on",
      )}
    >
      <div
        className="pointer-events-none absolute left-6 top-16 bottom-16 w-[2px] bg-ink-950 md:left-10"
        aria-hidden
      />
      <div
        className={cn(
          "grid w-full min-w-0 items-center gap-10 lg:gap-0",
          wide ? "grid-cols-1" : "lg:grid-cols-2",
        )}
      >
        <div className={cn("prs-rise lg:pl-24 lg:pr-10", wide && "hidden")}>
          <div className={MICRO}>
            Event {String(index + 1).padStart(2, "0")} · {ev.dates}
            {ev.apex ? " · The apex" : ""}
          </div>
          <h2 className={cn(H2, "mt-4")}>{ev.code}</h2>
          <p className="mt-3 text-[clamp(1.3rem,2vw,1.8rem)] leading-tight text-ink-900">
            {ev.name}
          </p>
          <p className="mt-5 font-display text-[clamp(1.2rem,1.8vw,1.6rem)] italic leading-snug text-ink-700">
            “{ev.theme}”
          </p>
          <hr className="my-6 border-line-200" />
          <p className={LEDE}>{ev.purpose}</p>
          <div className={cn(MICRO, "mt-5")}>
            {ev.venue} · Sector: {ev.sector}
          </div>
          {ev.url ? (
            <div className="mt-8">
              <a href={ev.url} target="_blank" rel="noreferrer" className="btn-primary">
                Open {host}
                <ExternalLink className="ml-2 h-4 w-4" aria-hidden />
              </a>
            </div>
          ) : null}
        </div>

        <div className="prs-rise min-w-0 w-full" style={{ animationDelay: "200ms" }}>
          {ev.url && host ? (
            <LiveFrame
              preloadId={`event-${ev.id}`}
              src={ev.url}
              label={host}
              title={`${ev.name} website`}
              wide={wide}
              onWide={() => setWide(true)}
              onNarrow={() => setWide(false)}
            />
          ) : (
            <div className="flex aspect-[16/10] w-full items-center justify-center rounded-xl border border-dashed border-line-200 bg-paper-100/60">
              <div className="text-center">
                <div className="font-display text-3xl text-ink-700">{ev.code}</div>
                <div className={cn(MICRO, "mt-3")}>Site coming online</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ChamberStep({
  c,
  ledgerLink,
}: {
  c: Chamber;
  ledgerLink?: AskLedgerLink;
}) {
  const demo = chamberDemo(c.index);
  const [ref, on] = useInView<HTMLElement>(0.4);
  const [wide, setWide] = useState(false);
  if (!demo) return null;
  const label = demo.path.startsWith("http")
    ? demo.path.replace(/^https?:\/\//, "")
    : `gdpvision.com${demo.path}`;

  return (
    <section
      id={`chamber-${c.index}`}
      ref={ref}
      data-step
      className={cn(
        "prs-step relative flex min-h-dvh scroll-mt-16 snap-start flex-col justify-center border-b border-line-200 px-6 py-16 md:px-16 lg:px-24 lg:pt-[68px] lg:pb-8",
        wide && "lg:px-8",
        on && "is-on",
      )}
    >
      <div
        className="pointer-events-none absolute left-6 top-16 bottom-16 w-[2px] bg-ink-950 md:left-10"
        aria-hidden
      />
      <div className="flex w-full min-w-0 flex-col gap-6">
        <div
          className={cn(
            "grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-end lg:gap-10",
            wide && "hidden",
          )}
        >
          <div className="min-w-0">
            <Reveal>
              <div className="flex items-center gap-3">
                <ChamberGlyph index={c.index} accentVar={c.accentVar} size={32} />
                <div className={MICRO} style={{ color: `var(${c.accentVar})` }}>
                  Chamber {c.index} of 10
                  {CHAMBER_ENGINE_MAP[c.index] ? ` · ${CHAMBER_ENGINE_MAP[c.index]}` : ""}
                </div>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <h2 className={cn(H2, "mt-2 text-[clamp(1.75rem,2.7vw,2.5rem)]")}>{c.title}</h2>
            </Reveal>
          </div>
          <div className="min-w-0">
            <Reveal delay={200}>
              <p className="font-display text-[clamp(1.1rem,1.5vw,1.35rem)] italic leading-snug text-ink-700">
                {c.outcome}
              </p>
            </Reveal>
            <Reveal delay={300}>
              <p className={cn(LEDE, "mt-2 text-[clamp(0.95rem,1.1vw,1.05rem)]")}>{c.purpose}</p>
            </Reveal>
            {ledgerLink && (
              <Reveal delay={360}>
                <Link
                  to={ledgerLink.to as never}
                  params={ledgerLink.params as never}
                  className="btn-secondary mt-4 inline-flex items-center gap-2 text-xs"
                >
                  <span>{ledgerLink.label ?? "Open National Ledger"}</span>
                  <span aria-hidden>↗</span>
                </Link>
              </Reveal>
            )}
          </div>
        </div>

        <div className="prs-rise min-w-0 w-full" style={{ animationDelay: "200ms" }}>
          <TourPlayer
            cardKey={`present:chamber-${c.index}`}
            livePath={demo.path}
            title={`Chamber ${c.index} · ${c.title}`}
            accentVar={c.accentVar}
            wide={wide}
            onWide={() => setWide(true)}
            onNarrow={() => setWide(false)}
            onPlaybackChange={(isPlaying) => setWide(isPlaying)}
          />
        </div>
      </div>
    </section>
  );
}

function MinisterDeskStep() {
  const [ref, on] = useInView<HTMLElement>(0.4);
  const [wide, setWide] = useState(false);

  return (
    <section
      id="minister-desk"
      ref={ref}
      data-step
      className={cn(
        "prs-step relative flex min-h-dvh scroll-mt-16 snap-start flex-col justify-center border-b border-line-200 px-6 py-16 md:px-16 lg:px-24 lg:pt-[68px] lg:pb-8",
        wide && "lg:px-8",
        on && "is-on",
      )}
    >
      <div
        className="pointer-events-none absolute left-6 top-16 bottom-16 w-[2px] bg-ink-950 md:left-10"
        aria-hidden
      />
      <div className="flex w-full min-w-0 flex-col gap-6">
        <div
          className={cn(
            "grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-end lg:gap-10",
            wide && "hidden",
          )}
        >
          <div className="min-w-0">
            <Reveal>
              <div className={cn(MICRO, "text-gold-500")}>
                Minister&apos;s Desk · Where the Chambers meet the working day
              </div>
            </Reveal>
            <Reveal delay={100}>
              <h2 className={cn(H2, "mt-2 text-[clamp(1.75rem,2.7vw,2.5rem)]")}>
                Minister&apos;s Desk
              </h2>
            </Reveal>
          </div>
          <div className="min-w-0">
            <Reveal delay={200}>
              <p className="font-display text-[clamp(1.1rem,1.5vw,1.35rem)] italic leading-snug text-ink-700">
                Run the ministry from one screen.
              </p>
            </Reveal>
            <Reveal delay={300}>
              <p className={cn(LEDE, "mt-2 text-[clamp(0.95rem,1.1vw,1.05rem)]")}>
                Approvals, Cabinet items, press, diary, your numbers and all ten Chambers in one
                place, so every decision is one or two clicks away.
              </p>
            </Reveal>
          </div>
        </div>

        <div className="prs-rise min-w-0 w-full" style={{ animationDelay: "200ms" }}>
          <TourPlayer
            cardKey="present:minister-desk"
            livePath="/console/ATG/office/finance-corporate-governance-ppp"
            title="Minister's Desk"
            wide={wide}
            onWide={() => setWide(true)}
            onNarrow={() => setWide(false)}
            onPlaybackChange={(isPlaying) => setWide(isPlaying)}
          />
        </div>
      </div>
    </section>
  );
}

function StandaloneTourStep({
  id,
  label,
  tone,
  eyebrow,
  heading,
  lede,
  cardKey,
  livePath,
  title,
}: {
  id: string;
  label: string;
  tone?: "paper" | "tint";
  eyebrow: string;
  heading: string;
  lede: string;
  cardKey: string;
  livePath: string;
  title: string;
}) {
  const [wide, setWide] = useState(false);
  return (
    <Step id={id} label={label} tone={tone} className={cn(wide && "lg:px-8")}>
      <div className={cn(wide && "hidden")}>
        <Reveal>
          <div className={MICRO}>{eyebrow}</div>
        </Reveal>
        <Reveal delay={100}>
          <h2 className={cn(H2, "mt-4 text-[clamp(2rem,4vw,3.4rem)]")}>{heading}</h2>
        </Reveal>
        <Reveal delay={200}>
          <p className={cn(LEDE, "mt-3 max-w-3xl text-[clamp(1rem,1.25vw,1.15rem)]")}>{lede}</p>
        </Reveal>
      </div>
      <div className={cn("w-full", wide ? "mt-0" : "mt-6")}>
        <TourPlayer
          cardKey={cardKey}
          livePath={livePath}
          title={title}
          wide={wide}
          onWide={() => setWide(true)}
          onNarrow={() => setWide(false)}
          onPlaybackChange={(isPlaying) => setWide(isPlaying)}
        />
      </div>
    </Step>
  );
}

import type { ProposalSlot } from "@/lib/briefing-links/rules";

export function PresentDeck({
  proposalSlot = 1,
  shareToken,
}: {
  proposalSlot?: ProposalSlot;
  shareToken?: string;
}) {
  return (
    <ViewerPreloadProvider>
      <PresentDeckContent proposalSlot={proposalSlot} shareToken={shareToken} />
    </ViewerPreloadProvider>
  );
}

function PresentDeckContent({
  proposalSlot,
  shareToken,
}: {
  proposalSlot: ProposalSlot;
  shareToken?: string;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [stepCount, setStepCount] = useState(0);
  const briefingAsk = useServerFn(askBriefingLedger);
  const briefingTranscribe = useServerFn(transcribeBriefingAudio);
  const ledgerLink: AskLedgerLink = shareToken
    ? { to: "/b/$token/ledger", params: { token: shareToken }, label: "Open National Ledger" }
    : { to: "/present/$slot/ledger", params: { slot: String(proposalSlot) }, label: "Open National Ledger" };

  // Where a smooth scroll is heading. Lets two quick arrow presses count as two
  // steps instead of one, since the observer only reports once the scroll lands.
  const targetRef = useRef<number | null>(null);

  useEffect(() => {
    const steps = Array.from(document.querySelectorAll<HTMLElement>("[data-step]"));
    setStepCount(steps.length);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const i = steps.indexOf(e.target as HTMLElement);
          setStepIndex(i);
          if (targetRef.current === i) targetRef.current = null;
        });
      },
      { threshold: 0.55 },
    );
    steps.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const go = useCallback(
    (dir: 1 | -1) => {
      const steps = Array.from(document.querySelectorAll<HTMLElement>("[data-step]"));
      const from = targetRef.current ?? stepIndex;
      const next = Math.min(steps.length - 1, Math.max(0, from + dir));
      targetRef.current = next;
      steps[next]?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [stepIndex],
  );

  const goToTop = useCallback(() => {
    targetRef.current = 0;
    setStepIndex(0);
    scrollToTop("smooth");
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "IFRAME"))
        return;
      if (
        e.key === "ArrowRight" ||
        e.key === "ArrowDown" ||
        e.key === " " ||
        e.key === "PageDown"
      ) {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        go(-1);
      } else if (e.key === "Home") {
        e.preventDefault();
        goToTop();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, goToTop]);

  return (
    <div className="public-site prs-deck bg-canvas font-sans text-ink-950 antialiased">
      {/* Fixed chrome */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-line-200 bg-paper-0/90 px-5 py-3 backdrop-blur md:px-10">
        <Link to="/" className="flex items-center gap-3">
          <Wordmark className="h-6" />
          <span className={MICRO}>Briefing</span>
        </Link>
        <div className="flex items-center gap-4">
          <ViewerReadiness />
          <span className={cn(MICRO, "tabular-nums")}>
            {String(stepIndex + 1).padStart(2, "0")} / {String(stepCount).padStart(2, "0")}
          </span>
          <div className="hidden items-center gap-1 md:flex">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => go(-1)}
              aria-label="Previous step"
            >
              <ArrowUp className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => go(1)}
              aria-label="Next step"
            >
              <ArrowDown className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      </header>
      <div className="fixed inset-x-0 top-0 z-50 h-[2px] bg-line-200" aria-hidden>
        <div
          className="h-full bg-ink-950 transition-[width] duration-500"
          style={{ width: `${stepCount ? ((stepIndex + 1) / stepCount) * 100 : 0}%` }}
        />
      </div>

      <main className="snap-y snap-proximity">
        {/* 01 Cover */}
        <Step id="cover" label="Cover" className="pt-28">
          <Reveal className="mb-12 flex justify-center">
            <img
              src={sealAsset.url}
              alt="GDPVision seal: Instrument of State"
              width={1319}
              height={1341}
              className="h-auto w-[min(clamp(480px,66vh,780px),100%)]"
              decoding="async"
            />
          </Reveal>
          <div>
            <Reveal delay={120}>
              <div className={MICRO}>Briefing · October 2026</div>
            </Reveal>
            <Reveal delay={220}>
              <h1 className="mt-6 font-display text-[clamp(3.6rem,9vw,9rem)] leading-[0.95] tracking-[-0.02em] text-ink-950">
                GDPVision
              </h1>
            </Reveal>
            <Reveal delay={240}>
              <p className="mt-4 font-display text-[clamp(1.5rem,2.6vw,2.4rem)] leading-tight text-ink-900">
                The Economic Growth &amp; Development Engine.
              </p>
            </Reveal>
            <Reveal delay={260}>
              <p className={cn(LEDE, "mt-6 max-w-3xl text-[clamp(1.15rem,1.8vw,1.6rem)]")}>
                Trusted national data, aligned to the world’s measuring bodies, turned into
                decisions, growth and investment — under government control.
              </p>
            </Reveal>
          </div>
          <Reveal delay={400}>
            <div className={cn(MICRO, "mt-10 leading-7")}>
              Adam Anderson · OPEN Interactive · adam@madebyopen.com
              <br />
              Use the arrow keys or space to move through the briefing.
            </div>
          </Reveal>
        </Step>

        {/* 04 Where: the regions the engine rolls out across */}
        <Step id="where" label="Where it starts">
          <div className="grid items-start gap-12 lg:grid-cols-2">
            <div>
              <Reveal>
                <div className={MICRO}>07 · Where it starts</div>
              </Reveal>
              <Reveal delay={100}>
                <h2 className={cn(H2, "mt-5")}>Rolling out across the OECS and CARICOM.</h2>
              </Reveal>
              <Reveal delay={260}>
                <p className={cn(LEDE, "mt-8")}>
                  Piloted across the Caribbean with Antigua &amp; Barbuda as the live demonstration
                  country.
                </p>
              </Reveal>
              <Reveal delay={380}>
                <p className={cn(LEDE, "mt-5")}>
                  Every nation gets its own isolated, government-owned instance — ready to scale to
                  emerging economies globally.
                </p>
              </Reveal>
            </div>
            <Reveal delay={240}>
              <RolloutRegionsPanel />
            </Reveal>
          </div>
        </Step>

        {/* Personal message exchange (between Cover and Platform wiring) */}
        <Step id="personal-message" label="Personal briefing note" tone="tint">
          <PersonalMessageStep proposalSlot={proposalSlot} />
        </Step>

        {/* 02 Why */}
        <Step id="why" label="The foundation">
          <div className="grid items-start gap-12 lg:items-stretch lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
            <div className="flex h-full min-w-0 flex-col">
              <Reveal>
                <div className={MICRO}>02 · The foundation</div>
              </Reveal>
              <Reveal delay={100}>
                <h2 className={cn(H2, "mt-5")}>
                  Growth starts with data <i>the world trusts.</i>
                </h2>
              </Reveal>
              <Reveal delay={260}>
                <p className={cn(LEDE, "mt-8")}>
                  Aligned with the IMF, World Bank, UN and the global measuring bodies investors and
                  lenders already rely on.
                </p>
              </Reveal>
              <Reveal delay={380}>
                <p className={cn(LEDE, "mt-5")}>
                  Every figure carries its source, method, confidence and date — giving Cabinet and
                  international partners one shared, verifiable record.
                </p>
              </Reveal>
              <Reveal delay={500}>
                <p className={cn(LEDE, "mt-5 text-ink-500")}>
                  Governance is built in: the government owns the record, sets the permissions, and
                  decides what stays internal and what goes to investors.
                </p>
              </Reveal>
              <Reveal delay={620}>
                <div className="mt-10 min-w-0">
                  <IndexBand embedded />
                </div>
              </Reveal>
              <Reveal delay={420} className="mt-10 lg:mt-auto">
                <figure className="border-t border-gold-500/60 pt-7">
                  <blockquote className="font-serif text-[clamp(1.25rem,1.8vw,1.6rem)] italic leading-[1.4] tracking-[-0.01em] text-ink-900">
                    “Growth is not declared. It is decided — one evidence-backed decision at a time.
                    When the record is trusted, Cabinet moves with confidence, investors commit with
                    conviction, and the economy follows.”
                  </blockquote>
                  <figcaption className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
                    — The GDPVision principle
                  </figcaption>
                </figure>
              </Reveal>
            </div>
            <div className="flex h-full min-w-0 flex-col gap-10">
              <Reveal delay={260}>
                <DataMaturityLadder />
              </Reveal>
            </div>
          </div>
        </Step>

        {/* 02 Platform wiring diagram + governance bullets */}
        <Step id="platform-wiring" label="How the platform is wired">
          <PlatformWiringStep />
        </Step>

        {/* Statement — What GDPVision is, why it was created, who benefits, economic outcome */}
        <Step id="statement" label="What GDPVision is" tone="tint">
          <Reveal>
            <div className={MICRO}>Why GDPVision exists</div>
          </Reveal>
          <Reveal delay={100}>
            <h2 className={cn(H2, "mt-4 max-w-5xl text-[clamp(1.9rem,3.6vw,3.3rem)]")}>
              One sovereign economic brain. Ten working Chambers. Zero blind decisions.
            </h2>
          </Reveal>
          <Reveal delay={180}>
            <p className={cn(LEDE, "mt-4 max-w-3xl")}>
              Global capital, lenders and rating bodies judge every country on the quality of its
              numbers. GDPVision gives any government the institutional intelligence of a major
              economy — hosted on its own servers, governed by its own officials, and built to turn
              verified data into policy, investment and delivery.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-2 md:gap-6">
            {STATEMENT_ITEMS.map((item, i) => (
              <Reveal key={item.key} delay={220 + i * 80}>
                <article className="card-surface flex h-full flex-col p-6 sm:p-7">
                  <div className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-gold-500">
                    {item.label}
                  </div>
                  <h3 className="mt-3 font-serif text-[21px] leading-snug text-ink-950 sm:text-[23px]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-ink-700">{item.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal delay={520}>
            <p className="mt-8 max-w-3xl border-t border-line-200 pt-5 text-[13px] leading-relaxed text-ink-500">
              Sovereign by design: private data never leaves government servers, every public
              figure traces to its source, and every release requires two-official sign-off.
            </p>
          </Reveal>
        </Step>

        {/* 06 Chambers overview */}
        <Step id="chambers" label="The chambers">
          <Reveal>
            <div className={MICRO}>10 · The chambers</div>
          </Reveal>
          <Reveal delay={100}>
            <h2 className={cn(H2, "mt-5")}>Ten Chambers. One engine.</h2>
          </Reveal>
          <Reveal delay={240}>
            <p className={cn(LEDE, "mt-5 max-w-4xl")}>
              Each Chamber powers one part of the engine, reading from and writing to the same
              trusted national record. The next ten steps open each one live for{" "}
              {DEMO_COUNTRY === "ATG" ? "Antigua & Barbuda" : DEMO_COUNTRY}. Global capital,
              lenders and rating bodies judge every country on the quality of its numbers. GDPVision
              gives any government the institutional intelligence of a major economy — hosted on
              its own servers, governed by its own officials, and built to turn verified data into
              policy, investment and delivery.
            </p>
          </Reveal>
          <div className="mt-12 grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {CHAMBERS.map((c, i) => (
              <Reveal key={c.index} delay={400 + i * 110}>
                <a
                  href={`#chamber-${c.index}`}
                  className="block h-full rounded-lg border border-line-200 bg-paper-0 p-5 transition-colors hover:border-ink-950"
                >
                  <div
                    className="h-[3px] w-10 rounded-full"
                    style={{ backgroundColor: `var(${c.accentVar})` }}
                    aria-hidden
                  />
                  <div className="mt-3 flex items-start justify-between gap-3">
                    <div className="font-mono text-sm" style={{ color: `var(${c.accentVar})` }}>
                      {c.index}
                    </div>
                    <ChamberGlyph index={c.index} accentVar={c.accentVar} size={52} />
                  </div>
                  {CHAMBER_ENGINE_MAP[c.index] ? (
                    <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
                      {CHAMBER_ENGINE_MAP[c.index]}
                    </div>
                  ) : null}
                  <div className="mt-4 text-lg leading-snug text-ink-950">
                    {c.title.replace(/^The /, "")}
                  </div>
                  <p className="mt-2 text-[13px] leading-snug text-ink-950">{c.promise}</p>
                </a>
              </Reveal>
            ))}
          </div>
        </Step>

        {/* 03 Corpus: the Second Brain, fed */}
        <Step id="corpus" label="The corpus" tone="tint">
          <Reveal>
            <div className={MICRO}>03 · At the core · Second Brain 2.0</div>
          </Reveal>
          <Reveal delay={100}>
            <h2 className={cn(H2, "mt-4 text-[clamp(2rem,4vw,3.6rem)]")}>
              One trusted national record.
            </h2>
          </Reveal>
          <Reveal delay={240}>
            <p className={cn(LEDE, "mt-4 max-w-4xl text-[clamp(1rem,1.3vw,1.2rem)]")}>
              Second Brain 2.0 joins live global agency data with protected national records inside
              the government's own perimeter, organises them across ten Chambers, and keeps every
              figure current, explainable and under sovereign control.
            </p>
          </Reveal>
          <div className="mx-auto mt-4 max-w-[1200px]">
            <VaultDiagramTour />
          </div>
        </Step>

        <StandaloneTourStep
          id="vault-tour"
          label="Sovereign Vault tour"
          tone="tint"
          eyebrow="04 · Sovereign Vault tour"
          heading="Your data never leaves home."
          lede="A guided walkthrough of how public global records and private government data stay separated inside a sovereign perimeter."
          cardKey="present:vault"
          livePath="/vault"
          title="Sovereign Vault Tour"
        />

        <Step id="antigua-brain" label="Antigua's Second Brain" className="lg:px-0">
          <AntiguaBrainStep />
        </Step>

        <StandaloneTourStep
          id="master-walkthrough"
          label="Antigua Master Walkthrough"
          tone="tint"
          eyebrow="06 · Antigua Master Walkthrough"
          heading="A minister's first walkthrough."
          lede="Follow Antigua & Barbuda end to end — from live global data to Cabinet decisions and investment readiness."
          cardKey="present-antigua:master"
          livePath="/present-antigua"
          title="Antigua Master Walkthrough"
        />

        <DecisionEngineStep />

        <ChamberJourneyStep />

        {/* 07–16 Chamber walk: circuit on the left, the live chamber on the right */}
        {CHAMBERS.map((c) => (
          <ChamberStep
            key={c.index}
            c={c}
            ledgerLink={c.index === "01" ? ledgerLink : undefined}
          />
        ))}

        <MinisterDeskStep />

        <EgovStep />

        {/* Investment readiness */}
        <Step id="investment" label="Investment readiness">
          <Reveal>
            <div className={MICRO}>12 · Foreign direct investment</div>
          </Reveal>
          <Reveal delay={100}>
            <h2 className={cn(H2, "mt-5 max-w-5xl")}>A country investors can underwrite.</h2>
          </Reveal>
          <Reveal delay={240}>
            <p className={cn(LEDE, "mt-5 max-w-4xl")}>
              When national data is current, governed and aligned to global standards, investors
              spend less time questioning the numbers and more time evaluating real projects.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              [
                "Caribbean benchmarking indices",
                "Comparable scores across macroeconomic strength, human capital, governance and capital readiness.",
              ],
              [
                "National capital-flow map",
                "Clear visibility into how public revenue, private capital and sector investment move through the economy.",
              ],
              [
                "Investor-ready data rooms (Vault)",
                "Governed, permissioned rooms where ministers share verified sector briefs directly with qualified investors.",
              ],
            ].map(([title, body], i) => (
              <Reveal key={title} delay={340 + i * 120}>
                <div className="h-full rounded-xl border border-line-200 bg-paper-0 p-6">
                  <div className="font-display text-2xl text-ink-950">{title}</div>
                  <p className="mt-3 text-base leading-relaxed text-ink-700">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Step>

        {/* 17 Events overview */}
        <Step id="events" label="The GDP events" tone="tint">
          <Reveal>
            <div className={MICRO}>13 · The GDP events</div>
          </Reveal>
          <Reveal delay={100}>
            <h2 className={cn(H2, "mt-5")}>Where each sector meets its investors.</h2>
          </Reveal>
          <Reveal delay={240}>
            <p className={cn(LEDE, "mt-5 max-w-4xl")}>
              One summit per sector, bringing ministers, investors and operators into the same room
              with the same trusted data.
            </p>
          </Reveal>
          <div className="mt-10 divide-y divide-line-200 border-y border-line-200">
            {GDP_EVENTS.map((ev, i) => (
              <Reveal key={ev.id} delay={400 + i * 80}>
                <a
                  href={`#event-${ev.id}`}
                  className="grid gap-2 py-4 transition-colors hover:bg-paper-0 md:grid-cols-[180px_140px_1fr_260px] md:items-baseline"
                >
                  <span className={cn(MICRO, "text-ink-700")}>{ev.dates}</span>
                  <span className="font-mono text-sm text-ink-950">
                    {ev.code}
                    {ev.apex ? " ·" : ""}
                  </span>
                  <span className="text-lg text-ink-900">{ev.name}</span>
                  <span className={MICRO}>{ev.venue}</span>
                </a>
              </Reveal>
            ))}
          </div>
        </Step>

        {/* 18–27 Event tour */}
        {GDP_EVENTS.map((ev, i) => (
          <EventStep key={ev.id} ev={ev} index={i} />
        ))}

        {/* 28 Conclusion */}
        <Step id="conclusion" label="How it fits together" tone="tint">
          <Reveal>
            <div className={MICRO}>14 · How it fits together</div>
          </Reveal>
          <Reveal delay={100}>
            <h2 className={cn(H2, "mt-5 max-w-5xl")}>
              Trusted data feeds the engines. The engines power the Chambers. The Chambers bring
              investors to the table.
            </h2>
          </Reveal>
          <div className="mt-14 grid items-stretch gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]">
            {[
              ["Foundation", "Trusted data aligned with global agencies, under government control"],
              ["Four engines", "Decisions, sectors, investment (FDI) and forecasts"],
              ["Ten Chambers", "One workspace per government job, sharing one record"],
              ["Investors in the room", "Sector summits and Vault data rooms ready for capital"],
            ].map(([h, b], i) => (
              <Fragment key={h}>
                {i > 0 ? (
                  <Reveal delay={500 + i * 400} className="hidden items-center md:flex">
                    <svg width="56" height="24" viewBox="0 0 56 24" aria-hidden>
                      <path
                        d="M0 12H48M40 4l8 8-8 8"
                        fill="none"
                        stroke="var(--ink-950)"
                        strokeWidth="2"
                      />
                    </svg>
                  </Reveal>
                ) : null}
                <Reveal delay={300 + i * 400}>
                  <div
                    className={cn(
                      "h-full rounded-xl border-2 border-ink-950 bg-paper-0 p-6",
                      i === 3 && "bg-paper-100",
                    )}
                  >
                    <div className={cn(MICRO, "text-ink-950")}>{h}</div>
                    <p className="mt-3 text-lg leading-snug text-ink-900">{b}</p>
                  </div>
                </Reveal>
              </Fragment>
            ))}
          </div>
          <Reveal delay={2000}>
            <p className={cn(LEDE, "mt-12 max-w-4xl")}>
              Piloted in the OECS and CARICOM with Antigua &amp; Barbuda live today, and built for
              any emerging economy ready to turn trusted data into growth and investment.
            </p>
          </Reveal>
        </Step>

        {/* 29 Close */}
        <Step
          id="close"
          label="Close"
          className="overflow-hidden justify-start max-md:pt-0 md:pt-16"
        >
          <div className="relative -mx-6 mb-8 aspect-[16/9] md:absolute md:inset-0 md:mx-0 md:mb-0 md:aspect-auto">
            <Illustration
              variant="plate"
              src={floorFirstAsset.url}
              alt="Engraving: on the left, a mature economy's observatory stands on deep foundations of ledgers and records, its instruments feeding markets; in the centre, an island nation's instruments topple on bare, cracked ground; on the right, surveyors lay a level, sealed foundation so a first instrument can stand true and readable."
            />
          </div>
          <div
            className="pointer-events-none absolute inset-x-0 top-0 hidden h-[34%] bg-gradient-to-b from-paper-0/90 to-transparent md:block"
            aria-hidden
          />
          <div className="relative z-10 md:max-w-[60%]">
            <Reveal>
              <div className={MICRO}>GDPVision</div>
            </Reveal>
            <Reveal delay={120}>
              <h2 className="mt-6 font-display text-[clamp(2.4rem,4.2vw,4.4rem)] leading-[0.98] tracking-[-0.02em] text-ink-950">
                Build on trusted data. <i>Grow with confidence.</i>
              </h2>
            </Reveal>
            <div className="mt-6 inline-block rounded-lg bg-paper-0/90 px-5 py-4 shadow-sm">
              <Reveal delay={320}>
                <div className={cn(MICRO, "leading-7 text-ink-900")}>
                  Adam Anderson · adam@madebyopen.com · OPEN Interactive, St. Kitts &amp; Nevis ·
                  EVOVE LLC, Atlanta
                  <br />
                  gdpvision.com
                </div>
              </Reveal>
              <Reveal delay={480}>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link to="/" className="btn-secondary">
                    Back to gdpvision.com
                  </Link>
                  <a href="#cover" className="btn-ghost">
                    Start again
                  </a>
                </div>
              </Reveal>
              <Reveal delay={560}>
                <div className="mt-4 border-t border-line-200 pt-3">
                  <OwnershipNotice variant="footer" confidential className="text-[10px]" />
                </div>
              </Reveal>
            </div>
          </div>
        </Step>
      </main>
      <AskTheLedger
        countryCode="ATG"
        countryName="Antigua & Barbuda"
        defaultOpen={false}
        allowPin={!shareToken}
        ledgerLink={ledgerLink}
        askOverride={
          shareToken
            ? ({ data }) =>
                briefingAsk({
                  data: {
                    question: data.question,
                    sectorCode: data.sectorCode,
                    token: shareToken,
                  },
                })
            : undefined
        }
        transcribeOverride={
          shareToken
            ? ({ data }) =>
                briefingTranscribe({
                  data: { base64: data.base64, mime: data.mime, token: shareToken },
                })
            : undefined
        }
      />
      <BackToTopButton onBackToTop={goToTop} />
    </div>
  );
}
