import type { MinisterOfficePayload } from "./office.functions";

export type DecisionActionKind = "draft_response" | "open_pledge" | "ask_brain";

export interface WeeklyDecisionItem {
  id: string;
  source: "pledge" | "kpi" | "press" | "cabinet";
  urgencyScore: number;
  tag: string;
  title: string;
  detail: string;
  actionLabel: string;
  actionKind: DecisionActionKind;
  href?: string;
}

/**
 * Pure ranking of the top 3 urgent decisions for the minister this week.
 * Priority order:
 *  1. Off-track / overdue mandate pledges (100)
 *  2. Red KPIs missing target (92)
 *  3. Flagged / escalated / pinned P1 press signals (88)
 *  4. Pending Cabinet agenda items (80)
 *  5. At-risk pledges (72)
 */
export function computeWeeklyDecisions(office: MinisterOfficePayload, limit = 3): WeeklyDecisionItem[] {
  const candidates: WeeklyDecisionItem[] = [];

  for (const d of office.deliverables) {
    if (d.status === "off_track") {
      candidates.push({
        id: `pledge-${d.id}`,
        source: "pledge",
        urgencyScore: 100,
        tag: "Overdue pledge",
        title: d.title,
        detail: d.pledgeTitle ? `Mandate: ${d.pledgeTitle} · Off track` : "Off track — needs ministerial sign-off",
        actionLabel: "Open pledge",
        actionKind: "open_pledge",
        href: "#pledges",
      });
    } else if (d.status === "at_risk") {
      candidates.push({
        id: `pledge-${d.id}`,
        source: "pledge",
        urgencyScore: 72,
        tag: "At-risk pledge",
        title: d.title,
        detail: d.pledgeTitle ? `Mandate: ${d.pledgeTitle} · At risk` : "At risk — review delivery blockers",
        actionLabel: "Open pledge",
        actionKind: "open_pledge",
        href: "#pledges",
      });
    }
  }

  for (const k of office.kpis) {
    if (k.rag === "red") {
      const gap =
        k.latestValue !== null && k.target !== null
          ? `${Math.abs(k.target - k.latestValue).toFixed(2)}${k.unit ? ` ${k.unit}` : ""} off target`
          : "Below target threshold";
      candidates.push({
        id: `kpi-${k.id}`,
        source: "kpi",
        urgencyScore: 92,
        tag: "Red KPI",
        title: k.label,
        detail: `${gap}${k.latestPeriod ? ` (${k.latestPeriod})` : ""}`,
        actionLabel: "Ask the Brain",
        actionKind: "ask_brain",
      });
    }
  }

  for (const s of office.signals) {
    if (s.state === "flagged" || s.state === "escalated" || s.state === "pinned") {
      candidates.push({
        id: `press-${s.id}`,
        source: "press",
        urgencyScore: 88,
        tag: "P1 Press",
        title: s.title,
        detail: s.excerpt ?? "Flagged press item awaiting ministry response",
        actionLabel: "Draft response",
        actionKind: "draft_response",
      });
    }
  }

  for (const c of office.cabinetItems) {
    const status = (c.status ?? "").toLowerCase();
    if (status !== "approved" && status !== "completed" && status !== "closed") {
      candidates.push({
        id: `cabinet-${c.id}`,
        source: "cabinet",
        urgencyScore: 80,
        tag: "Cabinet item",
        title: c.title,
        detail: c.sessionTitle ? `${c.sessionTitle}${c.scheduledFor ? ` · ${c.scheduledFor}` : ""}` : "Pending Cabinet decision",
        actionLabel: "Ask the Brain",
        actionKind: "ask_brain",
      });
    }
  }

  return candidates
    .sort((a, b) => b.urgencyScore - a.urgencyScore)
    .slice(0, limit);
}