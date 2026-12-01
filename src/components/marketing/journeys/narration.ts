// Puck-narrated walkthrough manifest for the Data into action flow map.
// Keyed by stable scenario title (never display captions).

import flow_00_intro from "@/assets/narration/flow/flow_00_intro.mp3.asset.json";
import flow_01_s0 from "@/assets/narration/flow/flow_01_s0.mp3.asset.json";
import flow_01_s1 from "@/assets/narration/flow/flow_01_s1.mp3.asset.json";
import flow_01_s2 from "@/assets/narration/flow/flow_01_s2.mp3.asset.json";
import flow_01_s3 from "@/assets/narration/flow/flow_01_s3.mp3.asset.json";
import flow_01_s4 from "@/assets/narration/flow/flow_01_s4.mp3.asset.json";
import flow_01_s5 from "@/assets/narration/flow/flow_01_s5.mp3.asset.json";
import flow_01_outcome from "@/assets/narration/flow/flow_01_outcome.mp3.asset.json";
import flow_02_s0 from "@/assets/narration/flow/flow_02_s0.mp3.asset.json";
import flow_02_s1 from "@/assets/narration/flow/flow_02_s1.mp3.asset.json";
import flow_02_s2 from "@/assets/narration/flow/flow_02_s2.mp3.asset.json";
import flow_02_s3 from "@/assets/narration/flow/flow_02_s3.mp3.asset.json";
import flow_02_s4 from "@/assets/narration/flow/flow_02_s4.mp3.asset.json";
import flow_02_outcome from "@/assets/narration/flow/flow_02_outcome.mp3.asset.json";
import flow_03_s0 from "@/assets/narration/flow/flow_03_s0.mp3.asset.json";
import flow_03_s1 from "@/assets/narration/flow/flow_03_s1.mp3.asset.json";
import flow_03_s2 from "@/assets/narration/flow/flow_03_s2.mp3.asset.json";
import flow_03_s3 from "@/assets/narration/flow/flow_03_s3.mp3.asset.json";
import flow_03_s4 from "@/assets/narration/flow/flow_03_s4.mp3.asset.json";
import flow_03_s5 from "@/assets/narration/flow/flow_03_s5.mp3.asset.json";
import flow_03_outcome from "@/assets/narration/flow/flow_03_outcome.mp3.asset.json";
import flow_04_s0 from "@/assets/narration/flow/flow_04_s0.mp3.asset.json";
import flow_04_s1 from "@/assets/narration/flow/flow_04_s1.mp3.asset.json";
import flow_04_s2 from "@/assets/narration/flow/flow_04_s2.mp3.asset.json";
import flow_04_s3 from "@/assets/narration/flow/flow_04_s3.mp3.asset.json";
import flow_04_outcome from "@/assets/narration/flow/flow_04_outcome.mp3.asset.json";
import flow_05_s0 from "@/assets/narration/flow/flow_05_s0.mp3.asset.json";
import flow_05_s1 from "@/assets/narration/flow/flow_05_s1.mp3.asset.json";
import flow_05_s2 from "@/assets/narration/flow/flow_05_s2.mp3.asset.json";
import flow_05_s3 from "@/assets/narration/flow/flow_05_s3.mp3.asset.json";
import flow_05_outcome from "@/assets/narration/flow/flow_05_outcome.mp3.asset.json";
import flow_06_s0 from "@/assets/narration/flow/flow_06_s0.mp3.asset.json";
import flow_06_s1 from "@/assets/narration/flow/flow_06_s1.mp3.asset.json";
import flow_06_s2 from "@/assets/narration/flow/flow_06_s2.mp3.asset.json";
import flow_06_s3 from "@/assets/narration/flow/flow_06_s3.mp3.asset.json";
import flow_06_s4 from "@/assets/narration/flow/flow_06_s4.mp3.asset.json";
import flow_06_outcome from "@/assets/narration/flow/flow_06_outcome.mp3.asset.json";
import flow_07_s0 from "@/assets/narration/flow/flow_07_s0.mp3.asset.json";
import flow_07_s1 from "@/assets/narration/flow/flow_07_s1.mp3.asset.json";
import flow_07_s2 from "@/assets/narration/flow/flow_07_s2.mp3.asset.json";
import flow_07_s3 from "@/assets/narration/flow/flow_07_s3.mp3.asset.json";
import flow_07_s4 from "@/assets/narration/flow/flow_07_s4.mp3.asset.json";
import flow_07_s5 from "@/assets/narration/flow/flow_07_s5.mp3.asset.json";
import flow_07_outcome from "@/assets/narration/flow/flow_07_outcome.mp3.asset.json";
import flow_08_s0 from "@/assets/narration/flow/flow_08_s0.mp3.asset.json";
import flow_08_s1 from "@/assets/narration/flow/flow_08_s1.mp3.asset.json";
import flow_08_s2 from "@/assets/narration/flow/flow_08_s2.mp3.asset.json";
import flow_08_s3 from "@/assets/narration/flow/flow_08_s3.mp3.asset.json";
import flow_08_outcome from "@/assets/narration/flow/flow_08_outcome.mp3.asset.json";
import flow_09_s0 from "@/assets/narration/flow/flow_09_s0.mp3.asset.json";
import flow_09_s1 from "@/assets/narration/flow/flow_09_s1.mp3.asset.json";
import flow_09_s2 from "@/assets/narration/flow/flow_09_s2.mp3.asset.json";
import flow_09_s3 from "@/assets/narration/flow/flow_09_s3.mp3.asset.json";
import flow_09_s4 from "@/assets/narration/flow/flow_09_s4.mp3.asset.json";
import flow_09_outcome from "@/assets/narration/flow/flow_09_outcome.mp3.asset.json";
import flow_10_s0 from "@/assets/narration/flow/flow_10_s0.mp3.asset.json";
import flow_10_s1 from "@/assets/narration/flow/flow_10_s1.mp3.asset.json";
import flow_10_s2 from "@/assets/narration/flow/flow_10_s2.mp3.asset.json";
import flow_10_s3 from "@/assets/narration/flow/flow_10_s3.mp3.asset.json";
import flow_10_outcome from "@/assets/narration/flow/flow_10_outcome.mp3.asset.json";
import flow_99_outro from "@/assets/narration/flow/flow_99_outro.mp3.asset.json";

