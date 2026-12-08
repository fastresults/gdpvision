// Pure rules for a conversation turn with the Chief of Staff: what she may
// return, how much of the conversation she re-reads, and the check that her
// answer only uses figures she actually looked up. No I/O.
import { z } from "zod";

export const CONVERSE_OUTCOMES = ["answer", "ask", "plan", "revise", "clarify"] as const;
export type ConverseOutcome = (typeof CONVERSE_OUTCOMES)[number];

export const converseOutputSchema = z.object({
  outcome: z.enum(CONVERSE_OUTCOMES),
  reply: z.string().trim().min(1).max(6000),
  spoken: z.string().max(1200),
  directive: z.string().max(8000).nullable(),
});
export type ConverseOutput = z.infer<typeof converseOutputSchema>;

export const CONVERSE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["outcome", "reply", "spoken", "directive"],
  properties: {
    outcome: { type: "string", enum: CONVERSE_OUTCOMES },
    reply: { type: "string" },
    spoken: { type: "string" },
    directive: { type: ["string", "null"] },
  },
} as const;

/** She re-reads at most this much of the conversation before replying. */
export const CONVERSATION_WINDOW_MS = 2 * 60 * 60 * 1000;
export const CONVERSATION_MAX_TURNS = 12;

export function conversationWindow<T extends { created_at: string }>(turns: readonly T[], now: number): T[] {
  return turns.filter((t) => now - Date.parse(t.created_at) <= CONVERSATION_WINDOW_MS).slice(-CONVERSATION_MAX_TURNS);
}

/**
 * What actually happens with her chosen outcome. A change to a plan needs a plan
 * awaiting approval, and work needs an instruction; otherwise the safer reading wins.
 */
export function settleOutcome(
  out: ConverseOutput,
  open: { planAwaitingApproval: boolean; questionBeforePlanning: boolean },
  userMessage: string,
): { outcome: ConverseOutcome; directive: string | null } {
  const directive = out.directive?.trim() || null;
  const hasPlanAwaitingApproval = open.planAwaitingApproval;
  // An answer to her question needs a question to be open; otherwise it is new work.
  if (out.outcome === "clarify") {
    return open.questionBeforePlanning ? { outcome: "clarify", directive: directive ?? userMessage.trim() } : { outcome: "plan", directive: directive ?? userMessage.trim() };
  }
  if (out.outcome === "revise") {
    return hasPlanAwaitingApproval ? { outcome: "revise", directive: directive ?? userMessage.trim() } : { outcome: "plan", directive: directive ?? userMessage.trim() };
  }
  if (out.outcome === "plan") return { outcome: "plan", directive: directive ?? userMessage.trim() };
  return { outcome: out.outcome, directive: null };
}

const NUMBER = /(EC\$|US\$|[$€£])?\s?(\d[\d,]*(?:\.\d+)?)(\s?(?:%|percent|per cent|million|billion|thousand|bn|pp)\b|%)?/gi;

function numbersIn(text: string): number[] {
  const out: number[] = [];
  for (const m of text.matchAll(/\d[\d,]*(?:\.\d+)?/g)) {
    const n = Number(m[0].replace(/,/g, ""));
    if (Number.isFinite(n)) out.push(n);
  }
  return out;
}

const decimals = (raw: string) => raw.split(".")[1]?.length ?? 0;
const roundTo = (n: number, dp: number) => Math.round(n * 10 ** dp) / 10 ** dp;

/**
 * Figures in her answer that do not appear in anything she looked up. Only
 * real figures count: money, percentages, quantities with a unit, decimals and
 * numbers of three digits or more. Years, task numbers and small counts do not.
 * A figure is supported when the evidence holds it, or holds a value that rounds to it.
 */
export function unsupportedFigures(reply: string, evidence: string): string[] {
  const known = numbersIn(evidence);
  const out: string[] = [];
  for (const m of reply.matchAll(NUMBER)) {
    const raw = (m[2] ?? "").replace(/,/g, "");
    const value = Number(raw);
    if (!Number.isFinite(value)) continue;
    const isYear = !m[1] && !m[3] && /^\d{4}$/.test(raw) && value >= 1900 && value <= 2100;
    const isFigure = Boolean(m[1]) || Boolean(m[3]) || raw.includes(".") || raw.length >= 3;
    if (!isFigure || isYear) continue;
    const dp = decimals(raw);
    const supported = known.some((k) => k === value || roundTo(k, dp) === value);
    const shown = m[0].trim();
    if (!supported && !out.includes(shown)) out.push(shown);
  }
  return out;
}

/** The form her words take when spoken: no markdown, no citation markers, capped in length at a sentence end. */
export function spokenForm(text: string, maxWords = 75): string {
  const plain = text
    .replace(/\[[A-Za-z]?\d+(?:\s*,\s*[A-Za-z]?\d+)*\]/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/^\s*(?:[-*•]|\d+[.)])\s+/gm, "")
    .replace(/[*_`>|]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:?!])/g, "$1")
    .trim();
  const words = plain.split(" ");
  if (words.length <= maxWords) return plain;
  const cut = words.slice(0, maxWords).join(" ");
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("; "));
  return end > cut.length * 0.5 ? cut.slice(0, end + 1) : `${cut}.`;
}

/** A saved turn of the conversation, as the panel shows it. */
export interface TurnSource {
  title: string;
  kind?: string;
  url?: string | null;
}
export interface TurnLink {
  label: string;
  assetId: string;
}
export interface ChiefTurnView {
  id: string;
  speaker: "user" | "chief";
  kind: string;
  input_mode: string;
  body: string;
  spoken_text: string | null;
  sources: TurnSource[];
  links: TurnLink[];
  directive_id: string | null;
  created_at: string;
}

