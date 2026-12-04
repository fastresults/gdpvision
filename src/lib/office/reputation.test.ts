import { describe, expect, it } from "vitest";
import {
  canAutoSendReply,
  computeWeightedNetSentiment,
  summarizeReputation,
  triageMention,
  type ReputationMentionInput,
} from "./reputation";

describe("minister reputation scoring and triage", () => {
  const now = Date.parse("2026-12-04T12:00:00Z");

  it("computes NPS-style weighted net sentiment and 0-100 reputation score", () => {
    const mentions: ReputationMentionInput[] = [
      { id: "1", sentiment: "positive", sourceTier: "S1", reach: 10000, riskLevel: "low", topic: "Tourism", publishedAt: "2026-12-03T10:00:00Z" },
      { id: "2", sentiment: "positive", sourceTier: "S2", reach: 5000, riskLevel: "low", topic: "Tourism", publishedAt: "2026-12-02T10:00:00Z" },
      { id: "3", sentiment: "negative", sourceTier: "S4", reach: 200, riskLevel: "low", topic: "Ports", publishedAt: "2026-12-01T10:00:00Z" },
    ];
    const summary = summarizeReputation(mentions, now);
    expect(summary.netSentiment).toBeGreaterThan(50);
    expect(summary.reputationScore).toBe(Math.round((summary.netSentiment + 100) / 2));
    expect(summary.topDrivers[0]?.topic).toBe("Tourism");
    expect(summary.topDrivers[0]?.direction).toBe("lifting");
  });

  it("returns 0 net sentiment and 50 reputation score when empty", () => {
    expect(computeWeightedNetSentiment([])).toBe(0);
    const summary = summarizeReputation([], now);
    expect(summary.reputationScore).toBe(50);
    expect(summary.deltaNetSentiment).toBeNull();
    expect(summary.negativeSpike).toBe(false);
  });

  it("flags a negative spike when 2+ high-tier or high-risk negative mentions arrive in 48h", () => {
    const mentions: ReputationMentionInput[] = [
      { id: "1", sentiment: "negative", sourceTier: "S1", reach: 20000, riskLevel: "high", publishedAt: "2026-12-04T08:00:00Z" },
      { id: "2", sentiment: "negative", sourceTier: "S2", reach: 8000, riskLevel: "medium", publishedAt: "2026-12-03T18:00:00Z" },
    ];
    const summary = summarizeReputation(mentions, now);
    expect(summary.negativeSpike).toBe(true);
  });

  it("triages crisis and high-tier negative mentions as P1", () => {
    expect(triageMention({ sentiment: "negative", sourceTier: "S3", reach: 500, riskLevel: "crisis" }).priority).toBe("P1");
    expect(triageMention({ sentiment: "negative", sourceTier: "S3", reach: 500, riskLevel: "crisis" }).recommendedAction).toBe("brief");
    expect(triageMention({ sentiment: "negative", sourceTier: "S1", reach: 10000, riskLevel: "medium" }).recommendedAction).toBe("correct");
    expect(triageMention({ sentiment: "positive", sourceTier: "S2", reach: 6000, riskLevel: "low" }).recommendedAction).toBe("amplify");
  });

  it("never allows auto-send for negative or non-low-risk mentions", () => {
    expect(canAutoSendReply({ mode: "auto_send", sentiment: "negative", riskLevel: "low", category: "thanks" })).toBe(false);
    expect(canAutoSendReply({ mode: "auto_send", sentiment: "positive", riskLevel: "medium", category: "thanks" })).toBe(false);
    expect(canAutoSendReply({ mode: "auto_send", sentiment: "positive", riskLevel: "low", category: "political" })).toBe(false);
    expect(canAutoSendReply({ mode: "approve", sentiment: "positive", riskLevel: "low", category: "thanks" })).toBe(false);
    expect(canAutoSendReply({ mode: "auto_send", sentiment: "positive", riskLevel: "low", category: "thanks" })).toBe(true);
  });
});