// Pure rules for Chief of Staff directive plans: the tool catalogue, the planner's
// strict output shape, validation and task ordering. No I/O — safe on client and server.
import { z } from "zod";

export const DIRECTIVE_STAGES = ["retrieval", "analysis", "synthesis", "communication", "filing"] as const;
export type DirectiveStage = (typeof DIRECTIVE_STAGES)[number];

export type DirectiveToolId =
  | "search_second_brain"
  | "ask_ledger"
  | "deep_research_ledger"
  | "run_scenario"
  | "ask_ministry_brain"
  | "build_growth_plan"
  | "expand_finding"
  | "draft_ministry_document"
  | "file_to_library";

export interface DirectiveTool {
  id: DirectiveToolId;
  label: string;
  /** Existing platform function this tool wraps. */
  wraps: string;
  purpose: string;
  stages: readonly DirectiveStage[];
  requiredInputs: readonly string[];
  outputTypes: readonly string[];
}

export const DIRECTIVE_TOOLS: readonly DirectiveTool[] = [
  {
    id: "search_second_brain",
    label: "Search the Second Brain and corpus",
    wraps: "corpus gateway · memory_objects · country_kpis",
    purpose: "Retrieve verified records, KPIs and sector data on a topic.",
    stages: ["retrieval"],
    requiredInputs: ["topic"],
    outputTypes: ["evidence_pack"],
  },
  {
    id: "ask_ledger",
    label: "Ask the National Ledger",
    wraps: "askCounsel",
    purpose: "Cited analysis and figures from the national record.",
    stages: ["analysis", "synthesis"],
    requiredInputs: ["question"],
    outputTypes: ["analysis", "quantitative_breakdown"],
  },
  {
    id: "deep_research_ledger",
    label: "Deep research on the Ledger",
    wraps: "askCounselDeepResearch",
    purpose: "Longer cited research when a question needs depth.",
    stages: ["analysis"],
    requiredInputs: ["question"],
    outputTypes: ["analysis", "quantitative_breakdown"],
  },
  {
    id: "run_scenario",
    label: "Run a policy scenario",
    wraps: "askAndCreateScenario (Chamber 03)",
    purpose: "Model the impact of a change on sectors and GDP over a horizon.",
    stages: ["analysis"],
    requiredInputs: ["question"],
    outputTypes: ["scenario"],
  },
  {
    id: "ask_ministry_brain",
    label: "Ask the ministry brain",
    wraps: "askMinisterBrain",
    purpose: "Ministry-specific answers from its own records.",
    stages: ["retrieval", "analysis"],
    requiredInputs: ["question"],
    outputTypes: ["analysis"],
  },
  {
    id: "build_growth_plan",
    label: "Build a response plan",
    wraps: "generateLedgerArtifact (document writer)",
    purpose: "Draft a coordinated plan from earlier findings.",
    stages: ["synthesis"],
    requiredInputs: ["objective"],
    outputTypes: ["response_plan"],
  },
  {
    id: "expand_finding",
    label: "Expand a finding into a document",
    wraps: "expoundCounsel",
    purpose: "Turn findings into a policy memo, executive brief, press release, talking points or op-ed.",
    stages: ["synthesis", "communication"],
    requiredInputs: ["format"],
    outputTypes: ["policy_memo", "executive_brief", "press_release", "talking_points", "op_ed"],
  },
  {
    id: "draft_ministry_document",
    label: "Draft a ministry document",
    wraps: "generateMinisterArtifact",
    purpose: "Draft ministry communications for a named audience.",
    stages: ["communication"],
    requiredInputs: ["audience"],
    outputTypes: ["press_release", "statement", "briefing_note"],
  },
  {
    id: "file_to_library",
    label: "File outputs to the library",
    wraps: "ministry_assets · ministry_asset_events",
    purpose: "Save every output to the Digital Asset Manager, tagged to the directive.",
    stages: ["filing"],
    requiredInputs: [],
    outputTypes: ["filing_receipt"],
  },
] as const;

const TOOL_IDS = DIRECTIVE_TOOLS.map((t) => t.id) as [DirectiveToolId, ...DirectiveToolId[]];
const TOOL_BY_ID = new Map(DIRECTIVE_TOOLS.map((t) => [t.id, t]));

export const MAX_PLAN_TASKS = 12;

export const plannedTaskSchema = z.object({
  id: z.string().regex(/^t[0-9]{1,2}$/),
  title: z.string().min(3).max(140),
  description: z.string().min(3).max(600),
  tool: z.enum(TOOL_IDS),
  stage: z.enum(DIRECTIVE_STAGES),
  inputs: z.array(z.object({ name: z.string().min(1).max(60), value: z.string().max(600) })).max(8),
  depends_on: z.array(z.string()).max(MAX_PLAN_TASKS),
  expected_output: z.string().min(2).max(60),
});
export type PlannedTask = z.infer<typeof plannedTaskSchema>;

export const plannerOutputSchema = z.object({
  clarifying_question: z.string().max(300).nullable(),
  tasks: z.array(plannedTaskSchema).max(MAX_PLAN_TASKS),
});
export type PlannerOutput = z.infer<typeof plannerOutputSchema>;

