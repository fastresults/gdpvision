// Server-only: runs an approved directive plan. Tasks are rows; each call claims
// ready tasks, runs them through the existing platform functions, saves one
// output per task and moves the plan forward. It never needs the page open.
//
// A background run has no signed-in session, so before every task it re-checks
// that the person who approved the plan still has access to the ministry.
import type { Json } from "@/integrations/supabase/types";
import type { CoreContext } from "@/lib/core-context";

import { addressFor, completionLine } from "./persona";
import { mechanicalIssues, needsReadThrough, needsReview, qcVerdict, shouldRevise, type QcResult } from "./review-rules";
import {
  afterFailure,
  MAX_QUESTIONS_PER_DIRECTIVE,
  attemptLimitMs,
  TASK_LIMIT_REASON,
  taskTimeLeftMs,
  findUncitedFigures,
  pickExpandKind,
  pickMinistryTemplate,
  planRunState,
  STALE_RUNNING_MS,
  TASK_TIME_LIMIT_MS,
} from "./run-rules";

type Db = CoreContext["supabase"];

interface TaskRow {
  id: string;
  task_key: string;
  position: number;
  title: string;
  description: string;
  tool: string;
  stage: string;
  inputs: Json;
  depends_on: string[];
  expected_output: string;
  status: string;
  attempts: number;
  started_at: string | null;
  first_started_at: string | null;
  question: string | null;
  answer: string | null;
  question_unanswered: boolean;
}

interface Citation {
  n: number;
  title: string;
  kind?: string;
  url?: string | null;
}

interface ToolOutput {
  title: string;
  outputType: string;
  markdown: string;
  citations: Citation[];
  missingData: string[];
  payload?: Record<string, Json>;
}

interface UpstreamOutput {
  taskKey: string;
  title: string;
  markdown: string;
  citations: Citation[];
}

interface RunScope {
  db: Db;
  directiveId: string;
  directiveText: string;
  countryCode: string;
  countryName: string;
  ministryId: string;
  ministryName: string;
  ministrySlug: string;
  approverId: string;
  /** Recorded role of the person who issued the directive; decides how she addresses them. */
  userRole: string | null;
}

/** A failure that a retry cannot fix (missing data, lost access). */
class FinalTaskError extends Error {}

/**
 * The same task with a note placed ahead of its brief: the user's answer to her
 * question, or the corrections from her review. Every tool reads the brief, so
 * every tool sees it.
 */
function withNote(task: TaskRow, note: string): TaskRow {
  const n = note.trim().slice(0, 600);
  if (!n) return task;
  const inputs = task.inputs && typeof task.inputs === "object" && !Array.isArray(task.inputs) ? { ...task.inputs } : {};
  for (const key of ["question", "objective"]) {
    const v = inputs[key];
    if (typeof v === "string" && v.trim()) inputs[key] = `${n}\n\n${v}`;
  }
  return { ...task, description: `${n} ${task.description}`.trim(), inputs };
}

/** What the user told her (or did not) when she asked about this task. */
function answerNote(task: TaskRow): string {
  if (!task.question) return "";
  if (task.answer?.trim()) return `The principal was asked: "${task.question}" and answered: "${task.answer.trim()}". Work from that answer.`;
  if (task.question_unanswered) return `The principal was asked: "${task.question}" and did not answer in time. Proceed without it and state this gap plainly.`;
  return "";
}

const input = (task: TaskRow, name: string): string => {
  const v = task.inputs && typeof task.inputs === "object" && !Array.isArray(task.inputs) ? task.inputs[name] : undefined;
  return typeof v === "string" ? v.trim() : "";
};

/** Earlier findings as one cited block, renumbered so markers stay unique across tasks. */
function mergeUpstream(upstream: UpstreamOutput[], maxChars: number, startAt = 0): { text: string; citations: Citation[] } {
  const citations: Citation[] = [];
  const parts: string[] = [];
  const share = Math.max(600, Math.floor(maxChars / Math.max(1, upstream.length)));
  for (const u of upstream) {
    const offset = citations.length + startAt;
    const body = u.markdown.replace(/\[(\d+)\]/g, (_m, n: string) => `[${Number(n) + offset}]`).slice(0, share);
    for (const c of u.citations) citations.push({ ...c, n: c.n + offset });
    parts.push(`### ${u.title}\n${body}`);
  }
  return { text: parts.join("\n\n"), citations: citations.slice(0, 40) };
}

