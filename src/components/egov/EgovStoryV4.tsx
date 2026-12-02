// Chamber 09 v4 tour ("The 2030 Promise") story scenes. Read-only, shown only
// in ?present=1&scene=<id> mode on the Digital Government Studio route.
// Every figure here is sourced in docs/tours/chamber-09-v4.md; nothing is
// presented as live GDPVision data unless it is read from the saved plan.

import { Illustration } from "@/components/marketing/Illustration";
import egovHeroArt from "@/assets/illustrations/egov-hero.jpg.asset.json";
import briefingRoomArt from "@/assets/illustrations/bc-briefing-room.jpg.asset.json";
import { cn } from "@/lib/utils";

const UN_SOURCE = "Source: UN E-Government Survey 2026 (released 19 Nov 2026), via Antigua News Room, 23 Nov 2026";

const LADDER = [
  { country: "Trinidad and Tobago", rank: 70 },
  { country: "Dominican Republic", rank: 79 },
  { country: "St Kitts and Nevis", rank: 81 },
  { country: "Jamaica", rank: 98 },
  { country: "The Bahamas", rank: 100 },
  { country: "Saint Lucia", rank: 106 },
  { country: "Grenada", rank: 113 },
  { country: "Barbados", rank: 114 },
  { country: "St Vincent and the Grenadines", rank: 116 },
  { country: "Antigua and Barbuda", rank: 129, self: true },
];

const SCORES = [
  { label: "Skills of the population", value: 0.7189, note: "Human capital" },
  { label: "Telecoms networks", value: 0.6384, note: "Infrastructure" },
  { label: "Government services online", value: 0.3938, note: "Online Service Index", weak: true },
];

const STEPS = [
  { n: 1, title: "Set the scope", body: "Who the platform serves, and which services go first." },
  { n: 2, title: "Write the plan from your facts", body: "Eleven sections, each drafted from Second Brain 2.0 with its sources shown." },
  { n: 3, title: "Sign it off", body: "A second official must approve. Every step is recorded." },
  { n: 4, title: "Connect the website", body: "A national site that reads approved information only." },
];

const TAKEAWAYS: Record<string, { before: string; after: string }> = {
  "1": { before: "A ranking, a deadline, and no shared plan.", after: "One studio that turns the 2030 promise into a working plan." },
  "3": { before: "Weeks of workshops to agree the scope.", after: "Six audiences and first priorities agreed in one sitting." },
  "4": { before: "Consultant plans that go stale on a shelf.", after: "A plan tied to your own facts, which flags itself when they change." },
  "5": { before: "Nobody sure who approved what.", after: "Two-person sign-off, and an honest record when it was one." },
  "6": { before: "A letter to Customs, a wait, and a retyped spreadsheet.", after: "One record under government control, read with keys you can switch off." },
  "7": { before: "Twenty ministry websites and a counter in St John's.", after: "One national front door, built from the approved plan." },
};

function Frame({ eyebrow, children, tone = "paper" }: { eyebrow: string; children: React.ReactNode; tone?: "paper" | "soft" }) {
  return (
    <div className={cn("flex min-h-screen flex-col px-20 py-14", tone === "soft" ? "bg-paper-50" : "bg-paper-0")}>
      <div className="flex items-center justify-between border-b border-line-200 pb-4">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold-500">{eyebrow}</p>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-500">
          Chamber 09 · Digital Government Studio · Antigua &amp; Barbuda
        </p>
      </div>
      <div className="flex flex-1 flex-col justify-center">{children}</div>
    </div>
  );
}

