// Pure rule: is what the user typed or said a quick question (answer now, with
// sources) or a directive (work to plan, approve and run)? No I/O.
// She normally judges this herself from the whole conversation (converse.server.ts);
// this keyword rule is only the fallback for when that judgement cannot be made.

export type InputIntent = "question" | "directive";

const WORK =
  /\b(draft|prepare|write|produce|compile|analy[sz]e|assess|review|model|build|create|develop|coordinate|file|save|issue|brief(?:ing)? (?:note|paper)|press release|statement|memo|cabinet note|report|breakdown|talking points|response plan|action plan|i need|we need|get me|give me a (?:full|complete))\b/i;
/** Asking whether work is done, or what was found, is a question even when it opens with "I need". */
const CHECKS =
  /\b(verif\w*|confirm(?:ation)? (?:that|whether|if)|status|progress|update on|has (?:this|that|it|the \w+) been|have you|did you|is (?:this|that|it) (?:done|finished|complete|ready|filed)|what did you|where (?:is|are) (?:the|my|that))\b/i;
const ASKS = /^(?:what|which|who|whom|whose|when|where|why|how|is|are|was|were|do|does|did|can|could|should|will|would|has|have|had)\b/i;

/**
 * A request for work is a directive even when phrased as a question ("Can you
 * draft…?"). A plain question about the record is answered straight away.
 */
export function classifyInput(raw: string): InputIntent {
  const text = raw.trim();
  if (!text) return "directive";
  if (CHECKS.test(text)) return "question";
  if (WORK.test(text)) return "directive";
  if (text.endsWith("?") || ASKS.test(text)) return "question";
  return "directive";
}