/** A record's stored fields as one readable line (never raw JSON). */
function payloadSummary(payload: Json): string {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return "";
  const parts: string[] = [];
  for (const [key, value] of Object.entries(payload)) {
    if (/^(synced_at|source_url|url|id|series|slug)$/.test(key)) continue;
    const text =
      typeof value === "string" ? value : typeof value === "number" ? String(value) : Array.isArray(value) ? value.filter((v) => typeof v === "string").slice(0, 6).join(", ") : "";
    if (!text.trim() || /^https?:\/\//.test(text)) continue;
    parts.push(`${key.replace(/_/g, " ")}: ${text.trim().slice(0, 160)}`);
    if (parts.length >= 6) break;
  }
  return parts.join("; ");
}

const STOP = new Set(["with", "from", "that", "this", "their", "about", "into", "over", "under", "between", "among", "trends", "trend", "data", "records", "record", "evidence", "current", "latest", "season", "seasonal", "analysis", "review", "results", "antigua", "barbuda"]);
const tokens = (s: string) => Array.from(new Set(s.toLowerCase().match(/[a-z0-9]{4,}/g) ?? [])).filter((w) => !STOP.has(w)).slice(0, 6);

async function searchSecondBrain(scope: RunScope, task: TaskRow): Promise<ToolOutput> {
  const topic = input(task, "topic") || task.title;
  const found = await searchRecords(scope.db, scope.countryCode, topic);
  return { title: task.title, outputType: "evidence_pack", ...found };
}

/** Second Brain records and indicators matching a topic. Shared by the task runner and the Chief of Staff's own look-ups. */
export async function searchRecords(db: Db, countryCode: string, topic: string): Promise<{ markdown: string; citations: Citation[]; missingData: string[] }> {
  const scope = { db, countryCode };
  const words = tokens(topic);
  const citations: Citation[] = [];
  const lines: string[] = [];
  if (words.length) {
    const [records, kpis] = await Promise.all([
      scope.db
        .from("memory_objects")
        .select("id, title, kind, payload, weight")
        .eq("scope_key", scope.countryCode)
        .or(words.map((w) => `title.ilike.%${w}%`).join(","))
        .order("weight", { ascending: false })
        .limit(60),
      scope.db
        .from("country_kpis")
        .select("id, label, latest_value, unit, latest_period")
        .eq("country_code", scope.countryCode)
        .or(words.map((w) => `label.ilike.%${w}%`).join(","))
        .limit(10),
    ]);
    // Keep the records that match the most words of the topic; one shared word (e.g. "summit") is not a match when better ones exist.
    const hits = (title: string) => words.filter((w) => title.toLowerCase().includes(w)).length;
    const ranked = (records.data ?? []).map((r) => ({ r, score: hits(r.title) })).sort((a, b) => b.score - a.score);
    const best = ranked[0]?.score ?? 0;
    const kept = ranked.filter((x) => x.score >= Math.max(1, best - 1) && (best < 2 || x.score >= 2)).slice(0, 12).map((x) => x.r);
    if (kept.length) {
      lines.push("## Second Brain records");
      for (const r of kept) {
        citations.push({ n: citations.length + 1, title: r.title, kind: r.kind });
        const detail = payloadSummary(r.payload);
        lines.push(`- **${r.title}** (${r.kind.replace(/_/g, " ")}) [${citations.length}]${detail ? ` — ${detail}` : ""}`);
      }
    }
    if (kpis.data?.length) {
      lines.push("", "## Indicators on record");
      for (const k of kpis.data) {
        citations.push({ n: citations.length + 1, title: k.label, kind: "kpi" });
        const value = k.latest_value === null ? "no value recorded" : `${Number(k.latest_value).toFixed(2)} ${k.unit ?? ""}`.trim();
        lines.push(`- ${k.label}: ${value}${k.latest_period ? ` (${k.latest_period})` : ""} [${citations.length}]`);
      }
    }
  }
  const missingData = citations.length ? [] : [`No Second Brain records or indicators match "${topic}".`];
  return {
    markdown: citations.length ? lines.join("\n") : `No matching records were found for "${topic}".`,
    citations,
    missingData,
  };
}

function withContext(question: string, upstream: UpstreamOutput[], max: number, startAt = 0): string {
  if (!upstream.length) return question.slice(0, max);
  const room = max - question.length - 40;
  if (room < 200) return question.slice(0, max);
  return `${question}\n\nFindings from earlier tasks:\n${mergeUpstream(upstream, room, startAt).text}`.slice(0, max);
}

async function askLedger(scope: RunScope, task: TaskRow, upstream: UpstreamOutput[], deep: boolean): Promise<ToolOutput> {
  const core = await import("@/lib/counsel-core.server");
  const question = withContext(input(task, "question") || task.description, upstream, 2000);
  const ctx = { supabase: scope.db, userId: scope.approverId };
  const answer = deep
    ? await core.runCounselDeepResearch({ scopeKey: scope.countryCode, question }, ctx)
    : await core.runAskCounsel({ scopeKey: scope.countryCode, question }, ctx);
  const citations: Citation[] = answer.citations.map((c, i) => ({ n: i + 1, title: c.title, kind: c.kind }));
  for (const r of answer.research_sources) citations.push({ n: citations.length + 1, title: r.title, kind: "web", url: r.url });
  const missingData = answer.evidence_state === "insufficient" ? [answer.evidence_reason ?? "The Second Brain does not hold enough evidence to answer this fully."] : [];
  return {
    title: task.title,
    outputType: "analysis",
    markdown: [answer.spoken_block, answer.written_block].filter(Boolean).join("\n\n"),
    citations,
    missingData,
    payload: { counsel_answer_id: answer.id, deep_research: answer.used_deep_research },
  };
}

async function runScenario(scope: RunScope, task: TaskRow, upstream: UpstreamOutput[]): Promise<ToolOutput> {
  const { askAndCreateScenarioCore } = await import("@/lib/scenarios/ask-core.server");
  const question = withContext(input(task, "question") || task.description, upstream, 1200);
  const res = await askAndCreateScenarioCore({ countryCode: scope.countryCode, question }, { supabase: scope.db, userId: scope.approverId });
  if (!res.id) throw new FinalTaskError(`Data missing: ${res.note ?? "this question could not be shaped into a scenario."}`);
  const { data: row } = await scope.db.from("scenarios").select("title, horizon_years, assumptions").eq("id", res.id).maybeSingle();
  const a = (row?.assumptions ?? {}) as { thesis?: string; risks?: string[]; moves?: Array<{ label: string; from: number; to: number; rationale: string }>; assumptions_list?: string[] };
  const md = [
    `## ${row?.title ?? "Scenario"}`,
    `Horizon: ${row?.horizon_years ?? "—"} years. Saved as a draft scenario in Chamber 03 — a model run, not a forecast.`,
    a.thesis ? `\n### Thesis\n${a.thesis}` : "",
    a.moves?.length ? `\n### Lever moves\n${a.moves.map((m) => `- ${m.label}: ${m.rationale}`).join("\n")}` : "",
    a.risks?.length ? `\n### Risks\n${a.risks.map((r) => `- ${r}`).join("\n")}` : "",
    a.assumptions_list?.length ? `\n### Assumptions\n${a.assumptions_list.map((r) => `- ${r}`).join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  return { title: task.title, outputType: "scenario", markdown: md, citations: [], missingData: [], payload: { scenario_id: res.id } };
}

async function askMinistryBrain(scope: RunScope, task: TaskRow, upstream: UpstreamOutput[]): Promise<ToolOutput> {
  const { runAskMinisterBrain } = await import("@/lib/office/office-ai-core.server");
  const res = await runAskMinisterBrain(
    { country_code: scope.countryCode, ministry_slug: scope.ministrySlug, question: withContext(input(task, "question") || task.description, upstream, 1500) },
    { supabase: scope.db, userId: scope.approverId },
  );
  const citations = res.citations.map((c) => ({ n: c.index, title: c.title, kind: c.kind }));
  return {
    title: task.title,
    outputType: "analysis",
    markdown: res.answer,
    citations,
    missingData: citations.length ? [] : ["No ministry records matched this question."],
  };
}

/** Documents written from earlier findings: memos, briefs, releases, talking points, response plans. */
async function writeFromFindings(scope: RunScope, task: TaskRow, upstream: UpstreamOutput[], kindHint: string, outputType: string, extra: string): Promise<ToolOutput> {
  if (!upstream.length) throw new FinalTaskError("Data missing: no earlier findings were produced for this document to draw on.");
  const { generateLedgerArtifact } = await import("@/lib/ledger-artifact.server");
  const merged = mergeUpstream(upstream, 18_000);
  const result = await generateLedgerArtifact(
    {
      artifact: pickExpandKind(kindHint),
      sourceQuestion: scope.directiveText.slice(0, 2000),
      sourceAnswer: merged.text.slice(0, 20_000),
      citations: merged.citations.map((c) => ({ n: c.n, kind: c.kind ?? "citation", title: c.title, url: c.url ?? null })),
      refinement: `${task.title}. ${task.description} ${extra}`.trim().slice(0, 500),
    },
    scope.countryName,
  );
  return {
    title: task.title,
    outputType,
    markdown: result.body_md,
    citations: merged.citations,
    missingData: [],
    payload: { document_title: result.title },
  };
}

async function draftMinistryDocument(scope: RunScope, task: TaskRow, upstream: UpstreamOutput[]): Promise<ToolOutput> {
  const { runGenerateMinisterArtifact } = await import("@/lib/office/office-ai-core.server");
  const audience = input(task, "audience");
  const template = pickMinistryTemplate(`${task.expected_output} ${task.title}`);
  const brief = `${task.title}. ${task.description}${audience ? ` Audience: ${audience}.` : ""} Use only the findings below; do not add figures that are not in them.`;
  // The template numbers its own ministry records from [1] (at most six), so earlier findings start at [7].
  const OWN = 6;
  const res = await runGenerateMinisterArtifact(
    { country_code: scope.countryCode, ministry_slug: scope.ministrySlug, template, focus: withContext(brief, upstream, 1500, OWN), save_to_comms: false },
    { supabase: scope.db, userId: scope.approverId },
  );
  const carried = mergeUpstream(upstream, 1500, OWN).citations.filter((c) => res.body.includes(`[${c.n}]`));
  return {
    title: task.title,
    outputType: template === "press_statement" ? "press_release" : template === "cabinet_note" ? "cabinet_note" : "briefing_note",
    markdown: res.body,
    citations: [...res.citations.map((c) => ({ n: c.index, title: c.title, kind: c.kind })), ...carried],
    missingData: upstream.length ? [] : ["Drafted without findings from earlier tasks."],
    payload: { template, draft: true },
  };
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "output";

/** Save every produced document to the ministry library. One library file per task, so a retry never duplicates. */
async function fileToLibrary(scope: RunScope, task: TaskRow): Promise<ToolOutput> {
  const { data: outputs } = await scope.db
    .from("office_directive_outputs")
    .select("id, task_id, title, output_type, content_markdown, citations, missing_data, asset_id, created_at, qc_status, qc_notes")
    .eq("directive_id", scope.directiveId)
    .neq("output_type", "filing_receipt")
    .order("created_at");
  const rows = outputs ?? [];
  if (!rows.length) throw new FinalTaskError("Nothing was produced, so there is nothing to file.");
  const filed: string[] = [];
  const tag = `directive:${scope.directiveId.slice(0, 8)}`;
  for (const o of rows) {
    if (o.asset_id) {
      filed.push(o.title);
      continue;
    }
    const sources = (Array.isArray(o.citations) ? (o.citations as unknown as Citation[]) : []).map((c) => `- [${c.n}] ${c.title}${c.url ? ` — ${c.url}` : ""}`);
    const gaps = (Array.isArray(o.missing_data) ? o.missing_data : []).filter((m): m is string => typeof m === "string").map((m) => `- ${m}`);
    const reviewNotes = (Array.isArray(o.qc_notes) ? o.qc_notes : []).filter((m): m is string => typeof m === "string").map((m) => `- ${m}`);
    const reviewLine =
      o.qc_status === "checked"
        ? "_Checked by the Chief of Staff._"
        : o.qc_status === "needs_attention"
          ? "_Reviewed by the Chief of Staff: needs your attention. Her points are listed at the end._"
          : "";
    const markdown = [
      `# ${o.title}`,
      "",
      "_Draft prepared by the Chief of Staff for review. Not approved for publication._",
      ...(reviewLine ? ["", reviewLine] : []),
      "",
      o.content_markdown ?? "",
      ...(sources.length ? ["", "## Sources", ...sources] : []),
      ...(reviewNotes.length ? ["", "## Chief of Staff review", ...reviewNotes] : []),
      ...(gaps.length ? ["", "## Data missing", ...gaps] : []),
      "",
    ].join("\n");
    const bytes = new TextEncoder().encode(markdown);
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    const sha256 = Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
    const fileName = `${slug(o.title)}.md`;
    const storagePath = `${scope.countryCode}/${scope.ministryId}/directives/${scope.directiveId}/${o.task_id}.md`;

    const { data: existing } = await scope.db
      .from("ministry_assets")
      .select("id")
      .eq("country_code", scope.countryCode)
      .eq("ministry_id", scope.ministryId)
      .eq("sha256", sha256)
      .is("archived_at", null)
      .maybeSingle();
    let assetId = existing?.id ?? null;
    if (!assetId) {
      const up = await scope.db.storage.from("ministry-assets").upload(storagePath, new Blob([bytes], { type: "text/markdown" }), { contentType: "text/markdown", upsert: true });
      if (up.error) throw new Error(`The library did not accept "${o.title}".`);
      const { data: asset, error } = await scope.db
        .from("ministry_assets")
        .insert({
          country_code: scope.countryCode,
          ministry_id: scope.ministryId,
          ministry_slug: scope.ministrySlug,
          folder: o.output_type.includes("press") || o.output_type === "statement" ? "media" : "reports",
          title: o.title,
          file_name: fileName,
          storage_path: storagePath,
          mime_type: "text/markdown",
          kind: "document",
          size_bytes: bytes.byteLength,
          sha256,
          sensitivity: "internal",
          tags: ["directive", tag, o.output_type, ...(o.qc_status === "checked" ? ["checked"] : o.qc_status === "needs_attention" ? ["needs-attention"] : [])],
          uploaded_by: scope.approverId,
          uploaded_by_name: "Chief of Staff",
          notes: `Drafted for the directive: ${scope.directiveText.slice(0, 220)}`,
          extracted_text: markdown,
        })
        .select("id")
        .single();
      if (error || !asset) throw new Error(`"${o.title}" could not be recorded in the library.`);
      assetId = asset.id;
      await scope.db.from("ministry_asset_events").insert({
        asset_id: assetId,
        country_code: scope.countryCode,
        ministry_id: scope.ministryId,
        actor_id: scope.approverId,
        event_type: "uploaded",
        detail: { folder: "directive", kind: "document", size_bytes: bytes.byteLength, version: 1, directive_id: scope.directiveId },
      });
    }
    await scope.db.from("office_directive_outputs").update({ asset_id: assetId }).eq("id", o.id);
    filed.push(o.title);
  }
  return {
    title: task.title,
    outputType: "filing_receipt",
    markdown: `Filed ${filed.length} document${filed.length === 1 ? "" : "s"} in the ministry library, tagged ${tag}:\n${filed.map((f) => `- ${f}`).join("\n")}`,
    citations: [],
    missingData: [],
    payload: { filed: filed.length, tag },
  };
}

