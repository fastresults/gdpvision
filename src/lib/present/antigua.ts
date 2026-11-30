// @domain marketing
// @tables none
// @ui src/components/present/AntiguaDeck.tsx
//
// Copy and sourced facts for the government briefing at /present-antigua.
// The deck follows one line of argument: the country's position, what a
// prepared government can do, then GDPVision as a standard, an instrument and
// a channel. Every figure in OPENING_FACTS names its public source; update the
// source line whenever a figure changes.

export const ANTIGUA = {
  code: "ATG",
  name: "Antigua and Barbuda",
  short: "Antigua & Barbuda",
  briefingDate: "December 2026",
} as const;

export interface SourcedFact {
  figure: string;
  statement: string;
  source: string;
}

/** Step 01. Public record only; nothing here comes from government systems. */
export const OPENING_FACTS: SourcedFact[] = [
  {
    figure: "25 June 2026",
    statement:
      "The European Commission writes to the Prime Minister asking that the Citizenship by Investment Programme be phased out.",
    source: "Government of Antigua and Barbuda statement, 7 July 2026, reported by CMC",
  },
  {
    figure: "1 June 2028",
    statement:
      "The date Brussels has asked for. No visa suspension has been enacted, and the programme remains open while talks continue.",
    source: "Regulation (EU) 2025/2441; Government statements, July to November 2026",
  },
  {
    figure: "Nearly 60%",
    statement: "The share of non-tax revenue the programme has provided.",
    source: "US Department of State, Investment Climate Statement 2023",
  },
  {
    figure: "Nearly 5% of GDP",
    statement:
      "The 2025 primary balance, which the IMF says was helped by stronger programme inflows.",
    source: "IMF, 2026 Article IV consultation, May 2026",
  },
];

/** Step 03. */
export const HARD_PARTS: { title: string; body: string }[] = [
  {
    title: "The timetable is set elsewhere.",
    body: "A small state can argue its case, and should. It cannot legislate another government's deadline away.",
  },
  {
    title: "New investment is slow to pay.",
    body: "A hotel, a new industry or a trained workforce takes years before it pays into the Treasury. Whatever replaces exposed revenue has to start early.",
  },
  {
    title: "The numbers arrive late.",
    body: "GDP is published once a year. Ministry figures sit in separate files and formats. Cabinet is asked to decide on a picture of last year.",
  },
];

/** Step 04. */
export const PREPARED: { title: string; body: string }[] = [
  {
    title: "Show the gap, year by year.",
    body: "How much revenue is exposed, and when, under each outcome of the talks.",
  },
  {
    title: "Show a priced book of replacements.",
    body: "Each investment with the capital it needs, the income it returns and how long it takes.",
  },
  {
    title: "Score its own readiness.",
    body: "Land, law, skills, incentives and institutions, so an investor's first questions already have answers.",
  },
  {
    title: "Sequence the work.",
    body: "A small state cannot start everything at once. The order is the plan.",
  },
];

/** Step 05. `step` is the id of the step that opens each part. */
export const THREE_PARTS: { name: string; line: string; detail: string; step: string }[] = [
  {
    name: "A standard",
    line: "How the country measures itself.",
    detail:
      "One national record, with every figure sourced, graded and lined up with the bodies lenders and investors already read.",
    step: "standard",
  },
  {
    name: "An instrument",
    line: "How Cabinet decides.",
    detail:
      "Four engines and ten Chambers that take a decision from the data, through its options, to an owned commitment.",
    step: "instrument",
  },
  {
    name: "A channel",
    line: "How the plan reaches capital.",
    detail:
      "Sector summits and investor data rooms that put the country's propositions in front of the people who fund them.",
    step: "channel",
  },
];

/** Step 06. */
export const STANDARD_POINTS: { title: string; body: string }[] = [
  {
    title: "Collected once",
    body: "Ministry, central bank and international figures brought into a single national record, instead of a different number in every file.",
  },
  {
    title: "Sourced and graded",
    body: "Every figure carries where it came from, how it was worked out, how far to trust it and its date.",
  },
  {
    title: "Measured against the world",
    body: "Lined up with the IMF, the World Bank, the UN and the other measuring bodies, and with Caribbean benchmarking indices.",
  },
];

/**
 * Step 07. The ten Chambers grouped under the five things a Cabinet already
 * does. Chamber titles are read from `CHAMBERS` by index so they never drift.
 */
export const DECISION_LOOP: { verb: string; question: string; chambers: string[] }[] = [
  { verb: "Know", question: "What can the nation prove?", chambers: ["01", "02"] },
  { verb: "Rehearse", question: "What happens if we commit?", chambers: ["03", "04", "10"] },
  { verb: "Decide", question: "What did Cabinet agree, and who owns it?", chambers: ["06"] },
  { verb: "Explain", question: "What do we say, and will it land?", chambers: ["05", "07", "09"] },
  { verb: "Score", question: "Is it being delivered?", chambers: ["08"] },
];

/** Step 08. The fourth stage is the Cabinet Room picking the work up. */
export const DECISION_CLOSE = {
  stage: "Cabinet commitment",
  note: "An owner, conditions and a review date, on the record.",
};

/** Step 10. */
export const GUARANTEES: { title: string; body: string }[] = [
  {
    title: "The government owns its data.",
    body: "Antigua and Barbuda runs on its own separate system, with its own database, storage and keys. No other country's system can read it.",
  },
  {
    title: "Every number traces to its source.",
    body: "Ask where a figure came from and the answer is a document. If a number can't be sourced, the system says so.",
  },
  {
    title: "Nothing is released without a named person deciding.",
    body: "The system drafts and prices. Ministers decide. It never publishes, sends or commits on the government's behalf.",
  },
];

/** Step 11. */
export const TRACK_RECORD: { year: string; title: string; body: string }[] = [
  {
    year: "Since 2009",
    title: "Caribbean Investment Summit",
    body: "Convened by OPEN Interactive every year since 2009. The room where the region's investment propositions meet capital.",
  },
  {
    year: "St. Kitts & Nevis",
    title: "Digital government at national scale",
    body: "National digital infrastructure delivered with the Office of the Prime Minister.",
  },
  {
    year: "Saint Lucia",
    title: "The first working decision engine",
    body: "A live national model, briefing library and voice console. GDPVision is built on what it proved.",
  },
  {
    year: "Antigua & Barbuda",
    title: "Running today",
    body: "The live demonstration country for GDPVision, with its national record and ten Chambers in place.",
  },
];

/** Step 12. */
export const FIRST_STEP: string[] = [
  "One live decision, chosen by the government.",
  "The national record set up underneath it from day one.",
  "A fixed period, with the test for what follows agreed at the start.",
];
