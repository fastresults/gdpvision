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
];

registerRationales(ENTRIES as Array<Rationale<never>>);