export interface NarrationClip {
  text: string;
  audioUrl: string;
  durationSec: number;
}

export interface ScenarioNarration {
  chamber: string;
  scenarioTitle: string;
  steps: NarrationClip[];
  outcome: NarrationClip;
}

export const FLOW_NARRATION_INTRO: NarrationClip = {
  text: "Welcome to GDPVision \u2014 Data into action. In the next few minutes, watch how your government turns scattered national figures into clear, sovereign decisions across all ten Chambers, powered by Second Brain 2.0.",
  audioUrl: flow_00_intro.url,
  durationSec: 14.49,
};

export const FLOW_NARRATION_OUTRO: NarrationClip = {
  text: "Ten connected Chambers. One sovereign Second Brain 2.0 under your government's control. That is GDPVision \u2014 the Economic Growth and Development Engine, turning national data into faster, clearer decisions across your entire administration.",
  audioUrl: flow_99_outro.url,
  durationSec: 18.33,
};

export const FLOW_NARRATION_SCENARIOS: ScenarioNarration[] = [
  {
    chamber: "01",
    scenarioTitle: "Defending the growth figure",
    steps: [
      {
        text: "Chamber One, the National Data Ledger. Imagine the IMF questions your latest growth figure. Instead of weeks chasing spreadsheets, GDPVision gathers every official figure and country comparison in one place.",
        audioUrl: flow_01_s0.url,
        durationSec: 14.25,
      },
      {
        text: "Next, it checks each source, its date, and its reliability \u2014 keeping your national record aligned with global measuring bodies.",
        audioUrl: flow_01_s1.url,
        durationSec: 9.21,
      },
      {
        text: "Inside the data workspace, your team explains the growth figure and every underlying assumption with traceable sources.",
        audioUrl: flow_01_s2.url,
        durationSec: 7.77,
      },
      {
        text: "From there, Finance and the line ministries receive a short, clear brief with figures ministers can verify on the spot.",
        audioUrl: flow_01_s3.url,
        durationSec: 7.85,
      },
      {
        text: "Cabinet then agrees on one unified, data-backed response to the IMF.",
        audioUrl: flow_01_s4.url,
        durationSec: 4.77,
      },
      {
        text: "With prepared, verified data already in place, your government responds clearly and without avoidable delay.",
        audioUrl: flow_01_s5.url,
        durationSec: 7.61,
      },
    ],
    outcome: {
      text: "The result: a stronger, transparent case for lenders, with every assumption and limitation openly explained.",
      audioUrl: flow_01_outcome.url,
      durationSec: 7.81,
    },
  },
  {
    chamber: "02",
    scenarioTitle: "A new minister",
    steps: [
      {
        text: "Chamber Two, Ministry Growth and Delivery. A new minister takes office, and instead of months piecing together handover binders, GDPVision gathers the ministry's full mandate and progress measures right away.",
        audioUrl: flow_02_s0.url,
        durationSec: 13.33,
      },
      {
        text: "It maps the exact sectors, programmes, and levers the minister can influence from day one.",
        audioUrl: flow_02_s1.url,
        durationSec: 5.65,
      },
      {
        text: "Cabinet aligns on the minister's first priorities so every department pulls in the same direction.",
        audioUrl: flow_02_s2.url,
        durationSec: 6.45,
      },
      {
        text: "Each action is recorded with a clear owner and delivery date.",
        audioUrl: flow_02_s3.url,
        durationSec: 3.57,
      },
      {
        text: "A clear, shared brief helps the new minister get to work sooner with full visibility.",
        audioUrl: flow_02_s4.url,
        durationSec: 5.61,
      },
    ],
    outcome: {
      text: "The result: a confident start, with national priorities and ministerial responsibility agreed from the outset.",
      audioUrl: flow_02_outcome.url,
      durationSec: 7.77,
    },
  },
  {
    chamber: "03",
    scenarioTitle: "Revenue shock",
    steps: [
      {
        text: "Chamber Three, the Policy Scenario Engine. Suppose citizenship investment revenue dips unexpectedly. GDPVision immediately pulls programme receipts and official figures to measure the true revenue gap.",
        audioUrl: flow_03_s0.url,
        durationSec: 12.41,
      },
      {
        text: "Using live scenario modelling, your team estimates the gap over time \u2014 with every source and assumption in plain view.",
        audioUrl: flow_03_s1.url,
        durationSec: 8.21,
      },
      {
        text: "Instead of guesswork, Finance compares replacement options side by side and sees their projected effects on the economy.",
        audioUrl: flow_03_s2.url,
        durationSec: 7.69,
      },
      {
        text: "A concise brief lays out the costs, trade-offs, and limits of each path.",
        audioUrl: flow_03_s3.url,
        durationSec: 4.93,
      },
      {
        text: "Cabinet reviews the evidence together before choosing a coordinated response.",
        audioUrl: flow_03_s4.url,
        durationSec: 4.73,
      },
      {
        text: "Approved resources are then directed straight to the agreed replacement actions.",
        audioUrl: flow_03_s5.url,
        durationSec: 5.21,
      },
    ],
    outcome: {
      text: "The result: a proactive plan for the revenue gap before pressure ever reaches essential public services.",
      audioUrl: flow_03_outcome.url,
      durationSec: 6.69,
    },
  },
  {
    chamber: "04",
    scenarioTitle: "Global promotion",
    steps: [
      {
        text: "Chamber Four, Investment and Resilience. A flagship national project is ready for global investors. GDPVision starts by benchmarking similar projects and investment conditions in peer countries.",
        audioUrl: flow_04_s0.url,
        durationSec: 14.01,
      },
      {
        text: "Next, it checks legal, land, workforce, and incentive requirements so nothing stalls due diligence.",
        audioUrl: flow_04_s1.url,
        durationSec: 7.73,
      },
      {
        text: "Your investment agency and Finance prepare clear project costs, verified data, and named responsibilities for investor review.",
        audioUrl: flow_04_s2.url,
        durationSec: 7.49,
      },
      {
        text: "Government then takes one cohesive, approved offer to prospective investors worldwide.",
        audioUrl: flow_04_s3.url,
        durationSec: 5.97,
      },
    ],
    outcome: {
      text: "The result: stronger preparation and credibility when attracting investment to a national priority.",
      audioUrl: flow_04_outcome.url,
      durationSec: 6.17,
    },
  },
  {
    chamber: "05",
    scenarioTitle: "Cabinet scandal",
    steps: [
      {
        text: "Chamber Five, Confidence and Communications. When an unexpected controversy breaks, rumours move fast. GDPVision reviews internal records under sovereign government control to establish the facts first.",
        audioUrl: flow_05_s0.url,
        durationSec: 14.57,
      },
      {
        text: "Your communications team uses only approved, verified facts to craft an honest public response.",
        audioUrl: flow_05_s1.url,
        durationSec: 7.13,
      },
      {
        text: "Responsible government leaders review and sign off on the message before it goes out.",
        audioUrl: flow_05_s2.url,
        durationSec: 4.93,
      },
      {
        text: "Meanwhile, priority government decisions keep moving forward without losing momentum.",
        audioUrl: flow_05_s3.url,
        durationSec: 5.29,
      },
    ],
    outcome: {
      text: "The result: a calm, coordinated, factual response that protects public trust while keeping government focused.",
      audioUrl: flow_05_outcome.url,
      durationSec: 8.29,
    },
  },
  {
    chamber: "06",
    scenarioTitle: "Crowded agenda",
    steps: [
      {
        text: "Chamber Six, Cabinet Decisions and Delivery. Five urgent proposals arrive for one Cabinet session. GDPVision gathers the evidence on what each decision actually affects.",
        audioUrl: flow_06_s0.url,
        durationSec: 12.41,
      },
      {
        text: "It checks whether each proposal has enough reliable data and support to move forward.",
        audioUrl: flow_06_s1.url,
        durationSec: 5.85,
      },
      {
        text: "Ministers compare national value, urgency, and readiness side by side instead of debating in the dark.",
        audioUrl: flow_06_s2.url,
        durationSec: 7.85,
      },
      {
        text: "Cabinet works through the agreed priorities in a clear, structured order.",
        audioUrl: flow_06_s3.url,
        durationSec: 4.81,
      },
      {
        text: "High-impact decisions stay front and centre instead of getting buried in a crowded agenda.",
        audioUrl: flow_06_s4.url,
        durationSec: 5.25,
      },
    ],
    outcome: {
      text: "The result: sharper Cabinet focus on the decisions that matter most to citizens and the economy.",
      audioUrl: flow_06_outcome.url,
      durationSec: 6.17,
    },
  },
  {
    chamber: "07",
    scenarioTitle: "Testing a new tax",
    steps: [
      {
        text: "Chamber Seven, the Policy and Leadership Lab. Before announcing a property tax reform, GDPVision analyses relevant property records securely under government control.",
        audioUrl: flow_07_s0.url,
        durationSec: 10.69,
      },
      {
        text: "Your team reviews source reliability and approves exactly which findings may be used.",
        audioUrl: flow_07_s1.url,
        durationSec: 5.65,
      },
      {
        text: "Next, you explore possible household responses using simulated profiles \u2014 clearly distinct from a public survey.",
        audioUrl: flow_07_s2.url,
        durationSec: 8.49,
      },
      {
        text: "Communications and policy teams use those insights to sharpen the explanation and address real concerns early.",
        audioUrl: flow_07_s3.url,
        durationSec: 6.85,
      },
      {
        text: "Cabinet weighs likely public reactions alongside the economic data before making a final call.",
        audioUrl: flow_07_s4.url,
        durationSec: 6.65,
      },
      {
        text: "Together, ministries spot practical adjustments that can reduce implementation delays.",
        audioUrl: flow_07_s5.url,
        durationSec: 5.77,
      },
    ],
    outcome: {
      text: "The result: a better-prepared reform, with public concerns anticipated and private records fully protected.",
      audioUrl: flow_07_outcome.url,
      durationSec: 7.53,
    },
  },
  {
    chamber: "08",
    scenarioTitle: "Manifesto to delivery",
    steps: [
      {
        text: "Chamber Eight, Mandate and Accountability. A new government takes office with ambitious commitments. GDPVision maps every promise directly to the ministries responsible for delivering it.",
        audioUrl: flow_08_s0.url,
        durationSec: 12.93,
      },
      {
        text: "Broad priorities become concrete proposed actions with named delivery leaders.",
        audioUrl: flow_08_s1.url,
        durationSec: 6.17,
      },
      {
        text: "Deadlines and measurable progress indicators are recorded for every agreed commitment.",
        audioUrl: flow_08_s2.url,
        durationSec: 5.61,
      },
      {
        text: "Approved results are published openly and fed straight back into Second Brain 2.0 for the next review.",
        audioUrl: flow_08_s3.url,
        durationSec: 6.93,
      },
    ],
    outcome: {
      text: "The result: national promises connected directly to action, clear accountability, and visible progress.",
      audioUrl: flow_08_outcome.url,
      durationSec: 8.25,
    },
  },
  {
    chamber: "09",
    scenarioTitle: "One-day registration",
    steps: [
      {
        text: "Chamber Nine, Digital Government Planning. Business registration takes six weeks \u2014 how do you move toward a one-day service? GDPVision pinpoints where applicants lose time and money today.",
        audioUrl: flow_09_s0.url,
        durationSec: 12.05,
      },
      {
        text: "Your team prepares the service redesign and maps every approval required across agencies.",
        audioUrl: flow_09_s1.url,
        durationSec: 6.17,
      },
      {
        text: "Cabinet reviews the rollout plan and proposed timetable with full clarity.",
        audioUrl: flow_09_s2.url,
        durationSec: 5.45,
      },
      {
        text: "Each agency receives its exact actions, responsibilities, and target dates.",
        audioUrl: flow_09_s3.url,
        durationSec: 5.45,
      },
      {
        text: "Processing times are tracked continuously, with approved results reported back to leadership.",
        audioUrl: flow_09_s4.url,
        durationSec: 6.17,
      },
    ],
    outcome: {
      text: "The result: a practical, measurable roadmap to cut delays so new businesses can start trading sooner.",
      audioUrl: flow_09_outcome.url,
      durationSec: 7.13,
    },
  },
  {
    chamber: "10",
    scenarioTitle: "Budget priorities",
    steps: [
      {
        text: "Chamber Ten, Sector Growth and Delivery. Budget season arrives: which three sectors should the next budget back? GDPVision compares national figures against proven experience in peer countries.",
        audioUrl: flow_10_s0.url,
        durationSec: 12.57,
      },
      {
        text: "Your team assesses sector opportunities side by side so government can choose priorities with confidence.",
        audioUrl: flow_10_s1.url,
        durationSec: 7.13,
      },
      {
        text: "Each selected sector gets a practical delivery plan with clear milestones.",
        audioUrl: flow_10_s2.url,
        durationSec: 5.13,
      },
      {
        text: "Approved funding is then allocated against expected national value and traceable data.",
        audioUrl: flow_10_s3.url,
        durationSec: 5.69,
      },
    ],
    outcome: {
      text: "The result: a clearer, evidence-led basis for directing limited public funds toward national priorities.",
      audioUrl: flow_10_outcome.url,
      durationSec: 6.89,
    },
  },
];

export const FLOW_NARRATION_BY_TITLE: Record<string, ScenarioNarration> = Object.fromEntries(
  FLOW_NARRATION_SCENARIOS.map((item) => [item.scenarioTitle, item]),
);
