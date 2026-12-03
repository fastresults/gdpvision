import type { MinisterOfficePayload } from "./office.functions";

export type HealthStatus = "on_track" | "watch" | "act_now";

export interface MinistryHealthResult {
  score: number;
  status: HealthStatus;
  statusLabel: "On track" | "Watch" | "Act now";
  components: {
    kpiScore: number | null;
    pledgeScore: number | null;
    pressScore: number | null;
  };
}

const SECTOR_PALETTE = [
  "var(--sector-01)",
  "var(--sector-02)",
  "var(--sector-03)",
  "var(--sector-04)",
  "var(--sector-05)",
  "var(--sector-06)",
  "var(--sector-07)",
  "var(--sector-08)",
  "var(--sector-09)",
  "var(--sector-10)",
  "var(--sector-11)",
  "var(--sector-12)",
] as const;

/** Pick a deterministic sector colour token for a ministry so each office has its own identity. */
export function pickMinistryAccent(slug: string, sectorCodes: string[]): string {
  const key = (sectorCodes[0] ?? slug).toLowerCase();
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return SECTOR_PALETTE[hash % SECTOR_PALETTE.length] ?? "var(--sector-01)";
}

/**
 * Pure Ministry Health Score (0–100) combining:
 * - KPI health (45%): green=100, amber=60, red=20, neutral=70
 * - Pledge delivery (35%): on_track=100, at_risk=55, off_track=15
 * - Press pulse (20%): 100 minus 12 per flagged/urgent signal, clamped 25..100
 * Missing dimensions are omitted and remaining weights re-normalised; if all empty, defaults to 72 (Watch).
 */
export function computeMinistryHealth(office: MinisterOfficePayload): MinistryHealthResult {
  const kpiScore =
    office.kpis.length > 0
      ? Math.round(
          office.kpis.reduce((sum, k) => {
            if (k.rag === "green") return sum + 100;
            if (k.rag === "amber") return sum + 60;
            if (k.rag === "red") return sum + 20;
            return sum + 70;
          }, 0) / office.kpis.length,
        )
      : null;

  const pledgeScore =
    office.deliverables.length > 0
      ? Math.round(
          office.deliverables.reduce((sum, d) => {
            if (d.status === "on_track") return sum + 100;
            if (d.status === "at_risk") return sum + 55;
            return sum + 15;
          }, 0) / office.deliverables.length,
        )
      : null;

  const pressScore =
    office.signals.length > 0
      ? Math.max(
          25,
          Math.min(
            100,
            100 -
              office.signals.filter((s) => s.state === "flagged" || s.state === "escalated" || s.state === "pinned")
                .length *
                12,
          ),
        )
      : null;

  const weighted: Array<{ score: number; weight: number }> = [];
  if (kpiScore !== null) weighted.push({ score: kpiScore, weight: 0.45 });
  if (pledgeScore !== null) weighted.push({ score: pledgeScore, weight: 0.35 });
  if (pressScore !== null) weighted.push({ score: pressScore, weight: 0.2 });

  const score =
    weighted.length > 0
      ? Math.round(
          weighted.reduce((s, w) => s + w.score * w.weight, 0) / weighted.reduce((s, w) => s + w.weight, 0),
        )
      : 72;

  const status: HealthStatus = score >= 75 ? "on_track" : score >= 50 ? "watch" : "act_now";
  const statusLabel = status === "on_track" ? "On track" : status === "watch" ? "Watch" : "Act now";

  return {
    score,
    status,
    statusLabel,
    components: { kpiScore, pledgeScore, pressScore },
  };
}