import { describe, expect, it } from "vitest";
import { CHAMBERS } from "./chambers";

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

describe("CHAMBERS promise statements", () => {
  it("gives every Chamber a 15–20 word plain-language promise", () => {
    expect(CHAMBERS).toHaveLength(10);
    for (const chamber of CHAMBERS) {
      const count = wordCount(chamber.promise);
      expect(count, `Chamber ${chamber.index} (${chamber.title}) has ${count} words`).toBeGreaterThanOrEqual(15);
      expect(count, `Chamber ${chamber.index} (${chamber.title}) has ${count} words`).toBeLessThanOrEqual(20);
    }
  });
});