async function runTool(scope: RunScope, task: TaskRow, upstream: UpstreamOutput[]): Promise<ToolOutput> {
  switch (task.tool) {
    case "search_second_brain":
      return searchSecondBrain(scope, task);
    case "ask_ledger":
      return askLedger(scope, task, upstream, false);
    case "deep_research_ledger":
      return askLedger(scope, task, upstream, true);
    case "run_scenario":
      return runScenario(scope, task, upstream);
    case "ask_ministry_brain":
      return askMinistryBrain(scope, task, upstream);
    case "build_growth_plan":
      return writeFromFindings(scope, task, upstream, "policy memo", "response_plan", `Write it as a response plan for this objective: ${input(task, "objective")}`);
    case "expand_finding":
      return writeFromFindings(scope, task, upstream, input(task, "format") || task.expected_output, pickExpandKind(input(task, "format") || task.expected_output), "");
    case "draft_ministry_document":
      return draftMinistryDocument(scope, task, upstream);
    case "file_to_library":
      return fileToLibrary(scope, task);
    default:
      throw new FinalTaskError(`"${task.tool}" is not a tool this plan may use.`);
  }
}

function readable(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (/time limit|five-minute limit/i.test(raw)) return raw;
  if (/rate limit|budget cap/i.test(raw)) return "The hourly limit for Ledger questions was reached. It will work again within the hour.";
  if (/429|quota|credits/i.test(raw)) return "The AI service is busy or out of allowance. Please try again shortly.";
  if (err instanceof FinalTaskError) return raw;
  return raw.length > 220 ? `${raw.slice(0, 217)}…` : raw;
}

