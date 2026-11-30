import { passwordMatches } from "./password";

/** Where the no-JavaScript password form sends the visitor after checking the password. */
export function unlockFormOutcome(input: unknown, expected: string) {
  const ok = typeof input === "string" && passwordMatches(input, expected);
  return { ok, location: ok ? "/" : "/?gate=wrong" } as const;
}
