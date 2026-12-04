// Pure rules and types for the Minister's Growth Plan executive paper.

import bcBriefingRoom from "@/assets/illustrations/bc-briefing-room.jpg.asset.json";
import bcInstrument from "@/assets/illustrations/bc-instrument.jpg.asset.json";
import bcLedgerCost from "@/assets/illustrations/bc-ledger-cost.jpg.asset.json";
import bcPaths from "@/assets/illustrations/bc-paths.jpg.asset.json";
import bcSeal from "@/assets/illustrations/bc-seal.jpg.asset.json";
import sectionBriefing from "@/assets/illustrations/section-briefing.jpg.asset.json";
import sectionCorpus from "@/assets/illustrations/section-corpus.jpg.asset.json";
import sectionProvenance from "@/assets/illustrations/section-provenance.jpg.asset.json";

export type PlanIllustrationKey =
  | "cover"
  | "energy"
  | "emissions"
  | "poverty"
  | "health"
  | "human_dev"
  | "jobs"
  | "trade";

export const PLAN_ILLUSTRATIONS: Record<PlanIllustrationKey, { url: string; label: string }> = {
  cover: { url: bcBriefingRoom.url, label: "Cabinet briefing table" },
  energy: { url: bcInstrument.url, label: "Precision energy instrument" },
  emissions: { url: bcPaths.url, label: "Transition pathways" },
  poverty: { url: bcLedgerCost.url, label: "Household ledger" },
  health: { url: sectionProvenance.url, label: "Public wellbeing record" },
  human_dev: { url: sectionCorpus.url, label: "Human capital archive" },
  jobs: { url: sectionBriefing.url, label: "Workforce planning" },
  trade: { url: bcSeal.url, label: "National trade seal" },
};

export type PlanCitationSource = "second_brain" | "library" | "deep_research";

export type PlanCitation = {
  index: number;
  sourceType: PlanCitationSource;
  title: string;
  url?: string;
  snippet?: string;
};

export type PlanMove = {
  title: string;
  owner: string;
  milestone90d: string;
  milestone1y: string;
  milestone3y: string;
};

export type PlanSectionContent = {
  whereWeStand: string;
  regionalComparison: string;
  growthOutcome: string;
  progressMeasure: string;
  recommendedIntention: string;
  moves: PlanMove[];
  talkingPoints: string[];
  risks: string[];
  whatWouldChangeOurMind: string;
  exhibitTitle: string;
  peerAverage?: number | null;
  researchSummary?: string;
  researchError?: string;
};

export type PlanSummary = {
  growthThesis?: string;
  headlineRecommendations: string[];
  generatedAt?: string;
  evidenceCounts?: {
    secondBrain: number;
    library: number;
    deepResearch: number;
  };
};

export type PlanStatus = "draft" | "in_review" | "approved" | "archived";
export type PlanConfidence = "high" | "medium" | "low";

export type MinisterPlanSectionDTO = {
  id: string;
  planId: string;
  kpiId: string;
  kpiLabel: string;
  kpiUnit: string | null;
  sortOrder: number;
  currentValue: number | null;
  targetValue: number | null;
  proposedTarget: number | null;
  direction: "up" | "down";
  confidence: PlanConfidence;
  illustrationKey: PlanIllustrationKey;
  content: PlanSectionContent;
  citations: PlanCitation[];
  ministerIntention: string | null;
  status: "pending" | "running" | "completed" | "failed";
};

export type MinisterPlanDTO = {
  id: string;
  countryCode: string;
  ministryId: string;
  ministrySlug: string;
  kpiId: string | null;
  version: number;
  status: PlanStatus;
  governingMessage: string;
  summary: PlanSummary;
  generationStatus: "idle" | "running" | "completed" | "failed";
  generationStep: string | null;
  createdBy: string;
  submittedBy: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  sections: MinisterPlanSectionDTO[];
};

export type KpiBriefSummary = {
  planId: string;
  status: PlanStatus;
  generationStatus: "idle" | "running" | "completed" | "failed";
  proposedTarget: number | null;
  updatedAt: string;
};

export function pickIllustrationKey(kpiLabel: string, unit?: string | null): PlanIllustrationKey {
  const text = `${kpiLabel} ${unit ?? ""}`.toLowerCase();
  if (/renewable|solar|wind|energy|electric|power|grid/.test(text)) return "energy";
  if (/co2|carbon|emission|climate|methane|greenhouse/.test(text)) return "emissions";
  if (/poverty|inequality|gini|deprivation|income/.test(text)) return "poverty";
  if (/life expectancy|health|mortality|hospital|clinic|nutrition/.test(text)) return "health";
  if (/human development|hdi|literacy|school|education|skill/.test(text)) return "human_dev";
  if (/unemployment|employment|job|labour|labor|workforce/.test(text)) return "jobs";
  if (/trade|export|import|gdp|fdi|investment|tourism|debt|fiscal/.test(text)) return "trade";
  return "cover";
}