function withTimeLimit<T>(work: Promise<T>, limitMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_resolve, reject) => {
    const message = limitMs < TASK_TIME_LIMIT_MS ? TASK_LIMIT_REASON : `This task passed its time limit of ${Math.round(TASK_TIME_LIMIT_MS / 1000)} seconds.`;
    timer = setTimeout(() => reject(new Error(message)), limitMs);
  });
  return Promise.race([work, limit]).finally(() => clearTimeout(timer));
}

async function log(scope: RunScope, type: string, detail: Record<string, Json>, taskId?: string) {
  await scope.db.from("office_directive_events").insert({
    directive_id: scope.directiveId,
    country_code: scope.countryCode,
    ministry_id: scope.ministryId,
    actor_id: null,
    event_type: type,
    detail,
    ...(taskId ? { task_id: taskId } : {}),
  });
}

async function loadScope(db: Db, directiveId: string): Promise<{ scope: RunScope; planId: string } | null> {
  const { data: d } = await db.from("office_directives").select("id, status, directive_text, country_code, ministry_id, user_role").eq("id", directiveId).maybeSingle();
  if (!d || d.status !== "running") return null;
  const { data: plan } = await db
    .from("office_directive_plans")
    .select("id, approved_by")
    .eq("directive_id", directiveId)
    .eq("status", "approved")
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!plan?.approved_by) return null;
  const [{ data: ministry }, { data: country }] = await Promise.all([
    db.from("ministries").select("name, slug").eq("id", d.ministry_id).maybeSingle(),
    db.from("countries").select("name").eq("code", d.country_code).maybeSingle(),
  ]);
  if (!ministry) return null;
  return {
    planId: plan.id,
    scope: {
      db,
      directiveId,
      directiveText: d.directive_text,
      countryCode: d.country_code,
      countryName: country?.name ?? d.country_code,
      ministryId: d.ministry_id,
      ministryName: ministry.name,
      ministrySlug: ministry.slug,
      approverId: plan.approved_by,
      userRole: d.user_role,
    },
  };
}