function RankingScene() {
  return (
    <Frame eyebrow="The moment · November 2026">
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-16">
        <div data-tour-anchor="egov4-headline">
          <p className="font-mono text-sm uppercase tracking-[0.18em] text-ink-500">UN digital government ranking</p>
          <p className="mt-3 font-display text-[11rem] leading-none tabular-nums text-ink-950">129<span className="text-6xl align-top">th</span></p>
          <p className="mt-4 max-w-xl text-2xl leading-snug text-ink-800">
            Antigua and Barbuda, out of 193 countries — behind nine Caribbean neighbours.
          </p>
          <div data-tour-anchor="egov4-scores" className="mt-10 space-y-4 border-t border-line-200 pt-6">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-500">Look closer · score out of 1.00</p>
            {SCORES.map((s) => (
              <div key={s.label}>
                <div className="flex items-baseline justify-between">
                  <span className={cn("text-lg", s.weak ? "font-semibold text-ink-950" : "text-ink-800")}>{s.label}</span>
                  <span className={cn("font-mono text-2xl tabular-nums", s.weak ? "text-signal-negative" : "text-ink-950")}>
                    {s.value.toFixed(2)}
                  </span>
                </div>
                <div className="mt-1.5 h-3 w-full bg-paper-100">
                  <div className={cn("h-full", s.weak ? "bg-signal-negative" : "bg-gold-500")} style={{ width: `${s.value * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div data-tour-anchor="egov4-ladder" className="border border-line-200 bg-paper-50 p-8">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-500">Caribbean ranking · world position</p>
          <ol className="mt-5 space-y-2.5">
            {LADDER.map((r) => (
              <li key={r.country} className="grid grid-cols-[15rem_minmax(0,1fr)_3.5rem] items-center gap-4">
                <span className={cn("truncate text-base", r.self ? "font-semibold text-ink-950" : "text-ink-700")}>{r.country}</span>
                <span className="h-4 bg-paper-100">
                  <span
                    className={cn("block h-full", r.self ? "bg-signal-negative" : "bg-chamber-09")}
                    style={{ width: `${((193 - r.rank) / 193) * 100}%` }}
                  />
                </span>
                <span className={cn("text-right font-mono text-lg tabular-nums", r.self ? "text-signal-negative" : "text-ink-800")}>{r.rank}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-xs text-ink-500">Longer bar = higher world position. {UN_SOURCE}</p>
        </div>
      </div>
    </Frame>
  );
}

function DeadlineScene() {
  const events = [
    { when: "23 Oct 2026", what: "Digital Transformation Strategy launched with the UN", detail: "10 priority projects" },
    { when: "19 Nov 2026", what: "UN E-Government Survey published", detail: "Antigua and Barbuda 129th" },
    { when: "26 Nov 2026", what: "Prime Minister sets the deadline", detail: "Every government service online" },
    { when: "Budget 2027", what: "ICT Minister to set out the infrastructure", detail: "Upcoming" },
    { when: "2030", what: "The promise", detail: "All services online", goal: true },
  ];
  const needs = [
    "A clear roadmap for every ministry",
    "Government records that share information",
    "A government data centre",
  ];
  return (
    <Frame eyebrow="The stakes · the clock is running">
      <div data-tour-anchor="egov4-timeline" className="border border-line-200 bg-paper-50 px-10 py-8">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-500">From strategy to deadline</p>
        <ol className="relative mt-8 grid grid-cols-5 gap-6">
          <span aria-hidden className="absolute left-0 right-0 top-[9px] h-px bg-line-200" />
          {events.map((e) => (
            <li key={e.when} className="relative">
              <span className={cn("relative block h-5 w-5 rounded-full border-2 bg-paper-0", e.goal ? "border-signal-negative bg-signal-negative" : "border-chamber-09")} />
              <p className={cn("mt-4 font-mono text-sm tabular-nums", e.goal ? "text-signal-negative" : "text-ink-500")}>{e.when}</p>
              <p className={cn("mt-1 leading-snug text-ink-950", e.goal ? "font-display text-5xl" : "text-lg")}>{e.goal ? "2030" : e.what}</p>
              <p className="mt-1 text-sm text-ink-600">{e.goal ? e.what + " · " + e.detail : e.detail}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-10 grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-start gap-12">
        <div data-tour-anchor="egov4-needs">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-500">What the ICT Minister says it takes</p>
          <ul className="mt-4 space-y-3">
            {needs.map((n, i) => (
              <li key={n} className="flex items-baseline gap-4 border-b border-line-100 pb-3 text-2xl text-ink-950">
                <span className="font-mono text-base text-gold-500">0{i + 1}</span>
                {n}
              </li>
            ))}
          </ul>
          <p className="mt-6 font-display text-2xl italic text-ink-800">“That’s a tall order, but one that can be achieved.”</p>
          <p className="mt-1 text-sm text-ink-500">Hon. Melford Nicholas, Minister of ICTs · Pointe FM, via Antigua News Room, 26 Nov 2026</p>
        </div>
        <Illustration src={egovHeroArt.url} alt="Engraving of a government portico becoming screens" variant="aside" className="w-full max-w-md justify-self-end" />
      </div>
    </Frame>
  );
}

function HowScene({ step }: { step: number }) {
  return (
    <Frame eyebrow={step ? `How Chamber 09 works · step ${step} of 4` : "What Chamber 09 does"} tone="soft">
      <p data-tour-anchor="egov4-how-sentence" className="max-w-6xl font-display text-5xl leading-tight text-ink-950">
        Chamber 09 writes your country’s digital government plan from your own trusted data, gets it signed off by
        named officials, and connects it to a live national website.
      </p>
      <ol data-tour-anchor="egov4-how" className="mt-14 grid grid-cols-4 gap-6">
        {STEPS.map((s) => {
          const active = step === s.n;
          const dim = step > 0 && !active;
          return (
            <li
              key={s.n}
              data-tour-anchor={`egov4-how-step-${s.n}`}
              className={cn(
                "border-t-4 bg-paper-0 p-7 transition-opacity",
                active ? "border-gold-500" : "border-chamber-09",
                dim && "opacity-40",
              )}
            >
              <p className="font-mono text-sm text-gold-500">STEP {s.n}</p>
              <p className="mt-3 font-display text-3xl leading-tight text-ink-950">{s.title}</p>
              <p className="mt-3 text-lg leading-snug text-ink-700">{s.body}</p>
            </li>
          );
        })}
      </ol>
      <p className="mt-8 font-mono text-xs uppercase tracking-[0.16em] text-ink-500">
        Second Brain 2.0 → plan → sign-off → national website
      </p>
    </Frame>
  );
}

function ExchangeScene() {
  return (
    <Frame eyebrow="The Minister’s own example · records that share information">
      <p className="max-w-5xl font-display text-5xl leading-tight text-ink-950">
        “How much poultry did we import — and from where?”
      </p>
      <p className="mt-3 text-lg text-ink-600">The Trade Ministry’s question, as described by the ICT Minister, 26 Nov 2026.</p>
      <div className="mt-12 grid grid-cols-2 gap-10">
        <div data-tour-anchor="egov4-before" className="border border-line-200 bg-paper-50 p-8">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-500">Today</p>
          <ol className="mt-6 space-y-5">
            {["Trade writes to Customs", "The request waits in a queue", "Someone retypes a spreadsheet", "The figure is already out of date"].map((t, i) => (
              <li key={t} className="flex items-center gap-5 text-xl text-ink-800">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-200 font-mono text-sm text-ink-500">{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
        </div>
        <div data-tour-anchor="egov4-with" className="border-2 border-chamber-09 bg-paper-0 p-8">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-chamber-09">With GDPVision</p>
          <div className="mt-6 grid grid-cols-[1fr_auto_1.2fr_auto_1fr] items-center gap-3 text-center">
            <div className="border border-line-200 p-4">
              <p className="text-lg font-semibold text-ink-950">Customs</p>
              <p className="text-sm text-ink-600">records imports once</p>
            </div>
            <span className="font-mono text-2xl text-ink-400">→</span>
            <div className="border-2 border-gold-500 bg-paper-50 p-4">
              <p className="text-lg font-semibold text-ink-950">Second Brain 2.0</p>
              <p className="text-sm text-ink-600">one record, under government control</p>
            </div>
            <span className="font-mono text-2xl text-ink-400">→</span>
            <div className="border border-line-200 p-4">
              <p className="text-lg font-semibold text-ink-950">Trade</p>
              <p className="text-sm text-ink-600">sees the approved figure</p>
            </div>
          </div>
          <p className="mt-8 border-t border-line-200 pt-5 text-lg text-ink-800">
            The national website reads the same record — approved information only, through a key your ICT team can
            limit or switch off.
          </p>
          <p className="mt-3 text-xs uppercase tracking-wider text-ink-500">Illustrative example of the flow</p>
        </div>
      </div>
    </Frame>
  );
}

function DesksScene() {
  const desks = [
    { who: "Cabinet", gets: "One roadmap to hold every ministry to" },
    { who: "Finance", gets: "A costed roadmap to budget against" },
    { who: "ICT Ministry", gets: "A blueprint and a secure connection" },
    { who: "Line ministries", gets: "Their own services, in order" },
    { who: "Press office", gets: "One public source of truth" },
  ];
  return (
    <Frame eyebrow="The result · for the whole administration">
      <div data-tour-anchor="egov4-result">
      <p className="font-mono text-sm uppercase tracking-[0.16em] text-signal-negative">Today · 129th in the UN E-Government Survey 2026</p>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-12">
        <p className="max-w-5xl font-display text-5xl leading-tight text-ink-950">
          The plan, the proof and the platform — on your government’s own terms.
        </p>
        <Illustration src={briefingRoomArt.url} alt="Engraving of a briefing room" variant="aside" className="w-72" />
      </div>
      <ol data-tour-anchor="egov4-desks" className="mt-12 grid grid-cols-5 gap-5">
        {desks.map((d, i) => (
          <li key={d.who} data-tour-anchor={`egov4-desk-${i + 1}`} className="border-t-4 border-chamber-09 bg-paper-50 p-6">
            <p className="font-mono text-xs text-gold-500">0{i + 1}</p>
            <p className="mt-2 font-display text-3xl text-ink-950">{d.who}</p>
            <p className="mt-2 text-lg leading-snug text-ink-700">{d.gets}</p>
          </li>
        ))}
      </ol>
      </div>
      <p className="mt-10 font-mono text-sm uppercase tracking-[0.16em] text-ink-500">
        GDPVision · The Economic Growth &amp; Development Engine · capability, not a promise of growth
      </p>
    </Frame>
  );
}

function TakeawayScene({ n }: { n: string }) {
  const t = TAKEAWAYS[n];
  if (!t) return null;
  return (
    <Frame eyebrow={`Chapter ${n} · in one line`} tone="soft">
      <div data-tour-anchor="egov4-takeaway" className="grid grid-cols-2 gap-10">
        <div className="border-l-4 border-line-200 py-4 pl-8">
          <p className="font-mono text-sm uppercase tracking-[0.18em] text-ink-500">Before</p>
          <p className="mt-4 font-display text-4xl leading-snug text-ink-600">{t.before}</p>
        </div>
        <div className="border-l-4 border-gold-500 py-4 pl-8">
          <p className="font-mono text-sm uppercase tracking-[0.18em] text-gold-500">With Chamber 09</p>
          <p className="mt-4 font-display text-4xl leading-snug text-ink-950">{t.after}</p>
        </div>
      </div>
    </Frame>
  );
}

export function EgovStoryScene({ scene, step, n }: { scene: string; step: number; n: string }) {
  switch (scene) {
    case "ranking":
      return <RankingScene />;
    case "deadline":
      return <DeadlineScene />;
    case "how":
      return <HowScene step={step} />;
    case "exchange":
      return <ExchangeScene />;
    case "desks":
      return <DesksScene />;
    case "takeaway":
      return <TakeawayScene n={n} />;
    default:
      return null;
  }
}
