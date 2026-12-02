// Puck-narrated walkthrough manifest for By Chamber flagship examples.
// Keyed by stable journey.id (never display captions).
import type { NarrationClip } from "./narration";

import chamber_00_intro from "@/assets/narration/chamber/chamber_00_intro.mp3.asset.json";
import chamber_99_outro from "@/assets/narration/chamber/chamber_99_outro.mp3.asset.json";
import c_01_a0 from "@/assets/narration/chamber/01_a0.mp3.asset.json";
import c_01_a1 from "@/assets/narration/chamber/01_a1.mp3.asset.json";
import c_01_a2 from "@/assets/narration/chamber/01_a2.mp3.asset.json";
import c_01_a3 from "@/assets/narration/chamber/01_a3.mp3.asset.json";
import c_01_a4 from "@/assets/narration/chamber/01_a4.mp3.asset.json";
import c_01_a5 from "@/assets/narration/chamber/01_a5.mp3.asset.json";
import c_02_a0 from "@/assets/narration/chamber/02_a0.mp3.asset.json";
import c_02_a1 from "@/assets/narration/chamber/02_a1.mp3.asset.json";
import c_02_a2 from "@/assets/narration/chamber/02_a2.mp3.asset.json";
import c_02_a3 from "@/assets/narration/chamber/02_a3.mp3.asset.json";
import c_02_a4 from "@/assets/narration/chamber/02_a4.mp3.asset.json";
import c_02_a5 from "@/assets/narration/chamber/02_a5.mp3.asset.json";
import c_03_a0 from "@/assets/narration/chamber/03_a0.mp3.asset.json";
import c_03_a1 from "@/assets/narration/chamber/03_a1.mp3.asset.json";
import c_03_a2 from "@/assets/narration/chamber/03_a2.mp3.asset.json";
import c_03_a3 from "@/assets/narration/chamber/03_a3.mp3.asset.json";
import c_03_a4 from "@/assets/narration/chamber/03_a4.mp3.asset.json";
import c_03_a5 from "@/assets/narration/chamber/03_a5.mp3.asset.json";
import c_04_a0 from "@/assets/narration/chamber/04_a0.mp3.asset.json";
import c_04_a1 from "@/assets/narration/chamber/04_a1.mp3.asset.json";
import c_04_a2 from "@/assets/narration/chamber/04_a2.mp3.asset.json";
import c_04_a3 from "@/assets/narration/chamber/04_a3.mp3.asset.json";
import c_04_a4 from "@/assets/narration/chamber/04_a4.mp3.asset.json";
import c_04_a5 from "@/assets/narration/chamber/04_a5.mp3.asset.json";
import c_05_a0 from "@/assets/narration/chamber/05_a0.mp3.asset.json";
import c_05_a1 from "@/assets/narration/chamber/05_a1.mp3.asset.json";
import c_05_a2 from "@/assets/narration/chamber/05_a2.mp3.asset.json";
import c_05_a3 from "@/assets/narration/chamber/05_a3.mp3.asset.json";
import c_05_a4 from "@/assets/narration/chamber/05_a4.mp3.asset.json";
import c_05_a5 from "@/assets/narration/chamber/05_a5.mp3.asset.json";
import c_06_a0 from "@/assets/narration/chamber/06_a0.mp3.asset.json";
import c_06_a1 from "@/assets/narration/chamber/06_a1.mp3.asset.json";
import c_06_a2 from "@/assets/narration/chamber/06_a2.mp3.asset.json";
import c_06_a3 from "@/assets/narration/chamber/06_a3.mp3.asset.json";
import c_06_a4 from "@/assets/narration/chamber/06_a4.mp3.asset.json";
import c_06_a5 from "@/assets/narration/chamber/06_a5.mp3.asset.json";
import c_07_a0 from "@/assets/narration/chamber/07_a0.mp3.asset.json";
import c_07_a1 from "@/assets/narration/chamber/07_a1.mp3.asset.json";
import c_07_a2 from "@/assets/narration/chamber/07_a2.mp3.asset.json";
import c_07_a3 from "@/assets/narration/chamber/07_a3.mp3.asset.json";
import c_07_a4 from "@/assets/narration/chamber/07_a4.mp3.asset.json";
import c_07_a5 from "@/assets/narration/chamber/07_a5.mp3.asset.json";
import c_08_a0 from "@/assets/narration/chamber/08_a0.mp3.asset.json";
import c_08_a1 from "@/assets/narration/chamber/08_a1.mp3.asset.json";
import c_08_a2 from "@/assets/narration/chamber/08_a2.mp3.asset.json";
import c_08_a3 from "@/assets/narration/chamber/08_a3.mp3.asset.json";
import c_08_a4 from "@/assets/narration/chamber/08_a4.mp3.asset.json";
import c_08_a5 from "@/assets/narration/chamber/08_a5.mp3.asset.json";
import c_09_a0 from "@/assets/narration/chamber/09_a0.mp3.asset.json";
import c_09_a1 from "@/assets/narration/chamber/09_a1.mp3.asset.json";
import c_09_a2 from "@/assets/narration/chamber/09_a2.mp3.asset.json";
import c_09_a3 from "@/assets/narration/chamber/09_a3.mp3.asset.json";
import c_09_a4 from "@/assets/narration/chamber/09_a4.mp3.asset.json";
import c_09_a5 from "@/assets/narration/chamber/09_a5.mp3.asset.json";
import c_10_a0 from "@/assets/narration/chamber/10_a0.mp3.asset.json";
import c_10_a1 from "@/assets/narration/chamber/10_a1.mp3.asset.json";
import c_10_a2 from "@/assets/narration/chamber/10_a2.mp3.asset.json";
import c_10_a3 from "@/assets/narration/chamber/10_a3.mp3.asset.json";
import c_10_a4 from "@/assets/narration/chamber/10_a4.mp3.asset.json";
import c_10_a5 from "@/assets/narration/chamber/10_a5.mp3.asset.json";

