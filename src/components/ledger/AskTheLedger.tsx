// Ask-the-Ledger: mobile-first, McKinsey-grade Q&A grounded in the Second Brain.
// Voice input (mic), clear conversation, copy answers, regenerate, pin to snapshots.

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Mic, Square, Send, Trash2, Copy, RefreshCw, Pin, X, MessageSquare, ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import { CitationSup, type CitationRef as CitationRefShape } from "@/components/citations/CitationSup";


import {
  askTheLedger,
  pinFigureSnapshot,
  transcribeAudio,
  type LedgerAnswer,
  type FigureCitation,
  type LedgerArtifactKind,
} from "@/lib/ledger.functions";
import { useIsMobile } from "@/hooks/use-mobile";
import { useVoiceRecorder } from "@/hooks/useVoiceRecorder";
import { claimPlayback, releasePlayback } from "@/lib/media/now-playing";
import { AskProgress } from "./AskProgress";
import { ExpandActions } from "./ExpandActions";
import { ArtifactPanel, type ExpandLedgerFn } from "./ArtifactPanel";
import { PhoneSheet } from "@/components/present/PhoneSheet";
import { usePresentationPhone } from "@/components/present/usePresentationPhone";

type Turn = {
  id: string;
  question: string;
  answer: LedgerAnswer | null;
  error?: string;
  pinnedAt?: string;
  copied?: boolean;
  artifacts?: LedgerArtifactKind[];
};

const SUGGESTIONS = [
  "What is the largest sector by GDP share?",
  "Summarize the current fiscal position.",
  "Which sectors have the highest export concentration?",
  "What is the most recent unemployment figure?",
];

import { usePresentMode } from "@/lib/present-mode";

// Signed-in workspaces only; kept out of the bundle that client-link visitors load.
const LedgerDirectives = lazy(() => import("./LedgerDirectives"));

export type AskLedgerLink = {
  to: string;
  params?: Record<string, string>;
  label?: string;
};

