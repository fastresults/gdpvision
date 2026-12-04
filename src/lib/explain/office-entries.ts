// @domain explain
// @tables none
// @ui src/components/office/MinisterOfficeView.tsx

import { registerRationales, type Rationale } from "./registry";

const ENTRIES: Array<Rationale<Record<string, number | string | undefined>>> = [
  {
    key: "office.sector_share",
    title: "Ministry sector share of GDP",
    short: "Combined GDP share of the sectors mapped to this ministry in the National Data Ledger.",
    formula: "Sum of country_sectors.share_pct for sectors linked to this ministry via ministry_sectors.",
    basis: "Chamber 01 National Data Ledger sector accounts.",
    caveat: "Reflects the latest recorded sector weights; unmapped sub-sectors are excluded.",
  },
  {
    key: "office.pledge_ontrack",
    title: "Pledges on track",
    short: "Share of this ministry's mandate deliverables signed off or low-risk.",
    formula: "(Signed-off + low-risk deliverables) ÷ total ministry deliverables × 100.",
    basis: "Chamber 08 Mandate Delivery & Accountability deliverables assigned to this ministry.",
  },
  {
    key: "office.lender_ready",
    title: "Lender-ready projects",
    short: "Investment projects in this ministry's sectors that passed AML, feasibility, and land checks.",
    formula: "Count of investment_projects where aml_cleared, feasibility_done, and land_secured are all true.",
    basis: "Chamber 04 Investment & Resilience Studio readiness gate.",
  },
  {
    key: "office.whatif_gdp",
    title: "Illustrative sector shock impact",
    short: "First-order GDP percentage-point effect from shifting this ministry's sector output.",
    formula: "(Sector GDP share ÷ 100) × shock % × 1.15 illustrative indirect multiplier.",
    basis: "Chamber 03 Policy Scenario Engine first-order sensitivity.",
    caveat: "Illustrative estimate for rapid ministry triage; run full Chamber 03 scenarios for Cabinet papers.",
  },
  {
    key: "office.signal_pulse",
    title: "30-day press & reputation pulse",
    short: "Count of recent media items and communications drafts linked to this ministry.",
    basis: "Chamber 05 National Confidence & Communications radar and library.",
  },
  {
    key: "office.health_score",
    title: "Ministry Health Score",
    short: "Combined 0–100 pulse of KPI performance, mandate pledge delivery, and 30-day press tone.",
    formula: "45% KPI status + 35% pledges on track + 20% press pulse (re-normalised when a dimension has no records).",
    basis: "Chambers 01 (Ledger), 08 (Mandate Delivery), and 05 (Signal Radar).",
    caveat: "Summarises recorded status for rapid triage; open each section for underlying evidence.",
  },
  {
    key: "office.weekly_decisions",
    title: "Decisions for you this week",
    short: "Top three urgent items ranked across overdue pledges, red KPIs, flagged P1 press signals, and pending Cabinet items.",
    formula: "Urgency order: off-track pledges (100) → red KPIs (92) → flagged P1 press (88) → pending Cabinet items (80) → at-risk pledges (72).",
    basis: "Chambers 01, 05, 06, and 08 records for this ministry.",
  },
  {
    key: "office.kpi_pace",
    title: "Distance to target & pace",
    short: "Gap between the latest recorded value and target, plus whether recent periods are moving toward that target.",
    formula: "Gap = |target − latest|. On pace when recent sparkline slope moves toward the target; off pace otherwise.",
    basis: "Chamber 01 National Data Ledger time series and Caribbean peer benchmarks.",
  },
  {
    key: "office.pipeline_at_risk",
    title: "Investment value at risk",
    short: "Total capital in projects that are not yet lender-ready or sit in early/stalled approval stages.",
    formula: "Sum of capex_usd for ministry projects where lenderReady is false.",
    basis: "Chamber 04 Investment & Resilience Studio readiness gate.",
    caveat: "Includes illustrative sample projects when marked (illustrative).",
  },
  {
    key: "office.desk_counts",
    title: "Today at a glance",
    short: "Five live counts for the minister's desk: items needing your signature, meetings today, P1 press items, KPIs off track, and pledges on track.",
    formula: "Signature = assistant drafts and communications awaiting approval. Meetings = your diary meetings plus Cabinet items scheduled today. P1 press = flagged, escalated or pinned stories (last 30 days). KPIs off track = red KPIs (below 80% of target). Pledges = on-track deliverables ÷ all ministry deliverables.",
    basis: "Minister's diary, Work Board, Chambers 01, 05, 06 and 08 records for this ministry.",
  },
  {
    key: "office.reputation_score",
    title: "Minister Reputation Score",
    short: "0–100 brand health index across press and social mentions naming the minister over the last 30 days.",
    formula: "Reputation Score = (Net Sentiment + 100) ÷ 2, where Net Sentiment weights each mention by source tier (S1–S5) and reach.",
    basis: "Minister Reputation Desk mentions (press scan and connected social sources).",
    caveat: "Press scan stays off until enabled; social coverage depends on connected accounts or listening services.",
  },
  {
    key: "office.net_sentiment",
    title: "Net Sentiment Score",
    short: "NPS-style score (−100 to +100): weighted share of positive mentions minus weighted share of negative mentions.",
    formula: "((Positive weight − Negative weight) ÷ Total weight) × 100, weighted by S1–S5 source tier and log10(reach).",
    basis: "30-day press and social mentions matched to the minister's name and aliases.",
  },
  {
    key: "office.plan_proposed_target",
    title: "Proposed 3-year target",
    short: "Recommended target when no official target is recorded in the National Data Ledger.",
    formula: "15% reduction for lower-is-better KPIs; +5 pp (when <10%) or +15% step-up for higher-is-better percentages; 20% gap closure toward 1.0 for 0–1 indices.",
    basis: "Current Chamber 01 baseline and standard 3-year ministry planning horizon.",
    caveat: "A measurable progress proposal, not a forecast or guaranteed outcome; the minister may accept or adjust it.",
  },
  {
    key: "office.plan_confidence",
    title: "Plan evidence confidence",
    short: "Strength of the evidence backing a KPI's recommended plan.",
    formula: "High = baseline recorded + at least 2 of 3 evidence sources (Second Brain, Ministry Library, Independent Research) with 3+ items; Medium = baseline + at least 1 source; Low = missing baseline or no cited evidence.",
    basis: "Combined Second Brain, Ministry Library, and independent deep-research citations.",
  },
];

registerRationales(ENTRIES as Array<Rationale<never>>);