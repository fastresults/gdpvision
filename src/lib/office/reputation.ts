/**
 * Pure Minister Reputation scoring, Chamber 05-style triage, and auto-send safety rules.
 */
export type SourceTier = "S1" | "S2" | "S3" | "S4" | "S5";
export type MentionChannel =
  | "press"
  | "x"
  | "facebook"
  | "instagram"
  | "linkedin"
  | "youtube"
  | "tiktok"
  | "other";
export type MentionSentiment = "positive" | "neutral" | "negative";
export type MentionPriority = "P1" | "P2" | "P3" | "P4";
export type RiskLevel = "low" | "medium" | "high" | "crisis";
export type RecommendedAction =
  | "respond"
  | "correct"
  | "amplify"
  | "brief"
  | "monitor"
  | "ignore";
export type ReplyMode = "suggest" | "approve" | "auto_send";

export type ReputationMentionInput = {
  id: string;
  sentiment: MentionSentiment;
  sourceTier: SourceTier;
  reach: number;
  riskLevel: RiskLevel;
  topic?: string | null;
  publishedAt: string;
};

export type TopicDriver = {
  topic: string;
  mentions: number;
  netImpact: number;
  direction: "lifting" | "hurting" | "neutral";
};

export type ReputationSummary = {
  totalMentions: number;
  positiveCount: number;
  neutralCount: number;
  negativeCount: number;
  /** NPS-style weighted share of positive minus weighted share of negative (-100 to +100). */
  netSentiment: number;
  /** 0 to 100 reputation index derived from netSentiment. */
  reputationScore: number;
  /** Delta vs previous 30-day window (null if no previous data). */
  deltaNetSentiment: number | null;
  negativeSpike: boolean;
  topDrivers: TopicDriver[];
};

const TIER_WEIGHT: Record<SourceTier, number> = {
  S1: 5,
  S2: 3.5,
  S3: 2,
  S4: 1.2,
  S5: 0.7,
};

export const LOW_RISK_AUTO_SEND_CATEGORIES = new Set([
  "thanks",
  "event_info",
  "service_link",
]);

export function mentionWeight(tier: SourceTier, reach: number): number {
  const safeReach = Math.max(0, Number.isFinite(reach) ? reach : 0);
  const reachFactor = 1 + Math.log10(Math.max(1, safeReach));
  return (TIER_WEIGHT[tier] ?? 1) * reachFactor;
}

export function computeWeightedNetSentiment(mentions: ReputationMentionInput[]): number {
  if (mentions.length === 0) return 0;
  let totalW = 0;
  let posW = 0;
  let negW = 0;
  for (const m of mentions) {
    const w = mentionWeight(m.sourceTier, m.reach);
    totalW += w;
    if (m.sentiment === "positive") posW += w;
    else if (m.sentiment === "negative") negW += w;
  }
  if (totalW === 0) return 0;
  return Math.round(((posW - negW) / totalW) * 100);
}

