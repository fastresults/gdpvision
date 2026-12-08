import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BellRing, Loader2, Mic, Send, Sparkles, Square, Volume2, VolumeX } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import confirmPrompt from "@/assets/office/cos-confirm-alicia.mp3.asset.json";
import standbyPrompt from "@/assets/office/cos-standby-alicia.mp3.asset.json";
import { DirectiveAuditTrail, DirectiveRunSummary } from "@/components/office/DirectiveRunSummary";
import { DirectiveTaskCard, type DirectiveOutputView, type DirectiveTaskView } from "@/components/office/DirectiveTaskCard";
import { useVoiceRecorder, type RecordedClip } from "@/hooks/useVoiceRecorder";
import { supabase } from "@/integrations/supabase/client";
import type { DirectiveEventView } from "@/lib/office/directives/audit";
import { isVoiceMuted, playBell, playSpoken, setVoiceMuted, stopCue } from "@/lib/office/directives/cues";
import {
  answerDirectiveClarification,
  answerDirectiveTaskQuestion,
  cancelDirective,
  confirmDirectivePlan,
  editDirectivePlan,
  getDirective,
  getOpenDirective,
  issueDirective,
  retryFailedDirectiveTasks,
  reviseDirectivePlan,
} from "@/lib/office/directives/directives.functions";
import { parseConfirmationCommand, type PlanEdit } from "@/lib/office/directives/plan-edit";
import { classifyInput } from "@/lib/office/directives/intent";
import { directiveDeadline, QUESTION_WAIT_MS } from "@/lib/office/directives/run-rules";
import { speakDirectiveLine } from "@/lib/office/directives/speak.functions";
import { transcribeAudio } from "@/lib/personas/transcribe.functions";

export const STANDBY_PROMPT = "Stand by for confirmation of task completion.";
export const CONFIRMATION_PROMPT =
  "Thank you. As I see it, these are your tasks and this is the sequence. Would you like me to proceed?";

const EXAMPLES = [
  "Analyse our top off-track pledge and draft a Cabinet note on how to recover it",
  "Review our latest KPIs and prepare a press release on the results",
];

const EXT: Record<string, string> = { "audio/webm": "webm", "audio/mp4": "mp4", "audio/mpeg": "mp3" };

/** Requests handed over from the desk are issued once, even if the drawer is reopened. */
let lastHandledRequestId: number | null = null;

async function uploadRecording(clip: RecordedClip, countryCode: string, ministryId: string): Promise<string | undefined> {
  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;
  if (!userId) return undefined;
  const mime = clip.mime.split(";")[0] ?? "audio/webm";
  const bytes = Uint8Array.from(atob(clip.base64), (c) => c.charCodeAt(0));
  const path = `${countryCode.toUpperCase()}/${ministryId}/${userId}/${crypto.randomUUID()}.${EXT[mime] ?? "webm"}`;
  const { error } = await supabase.storage.from("directive-audio").upload(path, new Blob([bytes], { type: mime }), { contentType: mime });
  return error ? undefined : path;
}

const NO_PRIORITIES: string[] = [];

/**
 * The directive workflow for one ministry: issue, plan, approve, watch the run, read the summary and audit trail.
 * Shared by the Minister's Desk (Chief of Staff) and Ask the Ledger so both behave identically.
 */
