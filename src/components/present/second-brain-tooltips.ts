import { MEASURING_BODIES } from "@/lib/marketing/global-indexes";

export interface PublicSourceDetail {
  label: string;
  fullName: string;
  area: string;
  datasets: string[];
  chambers: string;
}

export interface PrivateFeedDetail {
  label: string;
  category: string;
  summary: string;
  custody: string;
}

export const PUBLIC_SOURCES: PublicSourceDetail[] = [
  ...MEASURING_BODIES.map((b) => ({
    label: b.short,
    fullName: b.name,
    area: b.area,
    datasets: b.indexes.map((idx) => `${idx.name} (${idx.edition})`),
    chambers: b.chambers,
  })),
  {
    label: "ECCB",
    fullName: "Eastern Caribbean Central Bank",
    area: "Monetary policy · banking · real sector",
    datasets: [
      "Monetary & credit aggregates",
      "Balance of payments & external debt",
      "Eastern Caribbean Currency Union GDP releases",
    ],
    chambers: "National Ledger · Scenarios",
  },
  {
    label: "National statistics offices",
    fullName: "National Statistics Offices",
    area: "Official national accounts · prices · labour",
    datasets: [
      "Quarterly & annual GDP by sector",
      "Consumer Price Index (CPI) & trade bulletins",
      "Labour force & demographic surveys",
    ],
    chambers: "All ten Chambers",
  },
];

export const PRIVATE_FEEDS: PrivateFeedDetail[] = [
  {
    label: "VAT receipts",
    category: "Inland Revenue · Fiscal pulse",
    summary:
      "Aggregated VAT collections by sector, merchant class and filing period — tracking real-time domestic demand and revenue performance.",
    custody: "Raw taxpayer rows stay inside the Vault; only sector-level findings cross.",
  },
  {
    label: "Customs manifests",
    category: "Customs & Excise · Trade flow",
    summary:
      "Import and export declarations, HS tariff lines, port clearance volumes and duty receipts — measuring supply-chain and price exposure.",
    custody: "Commercial manifests remain on government hardware.",
  },
  {
    label: "Arrivals, by carrier",
    category: "Immigration & Ports · Tourism demand",
    summary:
      "Air and cruise passenger arrivals by carrier, source market and length of stay — feeding occupancy, yield and shock-modelling forecasts.",
    custody: "Passenger manifests never leave in-country storage.",
  },
  {
    label: "Ministry records",
    category: "Line Ministries · Execution",
    summary:
      "Departmental budgets, capital-project milestones, permits and service-delivery logs — linking ministry action to national growth targets.",
    custody: "Internal operational records remain under ministry custody.",
  },
  {
    label: "Payroll and licences",
    category: "Treasury & Registries · Formal economy",
    summary:
      "Public-sector payroll totals, business registrations and sector licence renewals — measuring formal employment and SME formation.",
    custody: "Personal and company filings stay strictly inside the Vault.",
  },
  {
    label: "Cabinet papers",
    category: "Cabinet Office · Decisions & mandate",
    summary:
      "Policy memoranda, Cabinet decisions, conditions and ministerial commitments — preserving institutional memory and delivery accountability.",
    custody: "Restricted to authorised officials; never exposed externally.",
  },
];

export const VAULT_DETAIL = {
  title: "The Vault · In-Country AI Data Server",
  subtitle: "Government-held hardware · Sovereign boundary",
  summary:
    "Runs AI analysis and joins private national feeds locally on government-controlled premises. Raw rows never leave the country; only findings approved by two named officials cross to the Chambers, and finished reports return here.",
  cta: "Click to open The Vault →",
};