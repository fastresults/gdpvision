import { describe, expect, it } from "vitest";
import { unlockFormOutcome } from "./form";

describe("homepage password form (no JavaScript)", () => {
  it("correct password opens the homepage", () =>
    expect(unlockFormOutcome("4646", "4646")).toEqual({ ok: true, location: "/" }));
  it("wrong password returns to the lock screen with an error", () =>
    expect(unlockFormOutcome("1234", "4646")).toEqual({ ok: false, location: "/?gate=wrong" }));
  it("missing password is rejected", () =>
    expect(unlockFormOutcome(null, "4646").ok).toBe(false));
});
