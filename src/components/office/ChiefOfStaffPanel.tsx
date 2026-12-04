import { useServerFn } from "@tanstack/react-start";
import { Loader2, Mic, MicOff, PhoneOff, Send, Sparkles, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { useLiveVoice, type LiveEvent } from "@/hooks/use-live-voice";
import { supabase } from "@/integrations/supabase/client";
import { runChiefOfStaffTurn } from "@/lib/office/agent.functions";
import type { AgentStep } from "@/lib/office/agent.server";
import type { MinisterOfficePayload } from "@/lib/office/office.functions";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  steps?: AgentStep[];
  citations?: Array<{ id: string; title: string; kind: string }>;
};

const QUICK_PROMPTS = [
  "What is open on my Work Board?",
  "Draft a Cabinet note on our top off-track pledge",
  "Prepare a press line on our latest KPIs",
];

export function ChiefOfStaffPanel({
  office,
  urgentCount,
  onTasksChanged,
  initialRequest,
}: {
  office: MinisterOfficePayload;
  urgentCount: number;
  onTasksChanged: () => void;
  /** A request handed over from the desk's Ask bar or a tool button; `id` changes per request. */
  initialRequest?: { id: number; prompt?: string; voice?: boolean } | null;
}) {
  const runTurn = useServerFn(runChiefOfStaffTurn);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voiceSeconds, setVoiceSeconds] = useState<number | null>(null);
  const [delegating, setDelegating] = useState(false);

  const appendCaption = useCallback((role: "user" | "assistant", delta: string) => {
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === role && last.id.startsWith("voice-")) {
        return [...prev.slice(0, -1), { ...last, text: last.text + delta }];
      }
      return [...prev, { id: `voice-${Date.now()}-${Math.random()}`, role, text: delta }];
    });
  }, []);

  const voice = useLiveVoice({
    getStartPayload: async () => {
      const { data } = await supabase.auth.getSession();
      return {
        office: {
          countryCode: office.countryCode,
          ministryId: office.ministry.id,
          ministryName: office.ministry.name,
          ministerName: office.ministry.ministerName ?? null,
          urgentCount,
          accessToken: data.session?.access_token ?? "",
        },
      };
    },
    onEvent: (event: LiveEvent) => {
      if (event.type === "session.input_transcript.delta" && typeof event["delta"] === "string") {
        appendCaption("user", event["delta"]);
      } else if (event.type === "session.output_transcript.delta" && typeof event["delta"] === "string") {
        appendCaption("assistant", event["delta"]);
      } else if (event.type === "app.delegation.pending") {
        setDelegating(true);
      } else if (event.type === "app.office.steps") {
        setDelegating(false);
        onTasksChanged();
      } else if (
        (event.type === "session.usage.updated" || event.type === "session.closed") &&
        typeof event.usage?.seconds === "number"
      ) {
        setVoiceSeconds(Math.max(15, Math.round(event.usage.seconds)));
      } else if (event.type === "app.closed") {
        setDelegating(false);
      }
    },
  });

  const sendTyped = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || busy) return;
    setError(null);
    setInput("");
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: "user", text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setBusy(true);
    try {
      const history = messages.slice(-8).map((m) => ({ role: m.role, text: m.text }));
      const result = await runTurn({
        data: {
          countryCode: office.countryCode,
          ministryId: office.ministry.id,
          ministryName: office.ministry.name,
          ministerName: office.ministry.ministerName ?? null,
          prompt: trimmed,
          history,
        },
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: result.reply,
          steps: result.steps,
          citations: result.citations,
        },
      ]);
      if (result.steps.length > 0) onTasksChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach Chief of Staff.");
    } finally {
      setBusy(false);
    }
  };

  const handledRequest = useRef<number | null>(null);
  useEffect(() => {
    if (!initialRequest || handledRequest.current === initialRequest.id) return;
    handledRequest.current = initialRequest.id;
    if (initialRequest.voice) {
      void voice.start();
    } else if (initialRequest.prompt) {
      void sendTyped(initialRequest.prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialRequest]);

  const isCallActive = voice.status === "connecting" || voice.status === "connected";

  return (
    <div className="office-panel flex flex-col rounded-lg border border-line-200 bg-paper-0 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-gold-500">
            <Sparkles size={12} /> Chief of Staff Agent
          </div>
          <h2 className="mt-0.5 text-base font-semibold text-ink-950">
            {office.ministry.name}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {isCallActive ? (
            <>
              <button
                type="button"
                onClick={() => voice.setMuted(!voice.muted)}
                className="btn-secondary gap-1.5 px-2.5 py-1.5 text-xs"
              >
                {voice.muted ? <MicOff size={13} /> : <Mic size={13} />}
                {voice.muted ? "Unmute" : "Mute"}
              </button>
              <button
                type="button"
                onClick={voice.stop}
                className="btn-primary gap-1.5 px-3 py-1.5 text-xs"
              >
                <PhoneOff size={13} /> End call
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={voice.start}
              className="btn-accent gap-1.5 px-3.5 py-1.5 text-xs"
            >
              <Mic size={13} /> Talk
            </button>
          )}
        </div>
      </div>

      <audio ref={voice.audioRef} className="sr-only" />

      {(isCallActive || voice.playbackBlocked || voice.error || voiceSeconds !== null) && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded border border-line-200 bg-paper-50 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 text-ink-700">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em]">
              {voice.status === "connecting"
                ? "Connecting voice…"
                : voice.status === "connected"
                  ? delegating
                    ? "Deploying Chambers…"
                    : "Live · Listening"
                  : `Voice ${voice.status}`}
            </span>
            {voiceSeconds !== null && (
              <span className="font-mono text-[10px] text-ink-400">· {voiceSeconds}s</span>
            )}
          </div>
          {voice.playbackBlocked && (
            <button
              type="button"
              onClick={voice.resumePlayback}
              className="btn-secondary gap-1 px-2 py-1 text-[10px]"
            >
              <Volume2 size={12} /> Enable audio
            </button>
          )}
          {voice.error && <span className="text-signal-red">{voice.error}</span>}
        </div>
      )}

      <div className="mb-3 max-h-[260px] flex-1 space-y-2.5 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <div className="rounded border border-line-200 bg-paper-50 p-3 text-xs text-ink-700">
            <p className="font-medium text-ink-950">
              Good day, Minister.{" "}
              {urgentCount > 0
                ? `${urgentCount} priority item${urgentCount === 1 ? "" : "s"} need your attention today.`
                : "Your ministry board is clear."}
            </p>
            <p className="mt-1 text-ink-600">
              Press <strong>Talk</strong> for a live spoken brief, or type a request to deploy Chambers 01–10.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendTyped(q)}
                  className="rounded-full border border-line-200 bg-paper-0 px-2.5 py-1 text-[11px] text-ink-700 transition-colors hover:border-gold-500 hover:text-ink-950"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`rounded p-2.5 text-xs ${
                m.role === "user"
                  ? "ml-6 border border-line-200 bg-paper-100 text-ink-950"
                  : "mr-4 border border-line-200 bg-paper-50 text-ink-800"
              }`}
            >
              <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-400">
                {m.role === "user" ? "Minister" : "Chief of Staff"}
              </div>
              <p className="whitespace-pre-wrap">{m.text}</p>
              {m.steps && m.steps.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {m.steps.map((s, idx) => (
                    <span
                      key={`${s.tool}-${idx}`}
                      className="rounded bg-paper-0 px-2 py-0.5 font-mono text-[10px] text-ink-700"
                    >
                      Ch {s.chamber} · {s.title} ({s.status.replace("_", " ")})
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {error && <p className="mb-2 text-xs text-signal-red">{error}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendTyped(input);
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask, brief, or deploy a Chamber…"
          className="min-w-0 flex-1 rounded border border-line-200 bg-paper-50 px-3 py-2 text-xs text-ink-950 placeholder:text-ink-400 focus:border-gold-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="btn-primary gap-1.5 px-3 py-2 text-xs"
        >
          {busy ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
          Send
        </button>
      </form>
    </div>
  );
}