export function DirectiveWorkspace({
  countryCode,
  ministryId,
  ministryName,
  ministrySlug,
  priorities = NO_PRIORITIES,
  eyebrow = "Chief of Staff",
  greeting,
  embedded = false,
  initialRequest,
  onQuickQuestion,
  onAttention,
}: {
  countryCode: string;
  ministryId: string;
  ministryName: string;
  ministrySlug: string;
  /** This week's priorities, passed to the planner as context. */
  priorities?: string[];
  eyebrow?: string;
  /** Opening line shown before the first directive. */
  greeting?: string;
  /** Inside another surface's drawer: no card frame of its own. */
  embedded?: boolean;
  /** A request handed over from the desk's Ask bar or a tool button; `id` changes per request. */
  initialRequest?: { id: number; prompt?: string; voice?: boolean } | null;
  /** When given, a plain question is answered straight away by the host instead of becoming a task plan. */
  onQuickQuestion?: (question: string) => void;
  /** Told whenever she is waiting on the user (plan to approve, question to answer). */
  onAttention?: (waiting: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const scope = { countryCode, ministryId };
  const answerTask = useServerFn(answerDirectiveTaskQuestion);
  const speakLine = useServerFn(speakDirectiveLine);
  const [muted, setMuted] = useState(false);
  useEffect(() => setMuted(isVoiceMuted()), []);

  const fetchOpen = useServerFn(getOpenDirective);
  const fetchDirective = useServerFn(getDirective);
  const issue = useServerFn(issueDirective);
  const answer = useServerFn(answerDirectiveClarification);
  const edit = useServerFn(editDirectivePlan);
  const revise = useServerFn(reviseDirectivePlan);
  const confirm = useServerFn(confirmDirectivePlan);
  const cancel = useServerFn(cancelDirective);
  const retry = useServerFn(retryFailedDirectiveTasks);
  const transcribe = useServerFn(transcribeAudio);

  const [directiveId, setDirectiveId] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [text, setText] = useState("");
  const [clip, setClip] = useState<RecordedClip | null>(null);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [working, setWorking] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [heard, setHeard] = useState<string | null>(null);
  const [promptBlocked, setPromptBlocked] = useState(false);
  const [focus, setFocus] = useState<{ taskId: string; n: number } | null>(null);
  const rec = useVoiceRecorder();
  const recording = rec.state === "recording";

  const open = useQuery({
    queryKey: ["office-directive-open", scope.countryCode, scope.ministryId],
    queryFn: () => fetchOpen({ data: scope }),
    staleTime: 60_000,
  });
  const activeId = directiveId ?? (dismissed ? null : (open.data?.directiveId ?? null));

  const detail = useQuery({
    queryKey: ["office-directive", activeId],
    queryFn: () => fetchDirective({ data: { directiveId: activeId as string } }),
    enabled: Boolean(activeId),
  });
  const directive = detail.data?.directive ?? null;
  const tasks = (detail.data?.tasks ?? []) as DirectiveTaskView[];
  const status = directive?.status ?? null;
  const positionOf = useMemo(() => new Map(tasks.map((t) => [t.task_key, t.position])), [tasks]);
  const outputByTask = useMemo(
    () => new Map(((detail.data?.outputs ?? []) as DirectiveOutputView[]).map((o) => [o.task_id, o])),
    [detail.data?.outputs],
  );
  const finishedRun = status === "complete" || status === "complete_with_failures";
  /** The task she has paused to ask about (the earliest, if several). */
  const waitingTask = status === "running" ? (tasks.find((t) => t.status === "needs_input") ?? null) : null;

  /** Bell first, then her voice saying a line saved with this directive. Never throws. */
  const ringAndSay = async (id: string, kind: "clarification" | "question" | "summary", taskId?: string) => {
    await playBell();
    if (isVoiceMuted()) return;
    try {
      const res = await speakLine({ data: { directiveId: id, kind, ...(taskId ? { taskId } : {}) } });
      if (res.url) setPromptBlocked(!(await playSpoken(res.url)));
    } catch {
      // The question is on screen; her voice is an addition, not the only channel.
    }
  };

  // Live status: the database rings a private per-directive topic when a task or the directive changes.
  useEffect(() => {
    // Every open state is watched, so a plan approved, cancelled or closed elsewhere never leaves a stale button here.
    const open = status === "running" || status === "planning" || status === "awaiting_confirmation" || status === "needs_clarification";
    if (!activeId || !open) return;
    const key = ["office-directive", activeId];
    let timer: number | undefined;
    const refetch = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void queryClient.invalidateQueries({ queryKey: key }), 250);
    };
    let joined = false;
    const channel = supabase
      .channel(`directive:${activeId}`, { config: { private: true } })
      .on("broadcast", { event: "changed" }, refetch)
      .subscribe((state) => {
        if (state !== "SUBSCRIBED") return;
        // Missed rings are not replayed: refetch on a reconnect, or when the first join finds stale data.
        const age = Date.now() - (queryClient.getQueryState(key)?.dataUpdatedAt ?? 0);
        if (joined || age > 10_000) refetch();
        joined = true;
      });
    // Safety net if the live connection drops silently.
    const poll = window.setInterval(refetch, status === "planning" ? 5_000 : status === "running" ? 20_000 : 15_000);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(poll);
      void supabase.removeChannel(channel);
    };
  }, [activeId, status, queryClient]);

  useEffect(() => () => stopCue(), []);

  // Time limit: an open directive closes on its own, so re-read it just after its deadline.
  const deadline = directive ? directiveDeadline(directive) : null;
  useEffect(() => {
    if (!activeId || deadline === null) return;
    const key = ["office-directive", activeId];
    const reread = () => void queryClient.invalidateQueries({ queryKey: key });
    const first = window.setTimeout(reread, Math.max(0, deadline - Date.now()) + 5_000);
    const second = window.setTimeout(reread, Math.max(0, deadline - Date.now()) + 70_000);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(second);
    };
  }, [activeId, deadline, queryClient]);
  const closesAt = deadline === null ? null : new Date(deadline).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });

  // Completion beep: only when this panel watched the run end, never on a reload of finished work.
  const watched = useRef<{ id: string | null; status: string | null }>({ id: null, status: null });
  useEffect(() => {
    const before = watched.current;
    if (before.id === activeId && before.status === "running" && finishedRun && activeId) void ringAndSay(activeId, "summary");
    watched.current = { id: activeId, status };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, status, finishedRun]);

  // A question put to the user mid-run: ring and ask aloud, once, and only if it arrived while this panel was watching.
  const asked = useRef<{ id: string | null; tasks: Set<string> }>({ id: null, tasks: new Set() });
  useEffect(() => {
    if (!activeId || !detail.data) return;
    const waiting = tasks.filter((t) => t.status === "needs_input").map((t) => t.id);
    if (asked.current.id !== activeId) {
      // First sight of this directive (a reload, or reopening): what is already waiting is shown, not announced again.
      asked.current = { id: activeId, tasks: new Set(status === "running" ? waiting : []) };
      return;
    }
    if (status !== "running") return;
    const fresh = waiting.find((id) => !asked.current.tasks.has(id));
    for (const id of waiting) asked.current.tasks.add(id);
    if (fresh && status === "running") void ringAndSay(activeId, "question", fresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, detail.data, status]);

  useEffect(() => {
    onAttention?.(status === "awaiting_confirmation" || status === "needs_clarification" || Boolean(waitingTask));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, waitingTask?.id]);

  /** Bell, then she asks to proceed — for typed and spoken directives alike. Runs only when a plan has just been drafted. */
  const announcePlan = async () => {
    await playBell();
    setPromptBlocked(!(await playSpoken(confirmPrompt.url)));
  };

  const refresh = async (id: string, announce: boolean) => {
    setDirectiveId(id);
    setDismissed(false);
    const fresh = await queryClient.fetchQuery({
      queryKey: ["office-directive", id],
      queryFn: () => fetchDirective({ data: { directiveId: id } }),
      staleTime: 0,
    });
    void queryClient.invalidateQueries({ queryKey: ["office-directive-open"] });
    if (!announce) return;
    if (fresh.directive.status === "awaiting_confirmation") void announcePlan();
    else if (fresh.directive.status === "needs_clarification") void ringAndSay(id, "clarification");
    else if (fresh.directive.status === "plan_failed") void playBell();
  };

  const run = async (label: string, fn: () => Promise<void>) => {
    if (working) return;
    setError(null);
    setWorking(label);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "That did not go through. Please try again.");
      // The saved state may have moved on (approved, finished or closed elsewhere): show what is true now.
      void queryClient.invalidateQueries({ queryKey: ["office-directive"] });
      void queryClient.invalidateQueries({ queryKey: ["office-directive-open"] });
    } finally {
      setWorking(null);
    }
  };

  const sendDirective = (raw: string) =>
    run("Drafting your task plan…", async () => {
      const directiveText = raw.trim();
      if (directiveText.length < 3) return;
      const viaVoice = clip !== null && transcript !== null;
      const audioPath = viaVoice && clip ? await uploadRecording(clip, scope.countryCode, scope.ministryId) : undefined;
      const res = await issue({
        data: {
          ...scope,
          directive: directiveText,
          inputMode: viaVoice ? "voice" : "keyboard",
          ...(viaVoice && transcript ? { transcript } : {}),
          ...(audioPath ? { audioPath } : {}),
          priorities,
        },
      });
      setText("");
      setClip(null);
      setTranscript(null);
      await refresh(res.directiveId, true);
    });

  const applyEdit = (planEdit: PlanEdit) =>
    run("Updating the plan…", async () => {
      if (!activeId) return;
      const res = await edit({ data: { directiveId: activeId, edit: planEdit } });
      if (!res.ok) setError(res.error);
      await refresh(activeId, false);
    });

  const proceed = (via: "keyboard" | "voice") =>
    run("Approving…", async () => {
      if (!activeId) return;
      stopCue();
      await confirm({ data: { directiveId: activeId, via } });
      await refresh(activeId, false);
      void playSpoken(standbyPrompt.url);
    });

  const cancelNow = () =>
    run("Cancelling…", async () => {
      if (!activeId) return;
      stopCue();
      const kept = directive?.directive_text ?? "";
      await cancel({ data: { directiveId: activeId } });
      setDirectiveId(null);
      setDismissed(true);
      if (status === "plan_failed") setText(kept);
      void queryClient.invalidateQueries({ queryKey: ["office-directive-open"] });
    });

  const retryNow = () =>
    run("Queuing the failed tasks again…", async () => {
      if (!activeId) return;
      await retry({ data: { directiveId: activeId } });
      await refresh(activeId, false);
    });

  const reviseNow = (note: string) =>
    run("Redrafting the plan…", async () => {
      if (!activeId) return;
      stopCue();
      await revise({ data: { directiveId: activeId, note, priorities } });
      setText("");
      await refresh(activeId, true);
    });

  /** A typed or spoken command at the confirmation gate. A spoken change is shown for review, never run unseen. */
  const handleCommand = (raw: string, via: "keyboard" | "voice") => {
    const cmd = parseConfirmationCommand(raw, tasks.length);
    if (cmd.kind === "proceed") return void proceed(via);
    if (cmd.kind === "cancel") return void cancelNow();
    if (cmd.kind === "remove" || cmd.kind === "move") {
      const target = tasks.find((t) => t.position === cmd.position);
      if (!target) return;
      setText("");
      return void applyEdit(
        cmd.kind === "remove"
          ? { op: "remove", taskKey: target.task_key }
          : { op: "move", taskKey: target.task_key, toPosition: cmd.toPosition },
      );
    }
    if (via === "voice") return setText(cmd.note);
    return void reviseNow(cmd.note);
  };

  const submit = () => {
    const value = text.trim();
    if (!value) return;
    if (status === "awaiting_confirmation") return handleCommand(value, "keyboard");
    if (waitingTask && activeId) {
      const taskId = waitingTask.id;
      return void run("Continuing with your answer…", async () => {
        stopCue();
        await answerTask({ data: { directiveId: activeId, taskId, answer: value } });
        setText("");
        await refresh(activeId, false);
      });
    }
    if (status === "needs_clarification" && activeId) {
      return void run("Drafting your task plan…", async () => {
        await answer({ data: { directiveId: activeId, answer: value, priorities } });
        setText("");
        await refresh(activeId, true);
      });
    }
    // A plain question is answered at once; an instruction becomes a task plan.
    if (onQuickQuestion && classifyInput(value) === "question") {
      setText("");
      setClip(null);
      setTranscript(null);
      return onQuickQuestion(value);
    }
    return void sendDirective(value);
  };

  const toggleMic = async () => {
    if (working) return;
    setError(null);
    if (!recording) {
      stopCue();
      setHeard(null);
      await rec.start();
      return;
    }
    const recorded = await rec.stop();
    if (!recorded) return;
    await run("Transcribing…", async () => {
      const res = await transcribe({ data: { base64: recorded.base64, mimeType: recorded.mime } });
      const said = res.text.trim();
      if (!said) throw new Error("Nothing was heard. Please try again.");
      if (status === "awaiting_confirmation") {
        setHeard(said);
        // Defer so the busy flag clears before the command runs.
        window.setTimeout(() => handleCommand(said, "voice"), 0);
      } else {
        setText(said);
        if (composing) {
          setClip(recorded);
          setTranscript(said);
        }
      }
    });
  };

  useEffect(() => {
    if (!initialRequest || lastHandledRequestId === initialRequest.id) return;
    lastHandledRequestId = initialRequest.id;
    if (initialRequest.voice) void rec.start();
    else if (initialRequest.prompt) setText(initialRequest.prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialRequest]);

  const composing = !waitingTask && (!activeId || status === "running" || finishedRun || status === "cancelled");
  const answerBy = waitingTask?.asked_at
    ? new Date(Date.parse(waitingTask.asked_at) + QUESTION_WAIT_MS).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
    : null;
  const atGate = status === "awaiting_confirmation";
  const placeholder = atGate
    ? "“Yes, proceed”, “remove task 3”, “move task 4 up”, or describe a change…"
    : status === "needs_clarification" || waitingTask
      ? "Your answer…"
      : onQuickQuestion
        ? "Ask a question, or tell me what you need analysed, drafted and filed…"
        : "Give a directive — what you need analysed, drafted and filed…";
  const sendLabel = atGate ? "Send" : status === "needs_clarification" || waitingTask ? "Answer" : onQuickQuestion ? "Send" : "Issue directive";

  return (
    <div
      data-testid="directive-workspace"
      className={embedded ? "flex flex-col gap-3" : "office-panel flex flex-col gap-3 rounded-lg border border-line-200 bg-paper-0 p-4"}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-gold-500">
            <Sparkles size={12} /> {eyebrow}
          </div>
          {!embedded && <h2 className="mt-0.5 text-base font-semibold text-ink-950">{ministryName}</h2>}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-0.5">
          <button
            type="button"
            aria-pressed={muted}
            onClick={() => {
              setVoiceMuted(!muted);
              setMuted(!muted);
            }}
            className="btn-ghost gap-1 px-2 py-1 text-[11px]"
          >
            {muted ? <VolumeX size={12} /> : <Volume2 size={12} />} {muted ? "Voice off" : "Voice on"}
          </button>
          <span className="text-[9px] text-ink-500">Voice powered by ElevenLabs</span>
        </div>
      </div>

      {!activeId && (
        <div className="rounded border border-line-200 bg-paper-50 p-3 text-xs text-ink-700">
          {greeting && <p className="mb-1 font-medium text-ink-950">{greeting}</p>}
          <p className="text-ink-600">
            {onQuickQuestion
              ? "Ask me a question and I will answer from the national record. Give me an instruction and I will set out the tasks, in order. Nothing runs until you approve, I check every draft before it is filed, and if I need something from you, I will ask."
              : "Type or speak one directive. I will set out the tasks and their order, and nothing runs until you approve. I check every draft before it is filed, and if I need something from you, I will ask."}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {EXAMPLES.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setText(q)}
                className="rounded-full border border-line-200 bg-paper-0 px-2.5 py-1 text-left text-[11px] text-ink-700 transition-colors hover:border-gold-500 hover:text-ink-950"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {directive && (
        <div className="rounded border border-line-200 bg-paper-100 p-3">
          <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-500">
            Your directive · {directive.input_mode === "voice" ? "spoken" : "typed"}
          </div>
          <p className="mt-1 whitespace-pre-wrap text-sm text-ink-950">{directive.directive_text}</p>
        </div>
      )}

      {status === "needs_clarification" && (
        <div role="status" className="rounded border border-gold-500 bg-paper-50 p-3 text-sm text-ink-950">
          <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-500">
            <BellRing size={11} /> One question before I plan
          </div>
          <p className="mt-1">{directive?.clarifying_question}</p>
          {activeId && (
            <button type="button" onClick={() => void ringAndSay(activeId, "clarification")} className="btn-ghost mt-1 gap-1 px-2 py-1 text-[11px]">
              <Volume2 size={12} /> Hear it
            </button>
          )}
        </div>
      )}

      {status === "plan_failed" && (
        <div role="alert" className="rounded border border-signal-red bg-paper-50 p-3 text-sm text-ink-950">
          <p>{directive?.error_message ?? "The plan could not be drafted. Nothing was run."}</p>
          <button type="button" onClick={cancelNow} disabled={Boolean(working)} className="btn-secondary mt-2 px-3 py-1.5 text-xs">
            Edit and try again
          </button>
        </div>
      )}

      {status === "planning" && !working && (
        <div role="status" className="rounded border border-line-200 bg-paper-50 p-3 text-sm text-ink-950">
          <p className="font-medium">Your task plan is being drafted.</p>
          <p className="mt-1 text-xs text-ink-600">
            Nothing runs until you approve it.{closesAt ? ` If no plan arrives, this directive closes on its own at ${closesAt}.` : ""}
          </p>
          <button type="button" onClick={cancelNow} className="btn-secondary mt-2 px-3 py-1.5 text-xs">
            Cancel directive
          </button>
        </div>
      )}

      {status === "cancelled" && (
        <div role="status" data-testid="directive-closed" className="rounded border border-line-200 bg-paper-50 p-3 text-sm text-ink-950">
          <p className="font-medium">This directive is closed.</p>
          <p className="mt-1 text-xs text-ink-600">{directive?.error_message ?? "It was cancelled. Nothing further will run."}</p>
        </div>
      )}

      {atGate && (
        <div role="status" className="flex items-start justify-between gap-3 rounded border border-gold-500 bg-paper-50 p-3">
          <div>
            <p className="text-sm font-medium text-ink-950">{CONFIRMATION_PROMPT}</p>
            {closesAt && <p className="mt-1 text-xs text-ink-600">Unapproved plans close automatically at {closesAt}.</p>}
            {promptBlocked && <p className="mt-1 text-xs text-ink-600">Your browser held back the sound — press Hear it.</p>}
          </div>
          {(
            <button
              type="button"
              onClick={() => void playSpoken(confirmPrompt.url).then((ok) => setPromptBlocked(!ok))}
              className="btn-ghost shrink-0 gap-1 px-2 py-1 text-[11px]"
            >
              <Volume2 size={12} /> Hear it
            </button>
          )}
        </div>
      )}

      {waitingTask && activeId && (
        <div role="alert" data-testid="directive-question" className="rounded border-2 border-gold-500 bg-paper-50 p-3 text-sm text-ink-950">
          <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-700">
            <BellRing size={11} /> I need one answer to continue task {waitingTask.position}
          </div>
          <p className="mt-1 font-medium">{waitingTask.question}</p>
          {waitingTask.question_reason && <p className="mt-1 text-xs text-ink-600">{waitingTask.question_reason}</p>}
          <p className="mt-1 text-xs text-ink-600">
            Answer below, typed or spoken. The other tasks carry on meanwhile.
            {answerBy ? ` Without an answer I will continue at ${answerBy} and mark the gap.` : ""}
          </p>
          <button type="button" onClick={() => void ringAndSay(activeId, "question", waitingTask.id)} className="btn-ghost mt-1 gap-1 px-2 py-1 text-[11px]">
            <Volume2 size={12} /> Hear it
          </button>
        </div>
      )}

      {status === "running" && (
        <div role="status" className="rounded border border-gold-500 bg-paper-50 p-3 text-sm text-ink-950">
          <p className="font-medium">{STANDBY_PROMPT}</p>
          <p className="mt-1 text-xs text-ink-600">
            {tasks.filter((t) => t.status === "complete").length} of {tasks.length} tasks complete. The work runs on the server —
            you can close this panel and come back.
          </p>
          <p className="mt-1 text-xs text-ink-600">
            Limits: 5 minutes per task{closesAt ? `; any task still unfinished at ${closesAt} is stopped` : ""}.
          </p>
          <button type="button" onClick={cancelNow} disabled={Boolean(working)} className="btn-secondary mt-2 px-3 py-1.5 text-xs">
            Cancel directive
          </button>
        </div>
      )}

      {finishedRun && (
        <DirectiveRunSummary
          complete={status === "complete"}
          summary={directive?.summary ?? null}
          tasks={tasks}
          outputs={(detail.data?.outputs ?? []) as DirectiveOutputView[]}
          countryCode={countryCode}
          ministrySlug={ministrySlug}
          busy={Boolean(working)}
          onViewResult={(taskId) => setFocus((f) => ({ taskId, n: (f?.n ?? 0) + 1 }))}
          onRetry={retryNow}
        />
      )}

      {tasks.length > 0 && (atGate || status === "running" || finishedRun) && (
        <ol aria-label="Task plan" className="space-y-2">
          {tasks.map((task) => (
            <DirectiveTaskCard
              key={task.id}
              task={task}
              total={tasks.length}
              needs={task.depends_on.map((k) => positionOf.get(k)).filter((n): n is number => typeof n === "number").sort((a, b) => a - b)}
              editable={atGate}
              busy={Boolean(working)}
              showStatus={status === "running" || finishedRun}
              output={outputByTask.get(task.id) ?? null}
              {...(focus?.taskId === task.id ? { focusSignal: focus.n } : {})}
              onMove={(toPosition) => applyEdit({ op: "move", taskKey: task.task_key, toPosition })}
              onRemove={() => applyEdit({ op: "remove", taskKey: task.task_key })}
              onReword={(title, description) => applyEdit({ op: "reword", taskKey: task.task_key, title, description })}
            />
          ))}
        </ol>
      )}

      {atGate && (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => proceed("keyboard")} disabled={Boolean(working)} className="btn-accent px-4 py-2 text-xs">
            Yes, proceed
          </button>
          <button type="button" onClick={cancelNow} disabled={Boolean(working)} className="btn-secondary px-4 py-2 text-xs">
            Cancel
          </button>
        </div>
      )}

      {working && (
        <p role="status" className="flex items-center gap-2 text-xs text-ink-700">
          <Loader2 size={13} className="animate-spin" /> {working}
        </p>
      )}
      {heard && atGate && <p className="text-xs text-ink-600">Heard: “{heard}”</p>}
      {(error || rec.error) && (
        <p role="alert" className="text-xs text-signal-red">
          {error ?? rec.error}
        </p>
      )}

      {status !== "plan_failed" && status !== "planning" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="space-y-2"
        >
          {composing && activeId && (
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">New directive</p>
          )}
          <textarea
            aria-label={atGate ? "Command or change" : status === "needs_clarification" || waitingTask ? "Your answer" : "Directive"}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={atGate ? 2 : 3}
            placeholder={placeholder}
            className="w-full rounded border border-line-200 bg-paper-50 px-3 py-2 text-sm text-ink-950 placeholder:text-ink-400 focus:border-gold-500 focus:outline-hidden"
          />
          {composing && transcript !== null && (
            <p className="text-[11px] text-ink-500">Transcribed from your recording — correct anything before you send.</p>
          )}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => void toggleMic()}
              disabled={Boolean(working)}
              aria-pressed={recording}
              className={`${recording ? "btn-primary" : "btn-secondary"} gap-1.5 px-3 py-2 text-xs`}
            >
              {recording ? <Square size={12} fill="currentColor" /> : <Mic size={13} />}
              {recording ? "Stop and transcribe" : "Tap to talk"}
            </button>
            <button type="submit" disabled={Boolean(working) || !text.trim()} className="btn-primary gap-1.5 px-3 py-2 text-xs">
              <Send size={13} /> {sendLabel}
            </button>
          </div>
        </form>
      )}

      {directive && status !== "planning" && (
        <DirectiveAuditTrail
          events={(detail.data?.events ?? []) as DirectiveEventView[]}
          tasks={tasks}
          viewerId={detail.data?.viewerId ?? null}
          actors={detail.data?.actors ?? {}}
        />
      )}
    </div>
  );
}
