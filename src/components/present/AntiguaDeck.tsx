import { Fragment, useState } from "react";
import { Link } from "@tanstack/react-router";
import { chamberByIndex } from "@/lib/chambers";
import { GDP_EVENTS } from "@/lib/present/events";
import { chamberDemo } from "@/lib/present/chambers";
import {
  ANTIGUA,
  DECISION_CLOSE,
  DECISION_LOOP,
  FIRST_STEP,
  GUARANTEES,
  HARD_PARTS,
  OPENING_FACTS,
  PREPARED,
  STANDARD_POINTS,
  THREE_PARTS,
  TRACK_RECORD,
} from "@/lib/present/antigua";
import sealAsset from "@/assets/favicon-seal.png.asset.json";
import { cn } from "@/lib/utils";
import { BriefingShell, H2, LEDE, MICRO, Reveal, Step, useInView } from "./BriefingKit";
import { ChamberGlyph } from "./ChamberGlyph";
import { AntiguaWalkthrough } from "./AntiguaWalkthrough";
import { TourPlayer } from "./TourPlayer";

/**
 * The government briefing at /present-antigua. Twelve steps, one argument:
 * the country's position, what a prepared government can do, then GDPVision
 * as a standard, an instrument and a channel. The full walk through every
 * Chamber and summit stays at /present; this deck tours one Chamber.
 * Copy and sourced facts live in src/lib/present/antigua.ts.
 */

const CARD = "h-full rounded-xl border border-line-200 bg-paper-0 p-6";
const WEDGE = "04";
const ANTIGUA_EVENTS = GDP_EVENTS.filter((ev) => ev.venue.includes("Antigua"));
const NUMBER_WORDS = [
  "no",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
];
const inWords = (n: number) => NUMBER_WORDS[n] ?? String(n);

function Kicker({ n, children }: { n: number; children: string }) {
  return (
    <Reveal>
      <div className={MICRO}>
        {String(n).padStart(2, "0")} · {children}
      </div>
    </Reveal>
  );
}

