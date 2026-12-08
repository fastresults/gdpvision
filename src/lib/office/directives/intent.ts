// Pure rule: is what the user typed or said a quick question (answer now, with
// sources) or a directive (work to plan, approve and run)? No I/O.

export type InputIntent = "question" | "directive";

const WORK =
  /\b(draft|prepare|write|produce|compile|analy[sz]e|assess|review|model|build|create|develop|coordinate|file|save|issue|brief(?:ing)? (?:note|paper)|press release|statement|memo|cabinet note|report|breakdown|talking points|response plan|action plan|i need|we need|get me|give me a (?:full|complete))\b/i;
const ASKS = /^(?:what|which|who|whom|whose|when|where|why|how|is|are|was|were|do|does|did|can|could|should|will|would|has|have|had)\b/i;

/**
 * A request for work is a directive even when phrased as a question ("Can you
 * draft…?"). A plain question about the record is answered straight away.
 */
export function classifyInput(raw: string): InputIntent {
  const text = raw.trim();
  if (!text) return "directive";
  if (WORK.test(text)) return "directive";
  if (text.endsWith("?") || ASKS.test(text)) return "question";
  return "directive";
}