export function AskTheLedger({
  countryCode,
  countryName,
  sectorCode,
  defaultOpen,
  askOverride,
  transcribeOverride,
  expandOverride,
  allowPin = true,
  ledgerLink,
  presentation = false,
  allowDirectives = false,
}: {
  countryCode: string;
  countryName: string;
  sectorCode?: string;
  defaultOpen?: boolean;
  askOverride?: (input: {
    data: { countryCode: string; question: string; sectorCode?: string };
  }) => Promise<LedgerAnswer>;
  transcribeOverride?: (input: {
    data: { base64: string; mime: string };
  }) => Promise<{ text: string }>;
  /** Client links pass their link-scoped drafting action; signed-in pages omit it. */
  expandOverride?: ExpandLedgerFn | undefined;
  allowPin?: boolean;
  ledgerLink?: AskLedgerLink;
  presentation?: boolean;
  /** Signed-in workspace pages only: adds Directive mode (plan, approve, run). Never set on client links. */
  allowDirectives?: boolean;
}) {
  const presentMode = usePresentMode();
  if (presentMode) return null;
  const regularMobile = useIsMobile();
  const presentationPhone = usePresentationPhone();
  const isMobile = presentation ? presentationPhone : regularMobile;
  const [open, setOpen] = useState(defaultOpen ?? !isMobile);

  // On signed-in workspaces this drawer is the Chief of Staff; visitors keep the question-and-answer Ledger.
  const name = allowDirectives ? "Chief of Staff" : "Ask the Ledger";
  const [attention, setAttention] = useState(false);
  const turnsRef = useRef<HTMLDivElement | null>(null);
  const [input, setInput] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [keyboardInset, setKeyboardInset] = useState(0);

  useEffect(() => {
    if (!isMobile || typeof window === "undefined") return;
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => {
      const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setKeyboardInset(inset);
    };
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, [isMobile]);


  const askFn = useServerFn(askTheLedger);
  const pinFn = useServerFn(pinFigureSnapshot);
  const transcribeFn = useServerFn(transcribeAudio);
  const activeAskFn = askOverride ?? askFn;
  const activeTranscribeFn = transcribeOverride ?? transcribeFn;
  const recorder = useVoiceRecorder();

  const ask = useMutation({
    mutationFn: (payload: { id: string; question: string }) =>
      activeAskFn({ data: { countryCode, question: payload.question, sectorCode } }).then((res) => ({
        id: payload.id,
        res,
      })),
    onSuccess: ({ id, res }) => {
      setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, answer: res, error: undefined } : t)));
    },
    onError: (err, vars) => {
      setTurns((prev) =>
        prev.map((t) => (t.id === vars.id ? { ...t, error: (err as Error).message } : t)),
      );
    },
  });

  const transcribe = useMutation({
    mutationFn: (clip: { base64: string; mime: string }) =>
      activeTranscribeFn({ data: { base64: clip.base64, mime: clip.mime } }),
    onSuccess: ({ text }) => {
      if (text) setInput((prev) => (prev ? prev + " " + text : text));
    },
  });

  const pin = useMutation({
    mutationFn: (t: Turn) =>
      pinFn({
        data: {
          countryCode,
          figureKind: "composition_total",
          figureRef: { question: t.question, sector_code: sectorCode ?? null },
          label: t.question.slice(0, 200),
          scope: "personal",
          note: `${allowDirectives ? "Chief of Staff" : "Ask-the-Ledger"} · ${countryName}`,
          aiExplanation: t.answer?.answer ?? null,
          citations: (t.answer?.citations ?? []) as unknown as Record<string, unknown>[],
        },
      }).then(() => t.id),
    onSuccess: (id) => {
      setTurns((prev) =>
        prev.map((t) => (t.id === id ? { ...t, pinnedAt: new Date().toISOString() } : t)),
      );
    },
  });

  useEffect(() => {
    if (allowDirectives) {
      // Her answers sit above the working panel: bring the newest one into view.
      turnsRef.current?.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [turns, ask.isPending, allowDirectives]);

  // When she needs the user (a plan to approve, a question), the drawer opens itself.
  useEffect(() => {
    if (attention) setOpen(true);
  }, [attention]);

  useEffect(() => {
    if (isMobile && !defaultOpen) setOpen(false);
  }, [isMobile, defaultOpen]);


  function submit(q: string) {
    const question = q.trim();
    if (!question || ask.isPending) return;
    const id = `t_${Date.now()}`;
    setTurns((prev) => [...prev, { id, question, answer: null }]);
    setInput("");
    ask.mutate({ id, question });
  }

  function regenerate(t: Turn) {
    const id = `t_${Date.now()}`;
    setTurns((prev) => [...prev, { id, question: t.question, answer: null }]);
    ask.mutate({ id, question: t.question });
  }

  function clearAll() {
    if (turns.length === 0) return;
    if (typeof window !== "undefined" && !window.confirm("Clear the conversation?")) return;
    setTurns([]);
  }

  async function toggleMic() {
    if (recorder.state === "recording") {
      releasePlayback("ask-the-ledger-mic");
      const clip = await recorder.stop();
      if (clip) transcribe.mutate({ base64: clip.base64, mime: clip.mime });
    } else {
      claimPlayback("ask-the-ledger-mic", () => {
        void recorder.stop();
      });
      await recorder.start();
    }
  }

  async function copyAnswer(t: Turn) {
    if (!t.answer?.answer) return;
    const s = t.answer.structured;
    const parts: string[] = [];
    if (s) {
      parts.push(s.direct_answer);
      if (s.key_evidence.length) parts.push("\nEvidence:\n" + s.key_evidence.map((e) => `• ${e}`).join("\n"));
      if (s.caveats.length) parts.push("\nCaveats:\n" + s.caveats.map((c) => `• ${c}`).join("\n"));
    } else {
      parts.push(t.answer.answer);
    }
    if (t.answer.citations.length) {
      parts.push(
        "\nSources:\n" +
          t.answer.citations
            .map((c) => `[${c.n}] ${c.title}${c.url ? ` — ${c.url}` : ""}${c.org ? ` (${c.org})` : ""}`)
            .join("\n"),
      );
    }
    try {
      await navigator.clipboard.writeText(parts.join("\n"));
      setTurns((prev) => prev.map((x) => (x.id === t.id ? { ...x, copied: true } : x)));
      setTimeout(() => {
        setTurns((prev) => prev.map((x) => (x.id === t.id ? { ...x, copied: false } : x)));
      }, 1600);
    } catch {
      // clipboard blocked; silent
    }
  }

  const panel = (
    <div className="flex h-full w-full flex-col bg-paper-0">
      {/* Header */}
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-line-200 px-4 py-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
            Second Brain · {countryName}
            {sectorCode && <span className="ml-2 text-ink-500/70">· {sectorCode}</span>}
          </p>
          <p className="mt-0.5 truncate text-sm font-medium text-ink-950">{name}</p>
          {ledgerLink && (
            <Link
              to={ledgerLink.to as never}
              params={ledgerLink.params as never}
              className="btn-ghost mt-1 inline-flex items-center gap-1 px-0 font-mono text-[10px] uppercase tracking-[0.16em] text-gold-500 hover:text-ink-950"
            >
              <span>{ledgerLink.label ?? "Open National Ledger"}</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          )}
        </div>
        <div className="flex items-center gap-1">
          <IconButton
            onClick={clearAll}
            disabled={turns.length === 0}
            label="Clear conversation"
          >
            <Trash2 className="h-4 w-4" />
          </IconButton>
          <IconButton onClick={() => setOpen(false)} label="Close">
            <X className="h-4 w-4" />
          </IconButton>
        </div>
      </header>

      {/* Body */}
      <div
        ref={scrollRef}
        className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4"
        aria-live="polite"
      >
        {turns.length === 0 && !allowDirectives && (
          <div className="space-y-3">
            <p className="text-xs text-ink-500">
              Corpus first, whole-country context second, live web research third.
              Answers cite [N] sources and flag confidence when evidence is thin.
            </p>
            <div className="grid grid-cols-1 gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => submit(s)}
                  className="btn-secondary justify-start rounded-none px-3 py-3 text-left text-xs"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        <div ref={turnsRef} className="space-y-4 empty:hidden">
        {turns.map((t, i) => {
          const isLast = i === turns.length - 1;
          return (
            <TurnBlock
              key={t.id}
              turn={t}
              countryCode={countryCode}
              countryName={countryName}
              loading={isLast && ask.isPending}
              onCancel={isLast && ask.isPending ? () => ask.reset() : undefined}
              onPin={allowPin ? () => pin.mutate(t) : undefined}
              expandOverride={expandOverride}
              pinPending={pin.isPending}
              onCopy={() => copyAnswer(t)}
              onRegenerate={() => regenerate(t)}
              onToggleArtifact={(kind) => {
                setTurns((prev) =>
                  prev.map((x) => {
                    if (x.id !== t.id) return x;
                    const cur = new Set(x.artifacts ?? []);
                    if (cur.has(kind)) cur.delete(kind);
                    else cur.add(kind);
                    return { ...x, artifacts: [...cur] };
                  }),
                );
              }}
            />
          );
        })}
        </div>
        {allowDirectives && (
          <Suspense fallback={<p className="text-xs text-ink-500">Loading…</p>}>
            <LedgerDirectives countryCode={countryCode} onQuickQuestion={submit} onAttention={setAttention} />
          </Suspense>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
        hidden={allowDirectives}
        className="border-t border-line-200 p-3"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        {recorder.state === "recording" && (
          <div className="mb-2 flex items-center gap-2 border border-red-200 bg-red-50 px-2 py-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-600" />
            </span>
            <div className="h-1.5 flex-1 overflow-hidden bg-red-100">
              <div
                className="h-full bg-red-500 transition-[width]"
                style={{ width: `${Math.round(recorder.level * 100)}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => recorder.cancel()}
              className="font-mono text-[10px] uppercase tracking-widest text-red-700 hover:text-red-900"
            >
              Cancel
            </button>
          </div>
        )}
        {recorder.error && (
          <p className="mb-2 text-[11px] text-red-700">{recorder.error}</p>
        )}
        {transcribe.isPending && (
          <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-ink-500">
            Transcribing…
          </p>
        )}
        <div className="flex items-end gap-2">
          <IconButton
            onClick={toggleMic}
            disabled={ask.isPending || transcribe.isPending}
            label={recorder.state === "recording" ? "Stop recording" : "Record voice"}
            variant={recorder.state === "recording" ? "danger" : "default"}
          >
            {recorder.state === "recording" ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </IconButton>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit(input);
              }
            }}
            rows={isMobile ? 2 : 2}
            placeholder="Ask about a figure, sector, or trend…"
            aria-label="Your question"
            className="min-h-[3rem] min-w-0 flex-1 resize-none border border-line-200 bg-paper-0 px-3 py-2 text-base text-ink-950 placeholder:text-ink-500 focus:border-ink-950 focus:outline-none md:text-sm"
          />
          <button
            type="submit"
            disabled={ask.isPending || !input.trim()}
            className="btn-primary h-11 min-w-[44px] shrink-0 px-3 disabled:opacity-40"
            aria-label="Send question"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );

  // Mobile: floating button + bottom sheet.
  // Reserve room at the bottom for the Console's persistent tab bar
  // (~64px + iOS safe-area) so Study / Ask / Send stay reachable.
  const MOBILE_BOTTOM_GAP = presentation ? "0px" : "calc(64px + env(safe-area-inset-bottom))";
  if (isMobile) {
    return (
      <>
        {!open && (
          <button
            onClick={() => setOpen(true)}
            className={`${presentation ? "prs-ask-launcher" : ""} btn-primary fixed right-4 z-40 h-11 gap-2 rounded-full px-4 shadow-lg`}
            aria-label={`Open ${name}`}
            style={{ bottom: `calc(1rem + ${MOBILE_BOTTOM_GAP})` }}
          >
            <MessageSquare className="h-5 w-5" />
            <span className="text-sm font-medium">{name}</span>
            {attention && <span aria-label="Needs your attention" className="h-2.5 w-2.5 rounded-full bg-gold-500" />}
          </button>
        )}
        {presentation ? (
          <PhoneSheet open={open} onClose={() => setOpen(false)} title={name} hideHeader
            style={{ bottom: `${keyboardInset}px`, height: `calc(100dvh - ${keyboardInset}px)`, maxHeight: `calc(100dvh - ${keyboardInset}px)`, borderRadius: 0 }}>
            {panel}
          </PhoneSheet>
        ) : open && (
          <div
            className="fixed inset-x-0 top-0 z-40 flex flex-col bg-paper-0"
            style={{ bottom: `calc(${MOBILE_BOTTOM_GAP} + ${keyboardInset}px)` }}
          >
            {panel}
          </div>
        )}

      </>
    );
  }

  // Desktop: right rail
  return (
    <aside
      className={`fixed right-0 top-1/2 z-40 -translate-y-1/2 transition-transform ${
        open ? "translate-x-0" : "translate-x-[calc(100%-2.5rem)]"
      }`}
    >
      <div className="flex items-stretch">
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex w-10 flex-col items-center justify-center gap-2 border border-line-200 bg-paper-0 py-4 text-[10px] font-mono uppercase tracking-[0.2em] text-ink-500 hover:text-ink-950"
          aria-label={open ? `Collapse ${name}` : `Expand ${name}`}
        >
          <span aria-hidden>{open ? "›" : "‹"}</span>
          {attention && <span aria-label="Needs your attention" data-testid="cos-attention" className="h-2.5 w-2.5 animate-pulse rounded-full bg-gold-500 motion-reduce:animate-none" />}
          <span className="[writing-mode:vertical-rl] rotate-180">{name}</span>
        </button>
        <div className="flex h-[75vh] w-[26rem] border border-l-0 border-line-200 shadow-2xl">
          {panel}
        </div>
      </div>
    </aside>
  );
}

function IconButton({
  children,
  onClick,
  disabled,
  label,
  variant = "default",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  label: string;
  variant?: "default" | "danger";
}) {
  const cls =
    variant === "danger"
      ? "border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
      : "border-line-200 bg-paper-0 text-ink-700 hover:border-ink-950 hover:text-ink-950";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`flex h-11 min-w-[44px] items-center justify-center border ${cls} disabled:opacity-40`}
    >
      {children}
    </button>
  );
}

function TurnBlock({
  turn,
  countryCode,
  countryName,
  loading,
  onCancel,
  onPin,
  pinPending,
  onCopy,
  onRegenerate,
  onToggleArtifact,
  expandOverride,
}: {
  turn: Turn;
  countryCode: string;
  countryName: string;
  loading: boolean;
  onCancel?: () => void;
  onPin?: () => void;
  pinPending: boolean;
  onCopy: () => void;
  onRegenerate: () => void;
  onToggleArtifact: (kind: LedgerArtifactKind) => void;
  expandOverride?: ExpandLedgerFn | undefined;
}) {
  const s = turn.answer?.structured ?? null;
  const activeArtifacts = new Set<LedgerArtifactKind>(turn.artifacts ?? []);
  const sourceAnswerText = turn.answer
    ? s
      ? [
          s.situation,
          s.direct_answer,
          s.key_evidence.length ? "Evidence:\n" + s.key_evidence.map((e) => `• ${e}`).join("\n") : "",
          s.so_what?.length ? "So What:\n" + s.so_what.map((e) => `• ${e}`).join("\n") : "",
          s.caveats.length ? "Caveats:\n" + s.caveats.map((c) => `• ${c}`).join("\n") : "",
        ]
          .filter(Boolean)
          .join("\n\n")
      : (turn.answer.answer ?? "")
    : "";
  const canExpand = !!turn.answer?.grounded && !!turn.answer?.answer;

  return (
    <div className="border-l-2 border-line-200 pl-3">
      <p className="text-sm font-medium text-ink-950">{turn.question}</p>

      {loading && !turn.answer && (
        <div className="mt-3">
          <AskProgress question={turn.question} onCancel={onCancel} finalized={null} />
        </div>
      )}

      {turn.error && <p className="mt-2 text-xs text-red-700">{turn.error}</p>}

      {turn.answer && (
        <>
          {(turn.answer.extended_with_research || (turn.answer.sources_used?.web ?? 0) > 0) && (
            <div className="mt-2 inline-flex items-center gap-1 border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-indigo-800">
              Extended with live web research
            </div>
          )}
          {s ? (
            <div className="mt-2 space-y-3">
              {s.situation && (
                <p className="text-[13px] italic text-ink-700">
                  {renderCitations(s.situation, turn.answer.citations)}
                </p>
              )}
              <p className="whitespace-pre-wrap text-sm text-ink-950">
                {renderCitations(s.direct_answer, turn.answer.citations)}
              </p>
              {s.key_evidence.length > 0 && (
                <ul className="space-y-1.5 text-[13px] text-ink-700">
                  {s.key_evidence.map((e, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-ink-500" aria-hidden />
                      <span>{renderCitations(e, turn.answer!.citations)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {s.so_what && s.so_what.length > 0 && (
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-widest text-ink-500">So What</p>
                  <ul className="mt-1 space-y-1 text-[13px] text-ink-700">
                    {s.so_what.map((e, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-ink-950" aria-hidden />
                        <span>{renderCitations(e, turn.answer!.citations)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {s.caveats.length > 0 && (
                <div className="border-l-2 border-amber-300 bg-amber-50/40 px-2 py-1.5">
                  <p className="font-mono text-[9px] uppercase tracking-widest text-amber-800">Caveats</p>
                  <ul className="mt-1 space-y-0.5 text-[12px] text-amber-900">
                    {s.caveats.map((c, i) => (
                      <li key={i}>• {c}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <ConfidenceChip level={s.confidence} />
                <SourcesUsedChip sources={turn.answer.sources_used} />
              </div>
            </div>
          ) : turn.answer.grounded && turn.answer.answer ? (
            <p className="mt-2 whitespace-pre-wrap text-sm text-ink-700">
              {renderCitations(turn.answer.answer, turn.answer.citations)}
            </p>
          ) : (
            <p className="mt-2 text-xs italic text-amber-800">
              {turn.answer.refusal_reason ?? "No grounded evidence."}
            </p>
          )}

          {turn.answer.citations.length > 0 && (
            <ul className="mt-3 space-y-1">
              {turn.answer.citations.map((c) => (
                <li key={c.n}>
                  <CitationRow cite={c} />
                </li>
              ))}
            </ul>
          )}


          <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-ink-500">
            {turn.answer.answer && (
              <button onClick={onCopy} className="inline-flex items-center gap-1 hover:text-ink-950">
                <Copy className="h-3 w-3" />
                {turn.copied ? "Copied" : "Copy"}
              </button>
            )}
            <button onClick={onRegenerate} className="inline-flex items-center gap-1 hover:text-ink-950">
              <RefreshCw className="h-3 w-3" />
              Regenerate
            </button>
            {turn.answer.grounded && onPin && (
              <button
                onClick={onPin}
                disabled={pinPending || !!turn.pinnedAt}
                className="inline-flex items-center gap-1 hover:text-ink-950 disabled:opacity-60"
              >
                <Pin className="h-3 w-3" />
                {turn.pinnedAt ? "Pinned" : pinPending ? "Pinning…" : "Pin"}
              </button>
            )}
          </div>

          {canExpand && (
            <>
              <ExpandActions onPick={onToggleArtifact} activeKinds={activeArtifacts} />
              {[...activeArtifacts].map((kind) => (
                <ArtifactPanel
                  key={kind}
                  countryCode={countryCode}
                  countryName={countryName}
                  artifact={kind}
                  sourceQuestion={turn.question}
                  sourceAnswer={sourceAnswerText}
                  citations={turn.answer!.citations}
                  onClose={() => onToggleArtifact(kind)}
                  renderCitations={renderCitations}
                  CitationRow={CitationRow}
                  {...(expandOverride ? { expandOverride } : {})}
                />
              ))}
            </>
          )}
        </>
      )}
    </div>
  );
}

function ConfidenceChip({ level }: { level: "high" | "medium" | "low" }) {
  const styles = {
    high: "border-emerald-300 bg-emerald-50 text-emerald-800",
    medium: "border-amber-300 bg-amber-50 text-amber-800",
    low: "border-red-300 bg-red-50 text-red-800",
  }[level];
  return (
    <span className={`inline-block border px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest ${styles}`}>
      Confidence · {level}
    </span>
  );
}

function SourcesUsedChip({ sources }: { sources?: { corpus: number; country_context: number; web: number } }) {
  if (!sources) return null;
  const parts: string[] = [];
  if (sources.corpus) parts.push(`Corpus · ${sources.corpus}`);
  if (sources.country_context) parts.push(`Country · ${sources.country_context}`);
  if (sources.web) parts.push(`Web · ${sources.web}`);
  if (parts.length === 0) return null;
  return (
    <span className="inline-block border border-line-200 bg-paper-0 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-ink-500">
      {parts.join(" · ")}
    </span>
  );
}

function renderCitations(text: string, citations: FigureCitation[]) {
  const parts: Array<string | React.ReactNode> = [];
  const re = /\[(\d+)\]/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const n = Number(match[1]);
    const cite = citations.find((c) => c.n === n);
    if (!cite) {
      // Post-prune orphan; drop the marker entirely.
      last = match.index + match[0].length;
      continue;
    }
    parts.push(<CitationRef key={`${match.index}-${n}`} cite={cite} />);
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}


function toCitationRef(cite: FigureCitation): CitationRefShape {
  return {
    n: cite.n,
    url: cite.url ?? undefined,
    title: cite.title,
    org: cite.org,
    kind: cite.kind,
    excerpt: cite.excerpt,
  };
}

function CitationRef({ cite }: { cite: FigureCitation }) {
  return <CitationSup n={cite.n} citation={toCitationRef(cite)} />;
}

function CitationRow({ cite }: { cite: FigureCitation }) {
  const [open, setOpen] = useState(false);
  const url = cite.url ?? undefined;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="block w-full cursor-pointer text-left text-[11px] leading-snug text-ink-500 hover:text-ink-950"
      >
        <span className="font-mono text-ink-950">[{cite.n}]</span>{" "}
        <span className="underline underline-offset-2">
          {cite.title || url || "Untitled source"}
        </span>
        {cite.org && <span className="ml-1 text-ink-500/70">· {cite.org}</span>}
      </button>
      <CitationDetailsDialog
        open={open}
        onOpenChange={setOpen}
        cite={cite}
      />
    </>
  );
}

function CitationDetailsDialog({
  open,
  onOpenChange,
  cite,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  cite: FigureCitation;
}) {
  const url = cite.url ?? undefined;
  const heading = cite.title || cite.org || url || `Source ${cite.n}`;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] max-w-2xl overflow-y-auto rounded-none border border-line-200 bg-paper-0 text-ink-950">
        <DialogHeader>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-500">
            Source [{cite.n}]{cite.org ? ` · ${cite.org}` : ""}
          </p>
          <DialogTitle className="font-serif text-xl leading-tight text-ink-950">
            {heading}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 text-sm leading-relaxed text-ink-700">
          {cite.excerpt && (
            <blockquote className="border-l-2 border-line-200 pl-3 italic">
              "{cite.excerpt}"
            </blockquote>
          )}
          {url && (
            <div className="border border-line-200 bg-paper-50 p-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">URL</p>
              <p className="mt-1 break-all text-ink-950">{url}</p>
            </div>
          )}
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 border border-ink-950 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-950 hover:bg-ink-950 hover:text-paper-0"
            >
              Open source <ExternalLink size={12} />
            </a>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}



