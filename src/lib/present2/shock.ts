// @domain present2
// @tables none
// @ui src/components/present2/ShockSimulator.tsx
//
// Pure, illustrative sector-shock model for the /present2 Caribbean Growth
// Briefing. Elasticities are representative small-island-state examples —
// never country forecasts — and are clearly labelled in the UI and via
// <Explain>.

export type ShockSectorId = "tourism" | "energy" | "hurricane" | "cbi";

export interface ShockSector {
  id: ShockSectorId;
  label: string;
  example: string;
  /** Baseline share of GDP (%) used for the illustrative island economy. */
  gdpSharePct: number;
  /** Direct + indirect GDP elasticity per 10% shock (percentage points of GDP). */
  gdpPer10Pct: number;
  /** Formal + informal jobs affected per 10% shock (percent of workforce). */
  jobsPer10Pct: number;
  /** Primary fiscal balance shift per 10% shock (percentage points of GDP). */
  fiscalPer10Pct: number;
  /** Months typically required to stabilise with coordinated policy response. */
  recoveryMonthsBase: number;
  policyLevers: string[];
}

export const SHOCK_SECTORS: ShockSector[] = [
  {
    id: "tourism",
    label: "Tourism arrivals",
    example: "Airline capacity cut or source-market downturn",
    gdpSharePct: 38,
    gdpPer10Pct: -1.9,
    jobsPer10Pct: -1.6,
    fiscalPer10Pct: -0.9,
    recoveryMonthsBase: 9,
    policyLevers: [
      "Reallocate airlift incentives to secondary source markets",
      "Defer VAT remittances for affected hospitality operators",
      "Accelerate shovel-ready public works to absorb seasonal labour",
    ],
  },
  {
    id: "energy",
    label: "Imported fuel & power",
    example: "Global crude spike raising electricity and freight costs",
    gdpSharePct: 14,
    gdpPer10Pct: -0.8,
    jobsPer10Pct: -0.4,
    fiscalPer10Pct: -0.7,
    recoveryMonthsBase: 6,
    policyLevers: [
      "Target utility rebates to low-income households instead of blanket subsidies",
      "Fast-track grid-scale solar and storage IPP tenders",
      "Publish monthly fuel pass-through schedules to anchor inflation expectations",
    ],
  },
  {
    id: "hurricane",
    label: "Category 4 storm",
    example: "Direct hit to ports, power grid and coastal hotels",
    gdpSharePct: 28,
    gdpPer10Pct: -2.6,
    jobsPer10Pct: -2.1,
    fiscalPer10Pct: -1.8,
    recoveryMonthsBase: 16,
    policyLevers: [
      "Trigger CCRIF parametric payout and CDB emergency liquidity line",
      "Deploy pre-verified CIPWS contractor roster for ports and grid",
      "Issue daily Cabinet recovery bulletins to protect tourism bookings",
    ],
  },
  {
    id: "cbi",
    label: "CBI & external inflows",
    example: "Regulatory tightening reducing non-tax capital receipts",
    gdpSharePct: 12,
    gdpPer10Pct: -1.1,
    jobsPer10Pct: -0.5,
    fiscalPer10Pct: -1.4,
    recoveryMonthsBase: 12,
    policyLevers: [
      "Shift capital budget toward concessional CDB and World Bank facilities",
      "Broaden domestic tax compliance through customs and VAT reconciliation",
      "Package bankable FDI projects to replace non-tax capital inflows",
    ],
  },
];

export interface ShockOutcome {
  sector: ShockSector;
  severityPct: number;
  gdpDeltaPct: number;
  jobsDeltaPct: number;
  fiscalDeltaPct: number;
  recoveryMonths: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function simulateShock(
  sectorId: ShockSectorId,
  rawSeverityPct: number,
): ShockOutcome {
  const sector =
    SHOCK_SECTORS.find((s) => s.id === sectorId) ?? SHOCK_SECTORS[0]!;
  const severityPct = Math.min(50, Math.max(5, Math.round(rawSeverityPct)));
  const factor = severityPct / 10;

  return {
    sector,
    severityPct,
    gdpDeltaPct: round2(sector.gdpPer10Pct * factor),
    jobsDeltaPct: round2(sector.jobsPer10Pct * factor),
    fiscalDeltaPct: round2(sector.fiscalPer10Pct * factor),
    recoveryMonths: Math.max(
      3,
      Math.round(sector.recoveryMonthsBase * (0.6 + 0.015 * severityPct)),
    ),
  };
}