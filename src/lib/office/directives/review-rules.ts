// Pure quality-control rules for the Chief of Staff's review of a draft before
// it is filed: mechanical checks and how the final mark is decided. No I/O.
import { findUncitedFigures } from "./run-rules";

export type QcStatus = "unchecked" | "checked" | "needs_attention";

export interface DraftFacts {
  stage: string;
  outputType: string;
  markdown: string;
  /** How many numbered sources the draft carries. */
  citations: number;
  /** Gaps the tool itself reported. */
  missingData: readonly string[];
  /** A question was put to the user and went unanswered. */
  questionUnanswered: boolean;
}

/** Evidence packs, analyses and drafted documents are reviewed; filing receipts are not. */
export function needsReview(stage: string, outputType: string): boolean {
  return stage !== "filing" && outputType !== "filing_receipt";
}

/** Only written analyses and documents go to the reviewer for a read-through. */
export function needsReadThrough(stage: string, outputType: string): boolean {
  return needsReview(stage, outputType) && stage !== "retrieval" && outputType !== "scenario";
}

const PLACEHOLDER = /\[(?:tbd|tbc|insert[^\]]*|name|date|x+|placeholder[^\]]*)\]|\bTBD\b|\bTBC\b|\bXX+\b|lorem ipsum/i;

/** Checks that need no judgement. Each entry is one plain sentence for the user. */
export function mechanicalIssues(d: DraftFacts): string[] {
  const issues: string[] = [];
  const body = d.markdown.trim();
  if (d.stage !== "retrieval" && d.outputType !== "scenario" && body.length < 200) issues.push("The draft is too short to be complete.");
  if (PLACEHOLDER.test(body)) issues.push("The draft contains unfilled placeholders.");
  if (d.stage === "retrieval" && d.citations === 0) issues.push("No records matched, so there is no evidence to draw on.");
  const cited = new Set<number>();
  for (const m of body.matchAll(/\[(\d+)\]/g)) cited.add(Number(m[1]));
  const beyond = [...cited].filter((n) => n < 1 || n > d.citations);
  if (d.citations > 0 && beyond.length) issues.push(`Source marker${beyond.length === 1 ? "" : "s"} ${beyond.slice(0, 5).map((n) => `[${n}]`).join(", ")} ${beyond.length === 1 ? "does" : "do"} not match a listed source.`);
  if (d.outputType !== "scenario") {
    const uncited = findUncitedFigures(body);
    if (uncited.length) issues.push(`${uncited.length} figure${uncited.length === 1 ? " has" : "s have"} no source: “${(uncited[0] ?? "").slice(0, 120)}”${uncited.length > 1 ? " and others" : ""}.`);
  }
  for (const gap of d.missingData.slice(0, 4)) issues.push(`Data gap: ${gap}`);
  if (d.questionUnanswered) issues.push("My question went unanswered, so this was completed without that information.");
  return issues;
}

export interface QcResult {
  status: QcStatus;
  notes: string[];
}

/** Checked only when neither the mechanical checks nor the read-through found anything. */
export function qcVerdict(mechanical: readonly string[], readThrough: readonly string[], revised: boolean): QcResult {
  const notes = [...mechanical, ...readThrough].map((n) => n.trim()).filter(Boolean);
  const unique = [...new Set(notes)].slice(0, 8);
  if (unique.length === 0) return { status: "checked", notes: revised ? ["Corrected once after review, then passed."] : [] };
  return { status: "needs_attention", notes: revised ? [...unique, "Corrected once after review; these points remain."].slice(0, 9) : unique };
}

/** A failed read-through is sent back once, and only while there is time to redo the work. */
export function shouldRevise(verdict: "pass" | "revise", alreadyRevised: boolean, timeLeftMs: number): boolean {
  return verdict === "revise" && !alreadyRevised && timeLeftMs > 100_000;
}