export function inferKpiDirection(kpiLabel: string): "up" | "down" {
  const lower = kpiLabel.toLowerCase();
  if (/poverty|unemployment|co2|emission|inflation|debt|deficit|mortality|crime|import bill/.test(lower)) {
    return "down";
  }
  return "up";
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function proposeKpiTarget(
  currentValue: number | null,
  existingTarget: number | null,
  direction: "up" | "down",
  unit?: string | null,
): { target: number | null; isProposed: boolean; rationale: string } {
  if (existingTarget !== null && Number.isFinite(existingTarget)) {
    return {
      target: round2(existingTarget),
      isProposed: false,
      rationale: "Official target from the National Data Ledger.",
    };
  }
  if (currentValue === null || !Number.isFinite(currentValue)) {
    return {
      target: null,
      isProposed: false,
      rationale: "No baseline value recorded yet to propose a target.",
    };
  }

  const unitLower = (unit ?? "").toLowerCase();
  const isIndex01 = unitLower.includes("0-1") || (currentValue > 0 && currentValue < 1 && unitLower.includes("index"));
  const isPercent = unitLower.includes("%") || unitLower.includes("percent");

  let proposed: number;
  if (direction === "down") {
    proposed = Math.max(0, currentValue * 0.85);
  } else if (isIndex01) {
    proposed = Math.min(0.98, currentValue + (1 - currentValue) * 0.2);
  } else if (isPercent) {
    proposed = Math.min(100, currentValue < 10 ? currentValue + 5 : currentValue * 1.15);
  } else {
    proposed = currentValue * 1.1;
  }

  return {
    target: round2(proposed),
    isProposed: true,
    rationale: `Recommended 3-year progress target (${direction === "down" ? "15% reduction" : "ambitious step-up"} from current baseline) for the minister to accept or adjust; it is a planning proposal, not a forecast or guaranteed outcome.`,
  };
}

export function computeSectionConfidence(input: {
  brain: number;
  library: number;
  research: number;
  hasCurrentValue: boolean;
}): PlanConfidence {
  const sourcesPresent = [input.brain > 0, input.library > 0, input.research > 0].filter(Boolean).length;
  const total = input.brain + input.library + input.research;
  if (input.hasCurrentValue && sourcesPresent >= 2 && total >= 3) return "high";
  if (input.hasCurrentValue && total >= 1) return "medium";
  return "low";
}

export function numberCitations(raw: Array<Omit<PlanCitation, "index">>): PlanCitation[] {
  const seen = new Set<string>();
  const out: PlanCitation[] = [];
  for (const item of raw) {
    const key = `${item.sourceType}::${(item.url ?? item.title).trim().toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ ...item, index: out.length + 1 });
  }
  return out;
}

export function isPlanSectionContentComplete(
  content: Partial<PlanSectionContent>,
  citations: PlanCitation[],
): boolean {
  const movesComplete =
    Array.isArray(content.moves) &&
    content.moves.length === 3 &&
    content.moves.every((move) =>
      [move.title, move.owner, move.milestone90d, move.milestone1y, move.milestone3y].every(
        (value) => typeof value === "string" && value.trim().length > 0,
      ),
    );
  return Boolean(
    content.whereWeStand?.trim() &&
      content.growthOutcome?.trim() &&
      content.progressMeasure?.trim() &&
      content.recommendedIntention?.trim() &&
      content.exhibitTitle?.trim() &&
      movesComplete &&
      Array.isArray(content.talkingPoints) &&
      content.talkingPoints.length === 5 &&
      content.talkingPoints.every((point) => point.trim().length > 0) &&
      citations.some((citation) => citation.sourceType === "deep_research"),
  );
}

export function getPlanCompletionIssue(
  plan: Pick<MinisterPlanDTO, "generationStatus" | "sections">,
): string | null {
  if (plan.generationStatus !== "completed") return "Plan generation is not complete.";
  if (plan.sections.length === 0) return "The plan has no KPI sections.";
  const incomplete = plan.sections.find(
    (section) =>
      section.status !== "completed" || !isPlanSectionContentComplete(section.content, section.citations),
  );
  return incomplete ? `${incomplete.kpiLabel} is missing required research or plan content.` : null;
}

export function canSubmitPlan(plan: {
  status: PlanStatus;
  generationStatus: MinisterPlanDTO["generationStatus"];
}): { allowed: boolean; reason?: string } {
  if (plan.generationStatus !== "completed") {
    return { allowed: false, reason: "Complete every researched KPI section and the executive summary before approval." };
  }
  if (plan.status !== "draft") {
    return { allowed: false, reason: "Only a completed draft can be submitted for approval." };
  }
  return { allowed: true };
}

export function canApprovePlan(
  plan: {
    createdBy: string;
    submittedBy: string | null;
    status: PlanStatus;
    generationStatus: MinisterPlanDTO["generationStatus"];
  },
  actorId: string,
): { allowed: boolean; reason?: string } {
  if (plan.generationStatus !== "completed") {
    return { allowed: false, reason: "An incomplete plan cannot be approved." };
  }
  if (plan.status !== "in_review") {
    return { allowed: false, reason: "Submit the draft for review before approving." };
  }
  const author = plan.submittedBy ?? plan.createdBy;
  if (author === actorId) {
    return {
      allowed: false,
      reason: "Two-person release required: a second official must approve this plan.",
    };
  }
  return { allowed: true };
}