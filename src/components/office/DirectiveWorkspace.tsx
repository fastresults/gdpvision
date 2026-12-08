import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { BellRing, FolderOpen, Loader2, Mic, Send, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import standbyPrompt from "@/assets/office/cos-standby-alicia.mp3.asset.json";
import { CitedMarkdown } from "@/components/citations/CitedMarkdown";
import { DirectiveAuditTrail, DirectiveRunSummary } from "@/components/office/DirectiveRunSummary";
import { DirectiveTaskCard, type DirectiveOutputView, type DirectiveTaskView } from "@/components/office/DirectiveTaskCard";
import { useVoiceRecorder, type RecordedClip } from "@/hooks/useVoiceRecorder";
import { supabase } from "@/integrations/supabase/client";
import type { DirectiveEventView } from "@/lib/office/directives/audit";
import { converseWithChief, getChiefConversation } from "@/lib/office/directives/converse.functions";
import type { ChiefTurnView } from "@/lib/office/directives/converse-rules";
import { isVoiceMuted, playBell, playSpoken, primeSound, setVoiceMuted, stopCue, whenQuiet } from "@/lib/office/directives/cues";
import {
  answerDirectiveTaskQuestion,
  cancelDirective,
  confirmDirectivePlan,
  editDirectivePlan,
  getDirective,
  getOpenDirective,
  retryFailedDirectiveTasks,
} from "@/lib/office/directives/directives.functions";
import { parseConfirmationCommand, type PlanEdit } from "@/lib/office/directives/plan-edit";
import { directiveDeadline, QUESTION_WAIT_MS } from "@/lib/office/directives/run-rules";
import { speakDirectiveLine } from "@/lib/office/directives/speak.functions";
import { transcribeAudio } from "@/lib/personas/transcribe.functions";

export const STANDBY_PROMPT = "Stand by for confirmation of task completion.";
export const CONFIRMATION_PROMPT = "Shall I go ahead?";

const EXAMPLES = [
  "Which of our indicators most need attention?",
  "Review our latest KPIs and prepare a press release on the results",
];

/** Hands-free listening: she takes over once the speaker has been quiet this long. */
const SILENCE_MS = 1_200;
const LISTEN_MAX_MS = 30_000;
/** How long the microphone stays open for a reply after she has spoken. */
const REPLY_WINDOW_MS = 12_000;
const FIRST_WORD_MS = 10_000;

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
 * The Chief of Staff for one ministry: one conversation. A question or a check is answered by her directly;
 * real work is set out as a plan, started on the user's go-ahead, watched, summarised and audited.
 * Shared by the Minister's Desk and the signed-in Ledger drawer so both behave identically.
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
  const converse = useServerFn(converseWithChief);
  const fetchTurns = useServerFn(getChiefConversation);
  const edit = useServerFn(editDirectivePlan);
  const confirm = useServerFn(confirmDirectivePlan);
  const cancel = useServerFn(cancelDirective);
  const retry = useServerFn(retryFailedDirectiveTasks);
  const transcribe = useServerFn(transcribeAudio);

  const [directiveId, setDirectiveId] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [text, setText] = useState("");
  /** What the user just said, shown at once while she looks into it. */
  const [pending, setPending] = useState<string | null>(null);
  const [working, setWorking] = useState<string | null>(null);
  const busy = useRef(false);
  /** True while the conversation is being held by voice: her replies reopen the microphone. */
  const handsFree = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [heard, setHeard] = useState<string | null>(null);
  /** Why her last line was not heard, when it was not: the words are on screen and one press replays them. */
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  /** A message typed while she was still on the last one: sent by itself as soon as she is free. */
  const queued = useRef<string | null>(null);
  const [queuedText, setQueuedText] = useState<string | null>(null);
  /** True while a held message is being handled: she finishes what she is saying before the next reply. */
  const followOn = useRef(false);
  const hush = () => {
    if (!followOn.current) stopCue();
  };
  const [focus, setFocus] = useState<{ taskId: string; n: number } | null>(null);
  const rec = useVoiceRecorder();
  const recording = rec.state === "recording";

  const open = useQuery({
    queryKey: ["office-directive-open", scope.countryCode, scope.ministryId],
    queryFn: () => fetchOpen({ data: scope }),
    staleTime: 60_000,
  });
  const activeId = directiveId ?? (dismissed ? null : (open.data?.directiveId ?? null));

  const turnsKey = useMemo(() => ["office-chief-turns", ministryId], [ministryId]);
  const conversation = useQuery({
    queryKey: turnsKey,
    queryFn: () => fetchTurns({ data: { ministryId } }),
    staleTime: 60_000,
  });
  const turns = conversation.data?.turns ?? [];
  const threadEnd = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (turns.length || pending) threadEnd.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [turns.length, pending]);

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

  /**
   * Her voice. When the conversation is by voice and she expects a reply, the microphone
   * reopens once she has finished speaking; it never listens while she is speaking.
   */
  const say = async (url: string | null, expectReply: boolean) => {
    const reopen = () => {
      if (expectReply && handsFree.current) void listenRef.current(true);
    };
    if (isVoiceMuted()) return reopen();
    await whenQuiet();
    if (!url) {
      setVoiceNote("My voice was not available for that reply. It is written above; press Hear it to try again.");
      return reopen();
    }
    const played = await playSpoken(url, reopen);
    setVoiceNote(played ? null : "Your browser held back my voice. Press Hear it on my reply, and I will speak from then on.");
    if (!played) reopen();
  };

  /** Bell first, then her voice saying a line saved with this directive or conversation. Never throws. */
  const ringAndSay = async (
    line: { kind: "clarification" | "question" | "summary" | "plan"; directiveId: string; taskId?: string } | { kind: "turn"; turnId: string },
    opts: { bell?: boolean; expectReply?: boolean } = {},
  ) => {
    if (opts.bell !== false) await playBell();
    if (isVoiceMuted()) return void say(null, opts.expectReply ?? false);
    try {
      const res = await speakLine({ data: line });
      await say(res.url, opts.expectReply ?? false);
    } catch {
      // The words are on screen. Say why she was not heard, and keep a spoken conversation going.
      await say(null, opts.expectReply ?? false);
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
    if (before.id === activeId && before.status === "running" && finishedRun && activeId) void ringAndSay({ kind: "summary", directiveId: activeId });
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
    if (fresh && status === "running") void ringAndSay({ kind: "question", directiveId: activeId, taskId: fresh }, { expectReply: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, detail.data, status]);

  useEffect(() => {
    onAttention?.(status === "awaiting_confirmation" || status === "needs_clarification" || Boolean(waitingTask));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, waitingTask?.id]);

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
    if (fresh.directive.status === "awaiting_confirmation") void ringAndSay({ kind: "plan", directiveId: id }, { expectReply: true });
    else if (fresh.directive.status === "needs_clarification") void ringAndSay({ kind: "clarification", directiveId: id }, { expectReply: true });
    else if (fresh.directive.status === "plan_failed") void playBell();
  };

  const run = async (label: string, fn: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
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
      busy.current = false;
      setWorking(null);
      // Anything typed meanwhile goes next, with nothing further to press.
      const next = queued.current;
      followOn.current = Boolean(next);
      if (next) {
        queued.current = null;
        setQueuedText(null);
        window.setTimeout(() => dispatchRef.current(next, "keyboard"), 0);
      }
    }
  };

  /**
   * Say something to her. She answers a question or a check herself; work comes back as a plan
   * that waits for the go-ahead; a change to a waiting plan comes back as a redrafted plan.
   */
  const talk = (raw: string, via: "keyboard" | "voice", clip?: RecordedClip | null) =>
    run("Looking into it…", async () => {
      const message = raw.trim();
      if (!message) return;
      hush();
      setPending(message);
      setText("");
      try {
        const audioPath = clip ? await uploadRecording(clip, scope.countryCode, scope.ministryId) : undefined;
        const res = await converse({
          data: {
            ...scope,
            message,
            inputMode: via,
            ...(audioPath ? { audioPath } : {}),
            priorities,
            ...(activeId && (status === "awaiting_confirmation" || status === "needs_clarification") ? { activeDirectiveId: activeId } : {}),
            speak: !isVoiceMuted(),
          },
        });
        queryClient.setQueryData<{ turns: ChiefTurnView[] }>(turnsKey, (old) => ({ turns: [...(old?.turns ?? []), ...res.turns] }));
        setPending(null);
        if (res.directiveId) await refresh(res.directiveId, false);
        // Sound does not hold up the conversation: the next message can be sent while she is still speaking.
        void (async () => {
          // The bell rings whenever she needs something from the user.
          if (res.outcome !== "answer") await playBell();
          await say(res.speechUrl, true);
        })();
      } catch (err) {
        setText(message);
        throw err;
      } finally {
        setPending(null);
      }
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
      hush();
      await confirm({ data: { directiveId: activeId, via } });
      await refresh(activeId, false);
      void playSpoken(standbyPrompt.url);
    });

  const cancelNow = () =>
    run("Cancelling…", async () => {
      if (!activeId) return;
      hush();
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

  /**
   * What the user says at the go-ahead. Only an exact yes starts the work; anything else is
   * taken to her as conversation: a change redrafts the plan (and she asks again), a question is answered.
   */
  const handleCommand = (raw: string, via: "keyboard" | "voice", clip?: RecordedClip | null) => {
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
    return void talk(cmd.note, via, clip);
  };

  /** Everything the user types or says goes through here; no mode to choose and nothing further to press. */
  const dispatch = (raw: string, via: "keyboard" | "voice", clip?: RecordedClip | null) => {
    const value = raw.trim();
    if (!value) return;
    if (busy.current) {
      // She is still on the last message: hold this one and send it the moment she is free.
      if (via === "keyboard") {
        queued.current = value;
        setQueuedText(value);
        setText("");
      }
      return;
    }
    handsFree.current = via === "voice";
    if (status === "awaiting_confirmation") return handleCommand(value, via, clip);
    if (waitingTask && activeId) {
      const taskId = waitingTask.id;
      return void run("Continuing with your answer…", async () => {
        hush();
        await answerTask({ data: { directiveId: activeId, taskId, answer: value } });
        setText("");
        await refresh(activeId, false);
      });
    }
    // Her question before planning is answered in conversation: she can tell an answer from a new question.
    return void talk(value, via, clip);
  };
  const dispatchRef = useRef(dispatch);
  dispatchRef.current = dispatch;

  /** The recording has ended (she heard the speaker stop, or the speaker tapped): transcribe and act on it. */
  const finishListening = async (reason: "spoke" | "silent" | "tapped") => {
    if (reason === "silent") {
      // Nothing was said in the reply window: close the microphone quietly.
      rec.cancel();
      return;
    }
    const recorded = await rec.stop();
    if (!recorded || busy.current) return;
    busy.current = true;
    setError(null);
    setWorking("Listening to what you said…");
    let said = "";
    try {
      const res = await transcribe({ data: { base64: recorded.base64, mimeType: recorded.mime } });
      said = res.text.trim();
    } catch (err) {
      setError(err instanceof Error ? err.message : "I could not hear that. Please say it again.");
    } finally {
      busy.current = false;
      setWorking(null);
    }
    if (!said) {
      setError((prev) => prev ?? "I did not catch that. Please say it again.");
      return;
    }
    setHeard(said);
    dispatchRef.current(said, "voice", recorded);
  };
  const finishRef = useRef(finishListening);
  finishRef.current = finishListening;

  /** Open the microphone. It closes itself when the speaker stops; `reply` is the short window after she has spoken. */
  const listen = async (reply: boolean) => {
    if (busy.current || rec.state === "recording") return;
    setError(null);
    stopCue();
    setHeard(null);
    await rec.start({
      silenceMs: SILENCE_MS,
      maxMs: LISTEN_MAX_MS,
      noSpeechMs: reply ? REPLY_WINDOW_MS : FIRST_WORD_MS,
      onStop: (why) => void finishRef.current(why),
    });
  };
  const listenRef = useRef(listen);
  listenRef.current = listen;

  const toggleMic = () => {
    if (working) return;
    if (recording) return void finishListening("tapped");
    handsFree.current = true;
    void listen(false);
  };

  useEffect(() => {
    if (!initialRequest || lastHandledRequestId === initialRequest.id) return;
    lastHandledRequestId = initialRequest.id;
    // Asked from the desk: she takes it from here, with nothing further to press.
    if (initialRequest.voice) {
      handsFree.current = true;
      void listen(false);
    } else if (initialRequest.prompt) dispatch(initialRequest.prompt, "keyboard");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialRequest]);

  const answerBy = waitingTask?.asked_at
    ? new Date(Date.parse(waitingTask.asked_at) + QUESTION_WAIT_MS).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
    : null;
  const atGate = status === "awaiting_confirmation";
  const placeholder = atGate
    ? "Say yes to go ahead, or tell me what to change…"
    : status === "needs_clarification" || waitingTask
      ? "Your answer…"
      : "Ask me anything, or tell me what you need done…";
  const lastPlanTurn = atGate ? [...turns].reverse().find((t) => t.kind === "plan" && t.directive_id === activeId) : undefined;

  return (
    <div
      data-testid="directive-workspace"
      onPointerDownCapture={primeSound}
      onKeyDownCapture={primeSound}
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

      {!activeId && turns.length === 0 && !pending && (
        <div className="rounded border border-line-200 bg-paper-50 p-3 text-xs text-ink-700">
          {greeting && <p className="mb-1 font-medium text-ink-950">{greeting}</p>}
          <p className="text-ink-600">
            Speak or type. Ask me anything and I will check the record and answer you. When you need work done, I will tell you
            what I intend to do and start on your word. I check every draft before it is filed, and if I need something from you, I
            will ask.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {EXAMPLES.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => dispatch(q, "keyboard")}
                className="rounded-full border border-line-200 bg-paper-0 px-2.5 py-1 text-left text-[11px] text-ink-700 transition-colors hover:border-gold-500 hover:text-ink-950"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {(turns.length > 0 || pending) && (
        <ol aria-label="Conversation" aria-live="polite" className="space-y-2.5">
          {turns.map((turn) =>
            turn.speaker === "user" ? (
              <li key={turn.id} className="ml-6 rounded border border-line-200 bg-paper-100 px-3 py-2 text-sm text-ink-950">
                <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-ink-500">
                  You · {turn.input_mode === "voice" ? "spoken" : "typed"}
                </span>
                <span className="mt-0.5 block whitespace-pre-wrap">{turn.body}</span>
              </li>
            ) : (
              <li
                key={turn.id}
                data-testid="chief-turn"
                data-kind={turn.kind}
                className={`mr-2 rounded border bg-paper-0 px-3 py-2 ${turn.kind === "answer" ? "border-line-200" : "border-gold-500"}`}
              >
                <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-gold-500">
                  {turn.kind === "answer" ? <Sparkles size={10} /> : <BellRing size={10} />} {eyebrow}
                </span>
                <CitedMarkdown source={turn.body} className="workspace-paper mt-1 text-[13px] text-ink-950" />
                {turn.sources.length > 0 && (
                  <p className="mt-1.5 text-[11px] text-ink-500">
                    Checked against: {turn.sources.slice(0, 5).map((s) => s.title).join(" · ")}
                    {turn.sources.length > 5 ? ` · and ${turn.sources.length - 5} more` : ""}
                  </p>
                )}
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {turn.links.map((l) => (
                    <Link
                      key={l.assetId}
                      to="/console/$code/office/$ministry/library"
                      params={{ code: countryCode, ministry: ministrySlug }}
                      search={{ asset: l.assetId }}
                      className="btn-secondary gap-1 px-2 py-1 text-[11px]"
                    >
                      <FolderOpen size={12} /> {l.label}
                    </Link>
                  ))}
                  {turn.spoken_text && (
                    <button
                      type="button"
                      onClick={() => void ringAndSay({ kind: "turn", turnId: turn.id }, { bell: false })}
                      className="btn-ghost gap-1 px-2 py-1 text-[11px]"
                    >
                      <Volume2 size={12} /> Hear it
                    </button>
                  )}
                </div>
              </li>
            ),
          )}
          {pending && (
            <li className="ml-6 rounded border border-line-200 bg-paper-100 px-3 py-2 text-sm text-ink-950">
              <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-ink-500">You</span>
              <span className="mt-0.5 block whitespace-pre-wrap">{pending}</span>
            </li>
          )}
        </ol>
      )}
      <div ref={threadEnd} />

      {directive && (
        <div className="rounded border border-line-200 bg-paper-100 p-3">
          <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-500">
            The work in hand · {directive.input_mode === "voice" ? "spoken" : "typed"}
          </div>
          <p className="mt-1 whitespace-pre-wrap text-sm text-ink-950">{directive.directive_text}</p>
        </div>
      )}

      {status === "needs_clarification" && (
        <div role="status" className="rounded border border-gold-500 bg-paper-50 p-3 text-sm text-ink-950">
          <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-500">
            <BellRing size={11} /> One question before I start
          </div>
          <p className="mt-1">{directive?.clarifying_question}</p>
          {activeId && (
            <div className="mt-1 flex flex-wrap gap-1.5">
              <button type="button" onClick={() => void ringAndSay({ kind: "clarification", directiveId: activeId }, { bell: false })} className="btn-ghost gap-1 px-2 py-1 text-[11px]">
                <Volume2 size={12} /> Hear it
              </button>
              <button type="button" onClick={cancelNow} disabled={Boolean(working)} className="btn-ghost px-2 py-1 text-[11px]">
                Never mind
              </button>
            </div>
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
          <p className="font-medium">I am setting out the work.</p>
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

      {atGate && activeId && (
        <div role="status" data-testid="directive-gate" className="rounded border-2 border-gold-500 bg-paper-50 p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink-950">
                I have set out {tasks.length === 1 ? "one task" : `${tasks.length} tasks`}. {CONFIRMATION_PROMPT}
              </p>
              <p className="mt-1 text-xs text-ink-600">
                Say or type “yes”, or tell me what to change.{closesAt ? ` If I do not hear from you, this closes at ${closesAt}.` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                void ringAndSay(lastPlanTurn ? { kind: "turn", turnId: lastPlanTurn.id } : { kind: "plan", directiveId: activeId }, { bell: false })
              }
              className="btn-ghost shrink-0 gap-1 px-2 py-1 text-[11px]"
            >
              <Volume2 size={12} /> Hear it
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => proceed("keyboard")} disabled={Boolean(working)} className="btn-accent px-4 py-2 text-xs">
              Yes, go ahead
            </button>
            <button type="button" onClick={cancelNow} disabled={Boolean(working)} className="btn-secondary px-4 py-2 text-xs">
              Cancel
            </button>
          </div>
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
          <button type="button" onClick={() => void ringAndSay({ kind: "question", directiveId: activeId, taskId: waitingTask.id }, { bell: false })} className="btn-ghost mt-1 gap-1 px-2 py-1 text-[11px]">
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
        <details open={!atGate} className="group">
          <summary className="cursor-pointer select-none font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500 hover:text-ink-950">
            {atGate ? `Show the plan · ${tasks.length} task${tasks.length === 1 ? "" : "s"} · edit by hand` : `The plan · ${tasks.length} task${tasks.length === 1 ? "" : "s"}`}
          </summary>
          <ol aria-label="Task plan" className="mt-2 space-y-2">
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
        </details>
      )}

      {working && (
        <p role="status" className="flex items-center gap-2 text-xs text-ink-700">
          <Loader2 size={13} className="animate-spin" /> {working}
        </p>
      )}
      {heard && <p className="text-xs text-ink-600">I heard: “{heard}”</p>}
      {queuedText && (
        <p role="status" className="text-xs text-ink-600">
          Next, as soon as I have answered: “{queuedText}”
        </p>
      )}
      {voiceNote && !muted && (
        <p role="status" data-testid="chief-voice-note" className="text-xs text-ink-700">
          {voiceNote}
        </p>
      )}
      {(error || rec.error) && (
        <p role="alert" className="text-xs text-signal-red">
          {error ?? rec.error}
        </p>
      )}

      {status !== "plan_failed" && status !== "planning" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            dispatch(text, "keyboard");
          }}
          className="space-y-2"
        >
          {recording ? (
            <div role="status" data-testid="chief-listening" className="flex items-center gap-2 rounded border border-gold-500 bg-paper-50 px-3 py-2 text-xs text-ink-950">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal-red opacity-75 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-signal-red" />
              </span>
              <span className="font-medium">Listening.</span>
              <span className="text-ink-600">Just speak — I will take it from here when you stop.</span>
              <span className="ml-auto h-1.5 w-16 overflow-hidden rounded bg-line-200" aria-hidden>
                <span className="block h-full bg-gold-500 transition-[width]" style={{ width: `${Math.round(rec.level * 100)}%` }} />
              </span>
            </div>
          ) : (
            <textarea
              aria-label={atGate ? "Go ahead or change" : status === "needs_clarification" || waitingTask ? "Your answer" : "Message"}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  dispatch(text, "keyboard");
                }
              }}
              rows={2}
              placeholder={placeholder}
              className="w-full rounded border border-line-200 bg-paper-50 px-3 py-2 text-sm text-ink-950 placeholder:text-ink-400 focus:border-gold-500 focus:outline-hidden"
            />
          )}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={toggleMic}
              disabled={Boolean(working)}
              aria-pressed={recording}
              className={`${recording ? "btn-primary" : "btn-secondary"} gap-1.5 px-3 py-2 text-xs`}
            >
              <Mic size={13} />
              {recording ? "I'm done" : "Talk to me"}
            </button>
            {!recording && (
              <button type="submit" disabled={!text.trim()} className="btn-primary gap-1.5 px-3 py-2 text-xs" aria-label="Send">
                <Send size={13} /> Send
              </button>
            )}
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
