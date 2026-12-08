import { describe, expect, it } from "vitest";

import { classifyInput } from "./intent";

describe("classifyInput", () => {
  it("answers a plain question straight away", () => {
    expect(classifyInput("What is the largest sector by GDP share?")).toBe("question");
    expect(classifyInput("how many visitors arrived last year")).toBe("question");
  });
  it("treats a request for work as a directive, even when phrased as a question", () => {
    expect(classifyInput("Can you draft a press release on the results?")).toBe("directive");
    expect(classifyInput("Review our latest KPIs and prepare a Cabinet note")).toBe("directive");
    expect(classifyInput("I need a complete breakdown of the impact on tourism")).toBe("directive");
  });
  it("treats a statement with no question as a directive", () => {
    expect(classifyInput("The programme ends in two years.")).toBe("directive");
  });
});