const TASK_COLUMNS =
  "id, task_key, position, title, description, tool, stage, inputs, depends_on, expected_output, status, attempts, started_at, first_started_at, question, answer, question_unanswered";

/**
 * Bring the plan up to date and claim work: re-queue lost tasks, mark blocked
 * ones, close the directive when everything has ended, and claim up to `max`
 * ready tasks (each claim is atomic, so two runners never take the same task).
 */
async function claimReady(scope: RunScope, planId: string, max: number): Promise<{ claimed: TaskRow[]; readyLeft: number; finished: boolean }> {
  const { db } = scope;
  // Time limits first: a task past five minutes, or a directive past its limit, is stopped before anything is claimed.
  await db.rpc("enforce_directive_limits");
  const read = async () => ((await db.from("office_directive_tasks").select(TASK_COLUMNS).eq("plan_id", planId).order("position")).data ?? []) as TaskRow[];
  let tasks = await read();

  const staleBefore = Date.now() - STALE_RUNNING_MS;
  for (const t of tasks.filter((x) => x.status === "running" && x.started_at && Date.parse(x.started_at) < staleBefore)) {
    const next = afterFailure(t.attempts, true, taskTimeLeftMs(t.first_started_at, Date.now()));
    const reason = "The task stopped responding and was restarted.";
    await db.from("office_directive_tasks").update({ status: next, failure_reason: reason, ...(next === "failed" ? { finished_at: new Date().toISOString() } : {}) }).eq("id", t.id).eq("status", "running");
    await log(scope, next === "failed" ? "task_failed" : "task_retry", { reason, attempt: t.attempts }, t.id);
  }
  if (tasks.some((x) => x.status === "running")) tasks = await read();

  const state = planRunState(tasks);
  for (const key of state.blocked) {
    const t = tasks.find((x) => x.task_key === key);
    if (!t) continue;
    const reason = t.stage === "filing" ? "Nothing was produced, so there is nothing to file." : "A task this one depends on did not finish.";
    await db.from("office_directive_tasks").update({ status: "blocked", failure_reason: reason, finished_at: new Date().toISOString() }).eq("id", t.id).eq("status", "queued");
    await log(scope, "task_blocked", { reason }, t.id);
  }

  if (state.finished && state.outcome) {
    const done = tasks.filter((t) => t.status === "complete").length;
    const { data: marks } = await db.from("office_directive_outputs").select("qc_status, output_type").eq("directive_id", scope.directiveId).neq("output_type", "filing_receipt");
    // Her closing line is built from saved counts only, so it cannot overstate what happened.
    const summary = completionLine({
      role: scope.userRole,
      done,
      total: tasks.length,
      checked: (marks ?? []).filter((m) => m.qc_status === "checked").length,
      attention: (marks ?? []).filter((m) => m.qc_status === "needs_attention").length,
    });
    const { data: closed } = await db.from("office_directives").update({ status: state.outcome, summary }).eq("id", scope.directiveId).eq("status", "running").select("id").maybeSingle();
    if (closed) await log(scope, "directive_finished", { outcome: state.outcome, completed: done, total: tasks.length });
    return { claimed: [], readyLeft: 0, finished: true };
  }

  const claimed: TaskRow[] = [];
  let readyLeft = 0;
  for (const key of state.ready) {
    const t = tasks.find((x) => x.task_key === key);
    if (!t) continue;
    if (claimed.length >= max) {
      readyLeft += 1;
      continue;
    }
    const { data: row } = await db
      .from("office_directive_tasks")
      .update({
        status: "running",
        attempts: t.attempts + 1,
        started_at: new Date().toISOString(),
        // The five-minute clock starts at the first attempt and is not reset by retries.
        ...(t.first_started_at ? {} : { first_started_at: new Date().toISOString() }),
        finished_at: null,
      })
      .eq("id", t.id)
      .eq("status", "queued")
      .eq("attempts", t.attempts)
      .select(TASK_COLUMNS)
      .maybeSingle();
    if (row) claimed.push(row as TaskRow);
  }
  return { claimed, readyLeft, finished: false };
}