export interface ChamberJourneyNarration {
  chamber: string;
  journeyId: string;
  acts: [NarrationClip, NarrationClip, NarrationClip, NarrationClip, NarrationClip, NarrationClip];
}

export const CHAMBER_NARRATION_INTRO: NarrationClip = {
  text: "Welcome to By Chamber. Here is how your government takes one national priority, checks the facts in Second Brain 2.0, compares the options, and turns it into accountable action.",
  audioUrl: chamber_00_intro.url,
  durationSec: 12.85,
};

export const CHAMBER_NARRATION_OUTRO: NarrationClip = {
  text: "One national priority. Six clear acts, grounded in Second Brain 2.0 under your government's sovereign control. That is GDPVision \u2014 the Economic Growth and Development Engine.",
  audioUrl: chamber_99_outro.url,
  durationSec: 14.57,
};

export const CHAMBER_FLAGSHIP_NARRATION: ChamberJourneyNarration[] = [
  {
    chamber: "01",
    journeyId: "01-defending-the-growth-figure",
    acts: [
      {
        text: "Chamber One, the National Data Ledger. Imagine the IMF questions your latest growth figure. Markets, lenders, and households all need a clear, credible answer.",
        audioUrl: c_01_a0.url,
        durationSec: 11.37,
      },
      {
        text: "First, your team frames the exact question: can we defend the growth figure, and what drove the movement?",
        audioUrl: c_01_a1.url,
        durationSec: 6.85,
      },
      {
        text: "Instead of weeks chasing scattered spreadsheets, GDPVision checks every official figure in Second Brain 2.0, aligned with global measuring bodies and traceable to its source.",
        audioUrl: c_01_a2.url,
        durationSec: 11.57,
      },
      {
        text: "The platform routes the question to Chamber One, the National Data Ledger \u2014 built to assemble cited figures and trace linked sectors.",
        audioUrl: c_01_a3.url,
        durationSec: 8.69,
      },
      {
        text: "Inside the workspace, your analysts frame the question, assemble cited figures, trace linked sectors, explain the movement, and prepare one sourced position.",
        audioUrl: c_01_a4.url,
        durationSec: 11.33,
      },
      {
        text: "The value for your administration: Finance and Cabinet walk into lender meetings with a clearer, transparent case, with every assumption and limitation openly explained.",
        audioUrl: c_01_a5.url,
        durationSec: 11.29,
      },
    ],
  },
  {
    chamber: "02",
    journeyId: "02-a-new-minister",
    acts: [
      {
        text: "Chamber Two, Ministry Growth and Delivery. A new minister takes office, and the country cannot afford months of delay while teams piece together handover binders.",
        audioUrl: c_02_a0.url,
        durationSec: 9.53,
      },
      {
        text: "The question is straightforward: which economic priorities should this minister lead from day one?",
        audioUrl: c_02_a1.url,
        durationSec: 6.01,
      },
      {
        text: "Instead of hunting through siloed files, GDPVision pulls the ministry's mandate, live programmes, and cross-ministry links from Second Brain 2.0 with traceable sources.",
        audioUrl: c_02_a2.url,
        durationSec: 11.93,
      },
      {
        text: "It routes directly to Chamber Two, Ministry Growth and Delivery \u2014 where mandates, owners, and joint work live side by side.",
        audioUrl: c_02_a3.url,
        durationSec: 7.65,
      },
      {
        text: "Step by step, your team reads the mandate, maps ministry responsibilities, spots where ministries must work together, names one owner, and agrees the ministry's actions.",
        audioUrl: c_02_a4.url,
        durationSec: 12.69,
      },
      {
        text: "The result for your government: a clearer start, with priorities and responsibility agreed across Cabinet and the line ministry.",
        audioUrl: c_02_a5.url,
        durationSec: 8.33,
      },
    ],
  },
  {
    chamber: "03",
    journeyId: "03-72-hour-tourism-shock",
    acts: [
      {
        text: "Chamber Three, the Policy Scenario Engine. Tourism receipts fall sharply, and livelihoods across hotels, transport, and local suppliers are immediately on the line.",
        audioUrl: c_03_a0.url,
        durationSec: 11.73,
      },
      {
        text: "Your administration has one urgent question: what should the government do in the next seventy-two hours?",
        audioUrl: c_03_a1.url,
        durationSec: 6.25,
      },
      {
        text: "Instead of guesswork under pressure, GDPVision pulls live visitor, revenue, and sector figures from Second Brain 2.0 so every assumption is grounded and traceable.",
        audioUrl: c_03_a2.url,
        durationSec: 11.09,
      },
      {
        text: "The priority routes to Chamber Three, the Policy Scenario Engine \u2014 built for live scenario modelling before Cabinet commits public funds.",
        audioUrl: c_03_a3.url,
        durationSec: 8.81,
      },
      {
        text: "Your team establishes the baseline, tests the disruption, compares projected economic effects and trade-offs, and prepares a clear Cabinet option.",
        audioUrl: c_03_a4.url,
        durationSec: 9.77,
      },
      {
        text: "The payoff: Finance, Tourism, and Cabinet deliver better-informed support for tourism and the businesses that depend on it, in hours instead of weeks.",
        audioUrl: c_03_a5.url,
        durationSec: 9.33,
      },
    ],
  },
  {
    chamber: "04",
    journeyId: "04-global-promotion",
    acts: [
      {
        text: "Chamber Four, the Investment and Resilience Studio. A major national project is ready for global promotion, and serious investors expect bankable proof.",
        audioUrl: c_04_a0.url,
        durationSec: 10.45,
      },
      {
        text: "The question for your team: how do we package this priority so international capital takes it seriously?",
        audioUrl: c_04_a1.url,
        durationSec: 6.97,
      },
      {
        text: "Instead of scattered pitch decks, GDPVision checks national readiness, fiscal exposure, and verified sector data inside Second Brain 2.0.",
        audioUrl: c_04_a2.url,
        durationSec: 9.37,
      },
      {
        text: "It routes to Chamber Four, the Investment and Resilience Studio \u2014 where national priorities become investor-ready packages.",
        audioUrl: c_04_a3.url,
        durationSec: 7.77,
      },
      {
        text: "Together, your team measures exposure, tests national readiness, sets the target, prepares the investment offer, and packages it for investors.",
        audioUrl: c_04_a4.url,
        durationSec: 9.13,
      },
      {
        text: "The value for your government: stronger preparation for attracting investment, giving your investment agency and Finance one credible, sourced story.",
        audioUrl: c_04_a5.url,
        durationSec: 10.69,
      },
    ],
  },
  {
    chamber: "05",
    journeyId: "05-cabinet-scandal",
    acts: [
      {
        text: "Chamber Five, National Confidence and Communications. A controversy breaks inside Cabinet, and rumours move faster than official statements.",
        audioUrl: c_05_a0.url,
        durationSec: 9.33,
      },
      {
        text: "Your administration needs an immediate answer: how do we respond with facts while keeping government business on track?",
        audioUrl: c_05_a1.url,
        durationSec: 6.65,
      },
      {
        text: "Instead of reactive statements, GDPVision checks incoming signals against verified national records in Second Brain 2.0 so every claim has a traceable source.",
        audioUrl: c_05_a2.url,
        durationSec: 11.33,
      },
      {
        text: "The priority routes to Chamber Five, National Confidence and Communications \u2014 built to protect public trust with verified facts.",
        audioUrl: c_05_a3.url,
        durationSec: 8.33,
      },
      {
        text: "Your press office and leadership receive the signal, establish verified facts, set the national position, challenge-test the case, and authorise the response.",
        audioUrl: c_05_a4.url,
        durationSec: 10.05,
      },
      {
        text: "The outcome: a coordinated, factual response from the press office and Cabinet, without losing sight of national delivery.",
        audioUrl: c_05_a5.url,
        durationSec: 7.85,
      },
    ],
  },
  {
    chamber: "06",
    journeyId: "06-crowded-agenda",
    acts: [
      {
        text: "Chamber Six, Cabinet Decisions and Delivery. Five urgent decisions land on one Cabinet agenda, and every ministry argues its item must come first.",
        audioUrl: c_06_a0.url,
        durationSec: 9.49,
      },
      {
        text: "The question is simple but decisive: what comes first, and which items are actually ready for a vote?",
        audioUrl: c_06_a1.url,
        durationSec: 7.09,
      },
      {
        text: "Instead of debating incomplete memos, GDPVision checks each item's data readiness and dependencies in Second Brain 2.0 under your government's sovereign control.",
        audioUrl: c_06_a2.url,
        durationSec: 11.53,
      },
      {
        text: "It routes to Chamber Six, Cabinet Decisions and Delivery \u2014 designed to turn crowded meetings into accountable commitments.",
        audioUrl: c_06_a3.url,
        durationSec: 8.05,
      },
      {
        text: "Your Cabinet secretariat orders the decision queue, checks data readiness, compares viable options, records the decision, and assigns the commitment.",
        audioUrl: c_06_a4.url,
        durationSec: 9.93,
      },
      {
        text: "The value for your administration: more Cabinet attention on the decisions that matter most, with every ministry leaving the room knowing what it owns.",
        audioUrl: c_06_a5.url,
        durationSec: 9.41,
      },
    ],
  },
  {
    chamber: "07",
    journeyId: "07-testing-a-new-tax",
    acts: [
      {
        text: "Chamber Seven, the Policy and Leadership Persona Lab. Before announcing a new property tax, your government wants to understand how households and businesses will react.",
        audioUrl: c_07_a0.url,
        durationSec: 10.25,
      },
      {
        text: "The question: what concerns should we prepare for, and how can we refine the policy before release?",
        audioUrl: c_07_a1.url,
        durationSec: 6.93,
      },
      {
        text: "Instead of waiting for public backlash, GDPVision grounds the test in national demographic and economic facts from Second Brain 2.0 while keeping private records protected.",
        audioUrl: c_07_a2.url,
        durationSec: 11.37,
      },
      {
        text: "It routes to Chamber Seven, the Policy and Leadership Persona Lab \u2014 a safe rehearsal room for major reforms.",
        audioUrl: c_07_a3.url,
        durationSec: 6.73,
      },
      {
        text: "Your policy team frames the proposition, builds simulated profiles, explores possible reactions, surfaces concerns, and improves the design before release.",
        audioUrl: c_07_a4.url,
        durationSec: 9.89,
      },
      {
        text: "The result: a better-prepared reform for Finance, Cabinet, and the press office, with concerns addressed upfront and private records protected.",
        audioUrl: c_07_a5.url,
        durationSec: 9.09,
      },
    ],
  },
  {
    chamber: "08",
    journeyId: "08-manifesto-to-delivery",
    acts: [
      {
        text: "Chamber Eight, Mandate Delivery and Accountability. A new government takes office with a clear mandate, and citizens expect promises to become visible results.",
        audioUrl: c_08_a0.url,
        durationSec: 12.25,
      },
      {
        text: "The question for the whole administration: how do we turn the manifesto into a living delivery plan?",
        audioUrl: c_08_a1.url,
        durationSec: 6.41,
      },
      {
        text: "Instead of letting pledges sit in a PDF, GDPVision links every commitment to live national indicators and ministry records in Second Brain 2.0.",
        audioUrl: c_08_a2.url,
        durationSec: 9.13,
      },
      {
        text: "It routes to Chamber Eight, Mandate Delivery and Accountability \u2014 connecting public promises directly to ministry ownership.",
        audioUrl: c_08_a3.url,
        durationSec: 8.25,
      },
      {
        text: "Your team reads each pledge, links it to an agreed priority, defines the deliverable, names the lead, measure, and date, and reviews progress every quarter.",
        audioUrl: c_08_a4.url,
        durationSec: 10.33,
      },
      {
        text: "The value for your government: promises linked to actions, clear responsibility for every ministry, and visible progress for Cabinet.",
        audioUrl: c_08_a5.url,
        durationSec: 9.53,
      },
    ],
  },
  {
    chamber: "09",
    journeyId: "09-one-day-registration",
    acts: [
      {
        text: "Chamber Nine, the Digital Government Planning Studio. Registering a business takes six weeks, slowing down entrepreneurs and investment.",
        audioUrl: c_09_a0.url,
        durationSec: 8.49,
      },
      {
        text: "The question: how could your government move toward a reliable one-day digital service?",
        audioUrl: c_09_a1.url,
        durationSec: 5.97,
      },
      {
        text: "Instead of guessing at software specs, GDPVision pulls ministry workflows, legal requirements, and service data from Second Brain 2.0 with traceable sources.",
        audioUrl: c_09_a2.url,
        durationSec: 12.01,
      },
      {
        text: "It routes to Chamber Nine, the Digital Government Planning Studio \u2014 turning service bottlenecks into approved digital blueprints.",
        audioUrl: c_09_a3.url,
        durationSec: 7.69,
      },
      {
        text: "Your ICT and line ministries define the service problem, set service and privacy requirements, design the public service, verify and approve it, and release and measure.",
        audioUrl: c_09_a4.url,
        durationSec: 10.65,
      },
      {
        text: "The payoff: a practical, approved plan to cut delays before businesses can start trading, ready for Finance to budget and ICT to build.",
        audioUrl: c_09_a5.url,
        durationSec: 9.05,
      },
    ],
  },
  {
    chamber: "10",
    journeyId: "10-budget-priorities",
    acts: [
      {
        text: "Chamber Ten, the Sector Growth and Delivery Studio. Budget season arrives, public money is limited, and every sector makes a case for more funding.",
        audioUrl: c_10_a0.url,
        durationSec: 10.33,
      },
      {
        text: "The core question for Cabinet and Finance: which three sectors should the next budget back?",
        audioUrl: c_10_a1.url,
        durationSec: 6.13,
      },
      {
        text: "Instead of relying on lobbying alone, GDPVision compares live sector performance, jobs, and bottlenecks inside Second Brain 2.0 with traceable sources.",
        audioUrl: c_10_a2.url,
        durationSec: 11.37,
      },
      {
        text: "It routes to Chamber Ten, the Sector Growth and Delivery Studio \u2014 built to turn sector evidence into funded national roadmaps.",
        audioUrl: c_10_a3.url,
        durationSec: 7.81,
      },
      {
        text: "Your team reads the sector data, chooses the priority, finds what holds growth back, builds projects and a roadmap, and commits through Cabinet.",
        audioUrl: c_10_a4.url,
        durationSec: 9.09,
      },
      {
        text: "The value for your administration: a clearer, evidence-backed basis for directing limited public money to the national priorities that matter most.",
        audioUrl: c_10_a5.url,
        durationSec: 9.37,
      },
    ],
  },
];

export const CHAMBER_NARRATION_BY_ID: Record<string, ChamberJourneyNarration> = Object.fromEntries(
  CHAMBER_FLAGSHIP_NARRATION.map((entry) => [entry.journeyId, entry]),
);

export const CHAMBER_FLAGSHIP_ID_BY_CHAMBER: Record<string, string> = Object.fromEntries(
  CHAMBER_FLAGSHIP_NARRATION.map((entry) => [entry.chamber, entry.journeyId]),
);
