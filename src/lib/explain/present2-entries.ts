// @domain explain
// @tables none
// @ui src/components/present2/ShockSimulator.tsx
//
// Rationale entries for the /present2 Caribbean Growth Briefing shock
// simulator. Pure functions; no I/O.

import { registerRationales, type Rationale } from "./registry";
import type { ShockOutcome } from "@/lib/present2/shock";

const entries: Array<Rationale<ShockOutcome>> = [
  {
    key: "present2.shock.gdp",
    title: "Illustrative GDP impact",
    short: "Direct and indirect GDP shift for a representative small island economy.",
    formula: "GDP impact = (severity / 10) × sector GDP elasticity",
    basis: "Illustrative Caribbean small-state elasticities for briefing demonstration.",
    caveat: "Not a country forecast. Live national runs use each country's Second Brain ledger and Chambers 01–03.",
    derive: (ctx) => [
      { label: "Sector", value: ctx.sector.label },
      { label: "Illustrative shock", value: `${ctx.severityPct}%` },
      { label: "Elasticity per 10%", value: `${ctx.sector.gdpPer10Pct} pp` },
      { label: "Modelled GDP shift", value: `${ctx.gdpDeltaPct.toFixed(2)} pp` },
    ],
  },
  {
    key: "present2.shock.jobs",
    title: "Illustrative employment impact",
    short: "Share of formal and informal workforce exposed to the selected shock.",
    formula: "Jobs impact = (severity / 10) × sector employment elasticity",
    basis: "Illustrative Caribbean labour-intensity ratios across tourism, utilities, construction and services.",
    caveat: "Actual labour impact depends on household buffers, seasonal timing and targeted Cabinet relief.",
    derive: (ctx) => [
      { label: "Sector", value: ctx.sector.label },
      { label: "Elasticity per 10%", value: `${ctx.sector.jobsPer10Pct}%` },
      { label: "Modelled workforce shift", value: `${ctx.jobsDeltaPct.toFixed(2)}%` },
    ],
  },
  {
    key: "present2.shock.fiscal",
    title: "Illustrative primary balance impact",
    short: "Revenue loss plus emergency outlay as a share of GDP.",
    formula: "Fiscal shift = (severity / 10) × sector fiscal elasticity",
    basis: "Illustrative VAT, customs, non-tax revenue and relief-spending sensitivities.",
    caveat: "Parametric insurance (CCRIF) and concessional liquidity lines can offset part of the fiscal gap.",
    derive: (ctx) => [
      { label: "Sector", value: ctx.sector.label },
      { label: "Elasticity per 10%", value: `${ctx.sector.fiscalPer10Pct} pp` },
      { label: "Modelled fiscal shift", value: `${ctx.fiscalDeltaPct.toFixed(2)} pp` },
    ],
  },
];

registerRationales(entries as Array<Rationale<never>>);