/** JSON Schema handed to the model (strict mode: every property required, no extras). */
export const PLANNER_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["clarifying_question", "tasks"],
  properties: {
    clarifying_question: { type: ["string", "null"] },
    tasks: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "title", "description", "tool", "stage", "inputs", "depends_on", "expected_output"],
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
          tool: { type: "string", enum: TOOL_IDS },
          stage: { type: "string", enum: [...DIRECTIVE_STAGES] },
          inputs: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["name", "value"],
              properties: { name: { type: "string" }, value: { type: "string" } },
            },
          },
          depends_on: { type: "array", items: { type: "string" } },
          expected_output: { type: "string" },
        },
      },
    },
  },
} as const;

export type PlanValidation =
  | { ok: true; kind: "plan"; tasks: PlannedTask[] }
  | { ok: true; kind: "clarify"; question: string }
  | { ok: false; errors: string[] };

const STAGE_RANK: Record<DirectiveStage, number> = {
  retrieval: 0,
  analysis: 1,
  synthesis: 2,
  communication: 3,
  filing: 4,
};

/**
 * Order tasks so every dependency runs first; among tasks that are ready at the
 * same time, follow the platform flow (retrieval → analysis → synthesis →
 * communication → filing), then the planner's own order. Returns null on a cycle.
 */
export function orderTasks(tasks: readonly PlannedTask[]): PlannedTask[] | null {
  const index = new Map(tasks.map((t, i) => [t.id, i]));
  const remaining = new Set(tasks.map((t) => t.id));
  const done = new Set<string>();
  const ordered: PlannedTask[] = [];
  while (remaining.size) {
    const ready = tasks.filter((t) => remaining.has(t.id) && t.depends_on.every((d) => done.has(d)));
    if (!ready.length) return null;
    ready.sort(
      (a, b) => STAGE_RANK[a.stage] - STAGE_RANK[b.stage] || (index.get(a.id) ?? 0) - (index.get(b.id) ?? 0),
    );
    const next = ready[0];
    if (!next) return null;
    ordered.push(next);
    remaining.delete(next.id);
    done.add(next.id);
  }
  return ordered;
}

/** A directive always ends by filing its outputs, even when the user did not say so. */
export function ensureFilingTask(tasks: readonly PlannedTask[]): PlannedTask[] {
  const producers = tasks.filter((t) => t.stage !== "filing").map((t) => t.id);
  const filing = tasks.filter((t) => t.stage === "filing");
  if (filing.length) {
    return tasks.map((t) =>
      t.stage === "filing" ? { ...t, depends_on: [...new Set([...t.depends_on, ...producers])] } : t,
    );
  }
  let n = tasks.length + 1;
  const used = new Set(tasks.map((t) => t.id));
  while (used.has(`t${n}`)) n += 1;
  return [
    ...tasks,
    {
      id: `t${n}`,
      title: "Save all outputs to the Digital Asset Manager",
      description: "File every output in the ministry library, tagged to this directive.",
      tool: "file_to_library",
      stage: "filing",
      inputs: [],
      depends_on: producers,
      expected_output: "filing_receipt",
    },
  ];
}

/** Validate raw planner output. Nothing may be saved or run unless this returns ok. */
export function validatePlannerOutput(raw: unknown): PlanValidation {
  const parsed = plannerOutputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) };
  }
  const { clarifying_question: question, tasks } = parsed.data;
  if (question && question.trim()) return { ok: true, kind: "clarify", question: question.trim() };
  if (!tasks.length) return { ok: false, errors: ["The plan contains no tasks."] };

  const errors: string[] = [];
  const ids = new Set<string>();
  for (const t of tasks) {
    if (ids.has(t.id)) errors.push(`Duplicate task id ${t.id}.`);
    ids.add(t.id);
  }
  for (const t of tasks) {
    const tool = TOOL_BY_ID.get(t.tool);
    if (!tool) {
      errors.push(`${t.id}: unknown tool ${t.tool}.`);
      continue;
    }
    if (!tool.stages.includes(t.stage)) errors.push(`${t.id}: ${tool.label} cannot be used for ${t.stage}.`);
    for (const name of tool.requiredInputs) {
      const hit = t.inputs.find((i) => i.name === name);
      if (!hit || !hit.value.trim()) errors.push(`${t.id}: missing required input "${name}".`);
    }
    for (const d of t.depends_on) {
      if (d === t.id) errors.push(`${t.id}: depends on itself.`);
      else if (!ids.has(d)) errors.push(`${t.id}: depends on unknown task ${d}.`);
    }
  }
  if (errors.length) return { ok: false, errors };

  const withFiling = ensureFilingTask(tasks);
  if (withFiling.length > MAX_PLAN_TASKS + 1) return { ok: false, errors: ["The plan has too many tasks."] };
  const ordered = orderTasks(withFiling);
  if (!ordered) return { ok: false, errors: ["Tasks depend on each other in a circle."] };
  return { ok: true, kind: "plan", tasks: ordered };
}