async function runClaimedTask(scope: RunScope, planId: string, task: TaskRow): Promise<void> {
  const { db } = scope;
  await log(scope, "task_started", { attempt: task.attempts, tool: task.tool }, task.id);
  try {
    const { data: allowed } = await db.rpc("has_ministry_access", { _user_id: scope.approverId, _country_code: scope.countryCode, _ministry_id: scope.ministryId });
    if (allowed !== true) throw new FinalTaskError("The person who approved this plan no longer has access to this ministry.");

    const upstream: UpstreamOutput[] = [];
    if (task.depends_on.length && task.stage !== "filing") {
      const { data: deps } = await db.from("office_directive_tasks").select("id, task_key, position").eq("plan_id", planId).in("task_key", task.depends_on).order("position");
      const ids = (deps ?? []).map((d) => d.id);
      const { data: outs } = ids.length ? await db.from("office_directive_outputs").select("task_id, title, content_markdown, citations").in("task_id", ids) : { data: [] };
      for (const d of deps ?? []) {
        const o = (outs ?? []).find((x) => x.task_id === d.id);
        if (o?.content_markdown) upstream.push({ taskKey: d.task_key, title: o.title, markdown: o.content_markdown, citations: (o.citations ?? []) as unknown as Citation[] });
      }
    }

    const limitMs = attemptLimitMs(task.first_started_at, Date.now());
    if (limitMs < 5_000) throw new FinalTaskError(TASK_LIMIT_REASON);
    const deadline = Date.now() + limitMs;
    const findings = mergeUpstream(upstream, 6000).text;
    const brief = { directive: scope.directiveText, title: task.title, description: task.description, findings, address: addressFor(scope.userRole) };
    const judged = task.stage !== "retrieval" && task.stage !== "filing";

    // She asks before she starts: once per task, and only for what the user alone can settle.
    if (judged && !task.question) {
      const { count: asked } = await db.from("office_directive_tasks").select("id", { count: "exact", head: true }).eq("plan_id", planId).not("question", "is", null);
      if ((asked ?? 0) < MAX_QUESTIONS_PER_DIRECTIVE) {
        const { findBlockingGap } = await import("./review.server");
        const gap = await withTimeLimit(findBlockingGap(brief), Math.min(limitMs, 45_000)).catch(() => null);
        if (gap) {
          // Asking is not an attempt: the count goes back so the task keeps all its tries.
          const { data: paused } = await db
            .from("office_directive_tasks")
            .update({ status: "needs_input", question: gap.question, question_reason: gap.reason || null, asked_at: new Date().toISOString(), attempts: Math.max(0, task.attempts - 1) })
            .eq("id", task.id)
            .eq("status", "running")
            .eq("attempts", task.attempts)
            .select("id")
            .maybeSingle();
          if (paused) {
            await log(scope, "task_question_asked", { question: gap.question, reason: gap.reason }, task.id);
            return;
          }
        }
      }
    }

    const produce = async (): Promise<{ out: ToolOutput; qc: QcResult; revised: boolean }> => {
      const working = withNote(task, answerNote(task));
      let out = await runTool(scope, working, upstream);
      if (!out.markdown.trim()) throw new Error("The task returned an empty result.");
      if (!needsReview(task.stage, out.outputType)) return { out, qc: { status: "unchecked", notes: [] }, revised: false };

      const facts = (o: ToolOutput) => ({
        stage: task.stage,
        outputType: o.outputType,
        markdown: o.markdown,
        citations: o.citations.length,
        missingData: o.missingData,
        questionUnanswered: task.question_unanswered,
      });
      if (!needsReadThrough(task.stage, out.outputType)) return { out, qc: qcVerdict(mechanicalIssues(facts(out)), [], false), revised: false };

      // Her read-through, against the task as approved and the other drafts of this directive.
      const { reviewDraft } = await import("./review.server");
      const { data: others } = await db
        .from("office_directive_outputs")
        .select("title, content_markdown")
        .eq("directive_id", scope.directiveId)
        .neq("task_id", task.id)
        .in("output_type", ["press_release", "cabinet_note", "briefing_note", "response_plan", "policy_memo", "exec_brief", "talking_points", "op_ed"]);
      const otherDrafts = (others ?? []).map((o) => `### ${o.title}\n${(o.content_markdown ?? "").slice(0, 900)}`).join("\n\n");
      let review = await reviewDraft(brief, out.markdown, otherDrafts);
      let revised = false;
      if (review && shouldRevise(review.verdict, false, deadline - Date.now())) {
        // Sent back once for correction. If the correction fails, her review stands on the first draft.
        const again = await runTool(scope, withNote(working, `Correct these points from review: ${review.revision_brief || review.issues.join(" ")}`), upstream).catch(() => null);
        if (again?.markdown.trim()) {
          out = again;
          revised = true;
          review = deadline - Date.now() > 25_000 ? await reviewDraft(brief, out.markdown, otherDrafts) : null;
        }
      }
      const readThrough = review
        ? review.verdict === "pass"
          ? []
          : review.issues.length
            ? review.issues
            : ["The draft did not pass my review."]
        : [revised ? "Corrected once, but my second review could not be completed in time." : "My read-through could not be completed for this draft."];
      return { out, qc: qcVerdict(mechanicalIssues(facts(out)), readThrough, revised), revised };
    };

    const { out, qc, revised } = await withTimeLimit(produce(), Math.max(1_000, deadline - Date.now()));
    // If a time limit stopped this task while it worked, its late result is not saved.
    const { data: still } = await db.from("office_directive_tasks").select("status, attempts").eq("id", task.id).maybeSingle();
    if (still?.status !== "running" || still.attempts !== task.attempts) return;

    // No uncited numbers: an analysis with figures and no source at all is rejected; single unsourced figures are flagged.
    if (task.stage === "analysis" || task.stage === "retrieval") {
      const uncited = findUncitedFigures(out.markdown);
      if (uncited.length && out.citations.length === 0) {
        throw new FinalTaskError("Data missing: the analysis stated figures but no source could be found for them, so it was rejected.");
      }
      for (const u of uncited.slice(0, 8)) out.missingData.push(`No source for: ${u}`);
    }

    const { error: saveErr } = await db.from("office_directive_outputs").upsert(
      {
        task_id: task.id,
        directive_id: scope.directiveId,
        country_code: scope.countryCode,
        ministry_id: scope.ministryId,
        title: out.title,
        output_type: out.outputType,
        content_markdown: out.markdown,
        payload: out.payload ?? {},
        citations: out.citations as unknown as Json[],
        missing_data: out.missingData,
        qc_status: qc.status,
        qc_notes: qc.notes,
      },
      { onConflict: "task_id" },
    );
    if (saveErr) throw new Error("The result could not be saved.");
    await db.from("office_directive_tasks").update({ status: "complete", failure_reason: null, finished_at: new Date().toISOString() }).eq("id", task.id).eq("status", "running");
    await log(scope, "task_completed", { attempt: task.attempts, output_type: out.outputType, missing_data: out.missingData.length }, task.id);
    if (qc.status !== "unchecked") await log(scope, "task_reviewed", { status: qc.status, issues: qc.notes.length, revised }, task.id);
  } catch (err) {
    console.error("[directives] task failed", task.tool, err);
    const reason = readable(err);
    const next = afterFailure(task.attempts, !(err instanceof FinalTaskError), taskTimeLeftMs(task.first_started_at, Date.now()));
    await db
      .from("office_directive_tasks")
      .update({ status: next, failure_reason: reason, ...(next === "failed" ? { finished_at: new Date().toISOString() } : {}) })
      .eq("id", task.id)
      .eq("status", "running");
    await log(scope, next === "failed" ? "task_failed" : "task_retry", { reason, attempt: task.attempts }, task.id);
  }
}

