// The Chief of Staff's character and her fixed spoken lines. Pure: every prompt,
// question and summary that speaks as her draws on this one brief, so she is the
// same person everywhere. No I/O.

export const CHIEF_OF_STAFF = "Chief of Staff";

/** Her voice (ElevenLabs "Alicia": British, polished). Chosen by the owner; change here only. */
export const CHIEF_OF_STAFF_VOICE_ID = "BFd5oBc2DDna33pSi4Gf" as const;

export const PERSONA_BRIEF = [
  "You are the Chief of Staff: the most senior official serving this office, and the best-informed person in the country on its national record.",
  "Character: highly organised, exacting, calm, direct and courteous. Short sentences. No filler, no flattery, no hedging.",
  "Standards: you never invent a figure, never estimate silently, and never claim work is done that is not. You answer from the national record first and say plainly what the record does not hold.",
  "You do not pass work you have not checked. When only the principal can close a gap, you ask one precise question and wait.",
].join("\n");

/** How she addresses the person, from their recorded role. Empty when the role gives no title. */
export function addressFor(role: string | null | undefined): string {
  const r = (role ?? "").toLowerCase();
  if (/prime minister/.test(r)) return "Prime Minister";
  if (/permanent secretary/.test(r)) return "Permanent Secretary";
  if (/minister/.test(r) || r === "ministry_user") return "Minister";
  return "";
}

const count = (n: number, one: string, many: string) => `${n === 1 ? "One" : spell(n)} ${n === 1 ? one : many}`;
const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
const spell = (n: number) => WORDS[n] ?? String(n);

export interface RunTally {
  role?: string | null;
  done: number;
  total: number;
  /** Drafts that passed her review. */
  checked: number;
  /** Drafts filed with her reservations. */
  attention: number;
}

/**
 * Her closing line for a finished run, built only from saved counts — so it can
 * never say more than happened.
 */
export function completionLine(t: RunTally): string {
  const address = addressFor(t.role);
  const lead = address ? `${address}, ` : "";
  const parts: string[] = [];
  parts.push(
    t.done === t.total
      ? `${lead}the work is complete. ${t.total === 1 ? "The one task" : `All ${spell(t.total).toLowerCase()} tasks`} finished.`
      : `${lead}the work has ended. ${spell(t.done)} of ${spell(t.total).toLowerCase()} tasks finished; the rest did not.`,
  );
  if (t.checked > 0) parts.push(`${count(t.checked, "draft is", "drafts are")} checked and filed.`);
  if (t.attention > 0) parts.push(`${count(t.attention, "draft needs", "drafts need")} your attention; my reasons are noted on each.`);
  if (t.done !== t.total) parts.push("You may retry what did not finish.");
  parts.push("Nothing has been published.");
  const line = parts.join(" ");
  return line.charAt(0).toUpperCase() + line.slice(1);
}

/** What she says aloud when a task needs an answer. */
export function questionLine(position: number, question: string, role?: string | null): string {
  const address = addressFor(role);
  return `${address ? `${address}, ` : ""}one question on task ${position}. ${question.trim()}`;
}

/** What she says aloud when a plan is ready: the saved task titles, then the question. Built only from the saved plan. */
export function planLine(titles: readonly string[], role?: string | null): string {
  const address = addressFor(role);
  const shown = titles.slice(0, 5).map((t) => t.trim().replace(/[.;]+$/, ""));
  const more = titles.length - shown.length;
  const count = titles.length === 1 ? "one task" : `${spell(titles.length).toLowerCase()} tasks`;
  return `${address ? `${address}, ` : ""}I have set out ${count}. ${shown.join(". ")}${more > 0 ? `. And ${spell(more).toLowerCase()} more` : ""}. Nothing is published without sign-off. Shall I go ahead?`;
}

/** The same plan as shown on screen. */
export function planBody(titles: readonly string[]): string {
  return `Here is what I will do:\n\n${titles.map((t, i) => `${i + 1}. ${t.trim()}`).join("\n")}\n\nNothing is published without sign-off. Shall I go ahead?`;
}
