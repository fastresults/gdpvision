import { describe, expect, it } from "vitest";

import { orderTasks, validatePlannerOutput, type PlannedTask } from "./plan-rules";

const t = (
  id: string,
  tool: PlannedTask["tool"],
  stage: PlannedTask["stage"],
  depends_on: string[],
  inputs: Record<string, string>,
  title = `Task ${id}`,
): PlannedTask => ({
  id,
  title,
  description: `Do ${title}`,
  tool,
  stage,
  inputs: Object.entries(inputs).map(([name, value]) => ({ name, value })),
  depends_on,
  expected_output: "analysis",
});

// The example directive from the brief (programme ends in two years, sector shock,
// absorption by other sectors, numbers, response plan, press release), planner order shuffled.
const exampleTasks: PlannedTask[] = [
  t("t6", "expand_finding", "communication", ["t4", "t5"], { format: "press_release" }, "Press release versions"),
  t("t5", "build_growth_plan", "synthesis", ["t2", "t3", "t4"], { objective: "absorb the shock" }, "Coordinated response plan"),
  t("t2", "run_scenario", "analysis", ["t1"], { question: "Two-year wind-down impact" }, "Model sector impact"),
  t("t3", "ask_ledger", "analysis", ["t1"], { question: "Which sectors can absorb the shock?" }, "Rank absorbing sectors"),
  t("t1", "search_second_brain", "retrieval", [], { topic: "programme and sector" }, "Retrieve sector data"),
  t("t4", "ask_ledger", "synthesis", ["t2", "t3"], { question: "Full breakdown by the numbers" }, "Quantitative breakdown"),
];

describe("directive plan rules", () => {
  it("orders the example directive into its seven tasks, adding the implied filing task last", () => {
    const res = validatePlannerOutput({ clarifying_question: null, tasks: exampleTasks });
    expect(res.ok && res.kind === "plan").toBe(true);
    if (!res.ok || res.kind !== "plan") return;
    expect(res.tasks.map((x) => x.id)).toEqual(["t1", "t2", "t3", "t4", "t5", "t6", "t7"]);
    const filing = res.tasks[6];
    expect(filing?.tool).toBe("file_to_library");
    expect([...(filing?.depends_on ?? [])].sort()).toEqual(["t1", "t2", "t3", "t4", "t5", "t6"]);
  });

  it("runs dependencies first even when the stage order would say otherwise", () => {
    const ordered = orderTasks([
      t("t1", "search_second_brain", "retrieval", ["t2"], { topic: "x" }),
      t("t2", "expand_finding", "communication", [], { format: "op_ed" }),
    ]);
    expect(ordered?.map((x) => x.id)).toEqual(["t2", "t1"]);
  });

  it("rejects circular dependencies", () => {
    const res = validatePlannerOutput({
      clarifying_question: null,
      tasks: [
        t("t1", "ask_ledger", "analysis", ["t2"], { question: "a" }),
        t("t2", "ask_ledger", "analysis", ["t1"], { question: "b" }),
      ],
    });
    expect(res.ok).toBe(false);
  });

  it("rejects unknown tools, unknown dependencies and missing required inputs", () => {
    expect(validatePlannerOutput({ clarifying_question: null, tasks: [{ ...exampleTasks[0], tool: "send_email" }] }).ok).toBe(false);
    expect(validatePlannerOutput({ clarifying_question: null, tasks: [t("t1", "ask_ledger", "analysis", ["t9"], { question: "a" })] }).ok).toBe(false);
    expect(validatePlannerOutput({ clarifying_question: null, tasks: [t("t1", "ask_ledger", "analysis", [], {})] }).ok).toBe(false);
  });

  it("rejects free text and empty plans", () => {
    expect(validatePlannerOutput("Here is your plan").ok).toBe(false);
    expect(validatePlannerOutput({ clarifying_question: null, tasks: [] }).ok).toBe(false);
  });

  it("returns a single clarifying question instead of a plan", () => {
    const res = validatePlannerOutput({ clarifying_question: "Which programme is ending?", tasks: [] });
    expect(res).toEqual({ ok: true, kind: "clarify", question: "Which programme is ending?" });
  });
});