/**
 * One runner call (published site): claim one ready task, wake a runner for
 * each other ready task so independent work runs in parallel, run the task,
 * then wake runners for whatever it unlocked.
 */
export async function runDirectiveStep(directiveId: string, preview: boolean): Promise<{ ran: string | null; finished: boolean }> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as Db;
  const loaded = await loadScope(db, directiveId);
  if (!loaded) return { ran: null, finished: true };
  const { scope, planId } = loaded;
  const kick = async (count: number) => {
    if (count > 0) await db.rpc("kick_directive_runner", { _directive_id: directiveId, _preview: preview, _count: count });
  };

  const first = await claimReady(scope, planId, 1);
  const task = first.claimed[0];
  if (!task) return { ran: null, finished: first.finished };
  await kick(first.readyLeft);
  await runClaimedTask(scope, planId, task);

  // Re-read without claiming: close the directive if done, otherwise wake a runner per ready task.
  const after = await claimReady(scope, planId, 0);
  await kick(after.readyLeft);
  return { ran: task.task_key, finished: after.finished };
}

/** Whole run in one process, ready tasks in parallel. Used only where the server keeps running after a response (local preview). */
export async function runDirectiveInline(directiveId: string): Promise<void> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as Db;
  for (let round = 0; round < 60; round += 1) {
    const loaded = await loadScope(db, directiveId);
    if (!loaded) return;
    const { scope, planId } = loaded;
    const { claimed, finished } = await claimReady(scope, planId, 6);
    if (finished || !claimed.length) return;
    await Promise.all(claimed.map((t) => runClaimedTask(scope, planId, t)));
  }
}

/** Start an approved directive. Called once, when the plan is confirmed. */
export async function startDirectiveRun(directiveId: string, host: string): Promise<void> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin.rpc("arm_directive_sweep");
  if (import.meta.env.DEV) {
    void runDirectiveInline(directiveId).catch((err) => console.error("[directives] inline run failed", err));
    return;
  }
  await supabaseAdmin.rpc("kick_directive_runner", { _directive_id: directiveId, _preview: host.includes("-dev."), _count: 1 });
}