function DecisionStep() {
  const chamber = chamberByIndex(WEDGE);
  const demo = chamberDemo(WEDGE);
  const [ref, on] = useInView<HTMLElement>(0.4);
  const [wide, setWide] = useState(false);
  if (!chamber || !demo) return null;
  const stages = [
    ...demo.stages.map((stage) => ({ stage, note: "" })),
    { stage: DECISION_CLOSE.stage, note: DECISION_CLOSE.note },
  ];

  return (
    <section
      id="decision"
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
        <div className={cn("lg:pl-24 lg:pr-10", wide && "hidden")}>
          <Kicker n={8}>One decision, start to finish</Kicker>
          <Reveal delay={100}>
            <h2 className={cn(H2, "mt-4 text-[clamp(1.9rem,3.4vw,3.2rem)] leading-[1.05]")}>
              What replaces the exposed revenue?
            </h2>
          </Reveal>
          <Reveal delay={220}>
            <p className={cn(LEDE, "mt-4 text-[clamp(1rem,1.2vw,1.15rem)]")}>
              The question worked through for {ANTIGUA.name}, in the Chamber built for it. Four
              stages take it from a number to a commitment Cabinet can track.
            </p>
          </Reveal>
          <ol className="mt-7 space-y-3">
            {stages.map((s, i) => (
              <Reveal key={s.stage} delay={340 + i * 120}>
                <li className="flex items-baseline gap-4 border-t border-line-200 pt-3">
                  <span
                    className="font-mono text-sm"
                    style={{ color: `var(${chamber.accentVar})` }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="text-lg text-ink-950">{s.stage}</span>
                    {s.note ? (
                      <span className="mt-1 block text-sm leading-relaxed text-ink-500">
                        {s.note}
                      </span>
                    ) : null}
                  </span>
                </li>
              </Reveal>
            ))}
          </ol>
          <Reveal delay={900}>
            <div className="mt-6 flex items-center gap-3">
              <ChamberGlyph index={chamber.index} accentVar={chamber.accentVar} size={32} />
              <div className={MICRO}>
                Chamber {chamber.index} · {chamber.title}
              </div>
            </div>
          </Reveal>
        </div>
        <div className="prs-rise min-w-0 w-full" style={{ animationDelay: "200ms" }}>
          <TourPlayer
            cardKey={`present:chamber-${chamber.index}`}
            livePath={demo.path}
            title={`Chamber ${chamber.index} · ${chamber.title}`}
            accentVar={chamber.accentVar}
            wide={wide}
            onWide={() => setWide(true)}
            onNarrow={() => setWide(false)}
          />
        </div>
      </div>
    </section>
  );
}

export function AntiguaDeck() {
  return (
    <BriefingShell tag={`Briefing · ${ANTIGUA.short}`}>
      {/* Cover */}
      <Step id="cover" className="pt-28">
        <Reveal className="mb-10 flex justify-center md:justify-start">
          <img
            src={sealAsset.url}
            alt="GDPVision seal: Instrument of State"
            width={1319}
            height={1341}
            className="h-auto w-[min(clamp(200px,28vh,320px),60%)]"
            decoding="async"
          />
        </Reveal>
        <Reveal delay={120}>
          <div className={MICRO}>
            A briefing for the Government of {ANTIGUA.name} · {ANTIGUA.briefingDate}
          </div>
        </Reveal>
        <Reveal delay={220}>
          <h1 className="mt-6 font-display text-[clamp(3rem,7vw,7rem)] leading-[0.96] tracking-[-0.02em] text-ink-950">
            GDPVision
          </h1>
        </Reveal>
        <Reveal delay={260}>
          <p className="mt-4 max-w-5xl font-display text-[clamp(1.5rem,2.6vw,2.4rem)] leading-tight text-ink-900">
            A priced plan for the revenue the country depends on, ready before anyone else sets the
            date.
          </p>
        </Reveal>
        <Reveal delay={400}>
          <div className={cn(MICRO, "mt-10 leading-7")}>
            Adam Anderson · OPEN Interactive · adam@madebyopen.com
            <br />
            Use the arrow keys or space to move through the briefing.
          </div>
        </Reveal>
      </Step>

      {/* 01 Where things stand */}
      <Step id="position" tone="tint">
        <Kicker n={1}>Where things stand</Kicker>
        <Reveal delay={100}>
          <h2 className={cn(H2, "mt-5 max-w-5xl")}>
            A request from Brussels, and a programme the country still relies on.
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {OPENING_FACTS.map((fact, i) => (
            <Reveal key={fact.figure} delay={260 + i * 120}>
              <div className={cn(CARD, "flex flex-col")}>
                <div className="font-display text-[clamp(1.6rem,2.2vw,2.2rem)] leading-tight text-ink-950">
                  {fact.figure}
                </div>
                <p className="mt-3 flex-1 text-base leading-relaxed text-ink-700">
                  {fact.statement}
                </p>
                <div className="mt-5 border-t border-line-200 pt-3 font-mono text-[10px] uppercase leading-5 tracking-[0.14em] text-ink-500">
                  Source · {fact.source}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={800}>
          <p className={cn(MICRO, "mt-8")}>
            Public record only. Every figure in this briefing names where it came from.
          </p>
        </Reveal>
      </Step>

      {/* Guided full-screen walkthrough */}
      <Step id="walkthrough">
        <Reveal>
          <div className={MICRO}>Guided walkthrough · Antigua & Barbuda</div>
        </Reveal>
        <Reveal delay={100}>
          <h2 className={cn(H2, "mt-5 max-w-5xl")}>
            Watch how GDPVision works—from trusted data to Cabinet delivery.
          </h2>
        </Reveal>
        <Reveal delay={180}>
          <p className={cn(LEDE, "mt-4 max-w-3xl")}>
            Start with the full narrated walkthrough filmed on Antigua & Barbuda, or open a
            mission to see how the Chambers work together.
          </p>
        </Reveal>
        <AntiguaWalkthrough />
      </Step>

      {/* 02 The real exposure */}
      <Step id="exposure">
        <Kicker n={2}>The real exposure</Kicker>
        <Reveal delay={100}>
          <h2 className={cn(H2, "mt-5 max-w-5xl")}>
            The date is still being argued. <i>The dependency isn't.</i>
          </h2>
        </Reveal>
        <Reveal delay={260}>
          <p className={cn(LEDE, "mt-8 max-w-4xl")}>
            The Prime Minister has said the programme cannot be given up without credible
            replacement revenue. That is the right test, and today nobody can show the replacement
            as a costed plan.
          </p>
        </Reveal>
        <Reveal delay={400}>
          <p className={cn(LEDE, "mt-5 max-w-4xl")}>
            With that plan in hand, {ANTIGUA.name} negotiates from strength. If the programme stays,
            the country has a growth plan. If it narrows, the country has its answer.
          </p>
        </Reveal>
      </Step>

      {/* 03 Why it is hard */}
      <Step id="hard" tone="tint">
        <Kicker n={3}>Why this is hard</Kicker>
        <Reveal delay={100}>
          <h2 className={cn(H2, "mt-5 max-w-5xl")}>Three things make the plan hard to build.</h2>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {HARD_PARTS.map((part, i) => (
            <Reveal key={part.title} delay={260 + i * 140}>
              <div className={CARD}>
                <div className={MICRO}>{String(i + 1).padStart(2, "0")}</div>
                <div className="mt-3 font-display text-2xl leading-snug text-ink-950">
                  {part.title}
                </div>
                <p className="mt-3 text-base leading-relaxed text-ink-700">{part.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={760}>
          <p className={cn(LEDE, "mt-10 max-w-4xl")}>
            None of this is a failure of will. Government has the people and the intent. What it
            lacks is the instrument.
          </p>
        </Reveal>
      </Step>

      {/* 04 What prepared looks like */}
      <Step id="prepared">
        <Kicker n={4}>What prepared looks like</Kicker>
        <Reveal delay={100}>
          <h2 className={cn(H2, "mt-5 max-w-5xl")}>
            Four things a prepared government can do on demand.
          </h2>
        </Reveal>
        <div className="relative mt-14 grid gap-10 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          <div
            className="absolute left-3 top-0 bottom-0 w-px bg-line-200 md:left-0 md:right-0 md:top-3 md:h-px md:w-auto"
            aria-hidden
          />
          {PREPARED.map((item, i) => (
            <Reveal
              key={item.title}
              delay={260 + i * 120}
              className="relative pl-10 md:pl-0 md:pt-8"
            >
              <div className="absolute left-0 top-0 flex h-6 w-6 items-center justify-center rounded-full border border-ink-950 bg-paper-0 font-mono text-[9px] text-ink-950">
                {String(i + 1).padStart(2, "0")}
              </div>
              <div className="font-display text-2xl leading-snug text-ink-950">{item.title}</div>
              <p className="mt-3 text-base leading-relaxed text-ink-700">{item.body}</p>
            </Reveal>
          ))}
        </div>
        <Reveal delay={800}>
          <p className={cn(LEDE, "mt-12 max-w-4xl text-ink-500")}>
            On demand means in the Cabinet meeting, not six weeks after a study is commissioned.
          </p>
        </Reveal>
      </Step>

      {/* 05 GDPVision in one picture */}
      <Step id="picture" tone="tint">
        <Kicker n={5}>GDPVision in one picture</Kicker>
        <Reveal delay={100}>
          <h2 className={cn(H2, "mt-5 max-w-5xl")}>A standard, an instrument and a channel.</h2>
        </Reveal>
        <div className="mt-14 grid items-stretch gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {THREE_PARTS.map((part, i) => (
            <Fragment key={part.name}>
              {i > 0 ? (
                <Reveal delay={400 + i * 300} className="hidden items-center md:flex">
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
              <Reveal delay={260 + i * 300}>
                <a
                  href={`#${part.step}`}
                  className="block h-full rounded-xl border-2 border-ink-950 bg-paper-0 p-7 transition-colors hover:bg-paper-100"
                >
                  <div className={cn(MICRO, "text-ink-950")}>{String(i + 1).padStart(2, "0")}</div>
                  <div className="mt-3 font-display text-[clamp(1.8rem,2.6vw,2.6rem)] leading-tight text-ink-950">
                    {part.name}
                  </div>
                  <p className="mt-2 text-lg leading-snug text-ink-900">{part.line}</p>
                  <p className="mt-4 text-base leading-relaxed text-ink-700">{part.detail}</p>
                </a>
              </Reveal>
            </Fragment>
          ))}
        </div>
        <Reveal delay={1200}>
          <p className={cn(LEDE, "mt-12 max-w-4xl")}>
            Trusted data sets the standard. The instrument turns it into decisions. The channel
            brings investors to the table.
          </p>
        </Reveal>
      </Step>

      {/* 06 The standard */}
      <Step id="standard">
        <Kicker n={6}>The standard</Kicker>
        <Reveal delay={100}>
          <h2 className={cn(H2, "mt-5 max-w-5xl")}>
            One set of national numbers <i>the world can check.</i>
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STANDARD_POINTS.map((point, i) => (
            <Reveal key={point.title} delay={260 + i * 140}>
              <div className={CARD}>
                <div className="font-display text-2xl text-ink-950">{point.title}</div>
                <p className="mt-3 text-base leading-relaxed text-ink-700">{point.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={760}>
          <p className={cn(LEDE, "mt-10 max-w-4xl")}>
            What it changes: how lenders, rating agencies, regulators and investors read{" "}
            {ANTIGUA.name}. They spend less time questioning the numbers and more time on the
            projects.
          </p>
        </Reveal>
      </Step>

      {/* 07 The instrument */}
      <Step id="instrument" tone="tint">
        <Kicker n={7}>The instrument</Kicker>
        <Reveal delay={100}>
          <h2 className={cn(H2, "mt-5")}>Know. Rehearse. Decide. Explain. Score.</h2>
        </Reveal>
        <Reveal delay={240}>
          <p className={cn(LEDE, "mt-5 max-w-4xl")}>
            This is the work Cabinet already does, given one record to do it from. The ten Chambers
            sit underneath, each a workspace for one part of the job.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {DECISION_LOOP.map((stage, i) => (
            <Reveal key={stage.verb} delay={380 + i * 130}>
              <div className={cn(CARD, "border-t-2 border-t-ink-950 p-5")}>
                <div className={MICRO}>{String(i + 1).padStart(2, "0")}</div>
                <div className="mt-2 font-display text-[clamp(1.6rem,2.2vw,2.2rem)] text-ink-950">
                  {stage.verb}
                </div>
                <p className="mt-2 text-base leading-snug text-ink-900">{stage.question}</p>
                <ul className="mt-5 space-y-3 border-t border-line-200 pt-4">
                  {stage.chambers.map((index) => {
                    const c = chamberByIndex(index);
                    if (!c) return null;
                    return (
                      <li key={index} className="flex items-start gap-3">
                        <ChamberGlyph index={c.index} accentVar={c.accentVar} size={22} />
                        <span className="text-sm leading-snug text-ink-700">
                          <span className="font-mono text-[11px] text-ink-500">{c.index}</span>{" "}
                          {c.title}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={1100}>
          <p className={cn(MICRO, "mt-8")}>The instrument drafts and prices. Ministers decide.</p>
        </Reveal>
      </Step>

      {/* 08 One decision, live */}
      <DecisionStep />

      {/* 09 The channel */}
      <Step id="channel" tone="tint">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div>
            <Kicker n={9}>The channel</Kicker>
            <Reveal delay={100}>
              <h2 className={cn(H2, "mt-5")}>
                A plan in a document <i>attracts nothing.</i>
              </h2>
            </Reveal>
            <Reveal delay={260}>
              <p className={cn(LEDE, "mt-8")}>
                An investment proposition has to be put in front of capital, in a room where deals
                are done. The sector summits are that room, and {inWords(ANTIGUA_EVENTS.length)} of
                the {inWords(GDP_EVENTS.length)} are held in Antigua.
              </p>
            </Reveal>
            <Reveal delay={400}>
              <p className={cn(LEDE, "mt-5 text-ink-500")}>
                Between summits, ministers share verified sector briefs with qualified investors
                through governed data rooms, and advisers work beside government from the first
                figure to the signed deal.
              </p>
            </Reveal>
          </div>
          <div>
            <Reveal delay={300}>
              <div className={MICRO}>Sector summits in Antigua</div>
            </Reveal>
            <div className="mt-4 divide-y divide-line-200 border-y border-line-200">
              {ANTIGUA_EVENTS.map((ev, i) => (
                <Reveal key={ev.id} delay={400 + i * 80}>
                  <div className="grid gap-1 py-3 md:grid-cols-[190px_1fr] md:items-baseline">
                    <span className={cn(MICRO, "text-ink-700")}>{ev.dates}</span>
                    <span>
                      <span className="text-lg text-ink-900">{ev.name}</span>
                      <span className={cn(MICRO, "mt-1 block")}>Sector · {ev.sector}</span>
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </Step>

      {/* 10 Three guarantees */}
      <Step id="guarantees">
        <Kicker n={10}>Three guarantees</Kicker>
        <Reveal delay={100}>
          <h2 className={cn(H2, "mt-5 max-w-5xl")}>
            What has to be true before anything else is heard.
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {GUARANTEES.map((g, i) => (
            <Reveal key={g.title} delay={260 + i * 160}>
              <div className={cn(CARD, "border-l-2 border-l-ink-950")}>
                <div className={MICRO}>{String(i + 1).padStart(2, "0")}</div>
                <div className="mt-3 font-display text-2xl leading-snug text-ink-950">
                  {g.title}
                </div>
                <p className="mt-3 text-base leading-relaxed text-ink-700">{g.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Step>

      {/* 11 Who is behind it */}
      <Step id="record" tone="tint">
        <Kicker n={11}>Who is behind it</Kicker>
        <Reveal delay={100}>
          <h2 className={cn(H2, "mt-5 max-w-5xl")}>
            OPEN Interactive. In Caribbean government rooms since 2009.
          </h2>
        </Reveal>
        <div className="mt-12 divide-y divide-line-200 border-y border-line-200">
          {TRACK_RECORD.map((row, i) => (
            <Reveal key={row.title} delay={260 + i * 120}>
              <div className="grid gap-2 py-5 md:grid-cols-[200px_320px_1fr] md:items-baseline">
                <span className={cn(MICRO, "text-ink-700")}>{row.year}</span>
                <span className="font-display text-xl text-ink-950">{row.title}</span>
                <span className="text-base leading-relaxed text-ink-700">{row.body}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </Step>

      {/* 12 The first step */}
      <Step id="first-step">
        <Kicker n={12}>The first step</Kicker>
        <Reveal delay={100}>
          <h2 className="mt-6 font-display text-[clamp(2.8rem,6vw,6rem)] leading-[0.98] tracking-[-0.02em] text-ink-950">
            Start with <i>one decision.</i>
          </h2>
        </Reveal>
        <ul className="mt-10 max-w-3xl space-y-4">
          {FIRST_STEP.map((line, i) => (
            <Reveal key={line} delay={300 + i * 140}>
              <li className="flex items-baseline gap-4 border-t border-line-200 pt-4">
                <span className="font-mono text-sm text-ink-500">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={LEDE}>{line}</span>
              </li>
            </Reveal>
          ))}
        </ul>
        <Reveal delay={800}>
          <div className={cn(MICRO, "mt-12 leading-7 text-ink-900")}>
            Adam Anderson · adam@madebyopen.com · OPEN Interactive, St. Kitts &amp; Nevis
            <br />
            gdpvision.com
          </div>
        </Reveal>
        <Reveal delay={920}>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/present" className="btn-secondary">
              Open the full briefing
            </Link>
            <a href="#cover" className="btn-ghost">
              Start again
            </a>
          </div>
        </Reveal>
      </Step>
    </BriefingShell>
  );
}