export function summarizeReputation(
  mentions: ReputationMentionInput[],
  nowMs = Date.now(),
): ReputationSummary {
  const dayMs = 86_400_000;
  const windowStart = nowMs - 30 * dayMs;
  const prevStart = nowMs - 60 * dayMs;
  const recent48h = nowMs - 2 * dayMs;

  const current = mentions.filter((m) => Date.parse(m.publishedAt) >= windowStart);
  const previous = mentions.filter((m) => {
    const t = Date.parse(m.publishedAt);
    return t >= prevStart && t < windowStart;
  });

  let positiveCount = 0;
  let neutralCount = 0;
  let negativeCount = 0;
  const byTopic = new Map<string, { mentions: number; impact: number }>();

  for (const m of current) {
    if (m.sentiment === "positive") positiveCount++;
    else if (m.sentiment === "negative") negativeCount++;
    else neutralCount++;

    const topic = (m.topic ?? "").trim();
    if (topic) {
      const w = mentionWeight(m.sourceTier, m.reach);
      const signed = m.sentiment === "positive" ? w : m.sentiment === "negative" ? -w : 0;
      const cur = byTopic.get(topic) ?? { mentions: 0, impact: 0 };
      cur.mentions += 1;
      cur.impact += signed;
      byTopic.set(topic, cur);
    }
  }

  const netSentiment = computeWeightedNetSentiment(current);
  const reputationScore = Math.max(0, Math.min(100, Math.round((netSentiment + 100) / 2)));
  const prevNet = previous.length > 0 ? computeWeightedNetSentiment(previous) : null;
  const deltaNetSentiment = prevNet === null ? null : netSentiment - prevNet;

  const recentNegatives = current.filter(
    (m) =>
      m.sentiment === "negative" &&
      Date.parse(m.publishedAt) >= recent48h &&
      (m.riskLevel === "high" || m.riskLevel === "crisis" || m.sourceTier === "S1" || m.sourceTier === "S2"),
  );
  const negativeSpike = recentNegatives.length >= 2;

  const topDrivers: TopicDriver[] = Array.from(byTopic.entries())
    .map(([topic, d]) => ({
      topic,
      mentions: d.mentions,
      netImpact: Math.round(d.impact * 10) / 10,
      direction: (d.impact > 0.5 ? "lifting" : d.impact < -0.5 ? "hurting" : "neutral") as TopicDriver["direction"],
    }))
    .sort((a, b) => Math.abs(b.netImpact) - Math.abs(a.netImpact))
    .slice(0, 5);

  return {
    totalMentions: current.length,
    positiveCount,
    neutralCount,
    negativeCount,
    netSentiment,
    reputationScore,
    deltaNetSentiment,
    negativeSpike,
    topDrivers,
  };
}

/** Chamber 05-style triage: derives P1–P4 priority and recommended action with a one-line reason. */
export function triageMention(input: {
  sentiment: MentionSentiment;
  sourceTier: SourceTier;
  reach: number;
  riskLevel: RiskLevel;
}): { priority: MentionPriority; recommendedAction: RecommendedAction; reason: string } {
  const highTier = input.sourceTier === "S1" || input.sourceTier === "S2";

  if (input.riskLevel === "crisis") {
    return {
      priority: "P1",
      recommendedAction: "brief",
      reason: "Crisis-level mention requires immediate minister briefing and cleared response.",
    };
  }
  if (input.sentiment === "negative" && (input.riskLevel === "high" || highTier)) {
    return {
      priority: "P1",
      recommendedAction: "correct",
      reason: `High-visibility ${input.sourceTier} negative coverage needs a factual correction.`,
    };
  }
  if (input.sentiment === "negative" && input.riskLevel === "medium") {
    return {
      priority: "P2",
      recommendedAction: "respond",
      reason: "Moderate-risk criticism warrants a calm, sourced reply.",
    };
  }
  if (input.sentiment === "positive" && (highTier || input.reach >= 5000)) {
    return {
      priority: "P2",
      recommendedAction: "amplify",
      reason: "Strong positive coverage with meaningful reach worth sharing.",
    };
  }
  if (input.sentiment === "neutral" && highTier) {
    return {
      priority: "P3",
      recommendedAction: "monitor",
      reason: "Major-outlet neutral mention; track for follow-up coverage.",
    };
  }
  if (input.sentiment === "negative") {
    return {
      priority: "P3",
      recommendedAction: "monitor",
      reason: "Low-reach negative mention; monitor before deciding to engage.",
    };
  }
  return {
    priority: "P4",
    recommendedAction: "ignore",
    reason: "Low-impact mention with no action needed.",
  };
}

/**
 * Hard safety guard: negative, political/legal/crisis, or medium+ risk mentions
 * ALWAYS require a named official's approval — never auto-send.
 */
export function canAutoSendReply(params: {
  mode: ReplyMode;
  sentiment: MentionSentiment;
  riskLevel: RiskLevel;
  category?: string | null;
  allowedCategories?: string[];
}): boolean {
  if (params.mode !== "auto_send") return false;
  if (params.sentiment === "negative") return false;
  if (params.riskLevel !== "low") return false;
  const cat = (params.category ?? "").trim().toLowerCase();
  if (!LOW_RISK_AUTO_SEND_CATEGORIES.has(cat)) return false;
  if (params.allowedCategories && !params.allowedCategories.includes(cat)) return false;
  return true;
}

export function normalizeMentionUrl(raw: string): string {
  try {
    const u = new URL(raw.trim());
    u.hash = "";
    return u.toString().replace(/\/+$/, "").toLowerCase();
  } catch {
    return raw.trim().toLowerCase();
  }
}