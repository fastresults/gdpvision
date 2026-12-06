import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { PlaybackStrip } from "./journeys/PlaybackStrip";
import { cn } from "@/lib/utils";
import { claimPlayback, releasePlayback } from "@/lib/media/now-playing";
import { CHAMBER_NAMES } from "./dataDecisionScenarios";
import { CHAMBER_JOURNEYS, JOURNEY_ACTS, type ChamberJourney } from "./chamberDecisionJourneys";
import {
  CHAMBER_FLAGSHIP_ID_BY_CHAMBER,
  CHAMBER_NARRATION_BY_ID,
  CHAMBER_NARRATION_INTRO,
  CHAMBER_NARRATION_OUTRO,
} from "./journeys/chamberNarration";
import type { NarrationClip } from "./journeys/narration";
import { ChamberDossier } from "./journeys/ChamberDossier";
import { ChamberRouter } from "./journeys/ChamberRouter";
import { DecisionArrival } from "./journeys/DecisionArrival";
import { EvidenceAssembly } from "./journeys/EvidenceAssembly";
import { ExecutiveDividend } from "./journeys/ExecutiveDividend";
import { InquiryDesk } from "./journeys/InquiryDesk";
import { visualAudit } from "./journeys/journeyVisuals";

const BEAT_MS = [4200, 3800, 4200, 4800, 3800, 4200] as const;
const NARRATION_GAP_MS = 800;
const CHAMBER_INDICES = Object.keys(CHAMBER_NAMES).sort((a, b) => Number(a) - Number(b));

function beatCount(act: number, journey: ChamberJourney) {
  return [4, 6, 5, 5, journey.stageDetail.length * 6, 6][act] ?? 1;
}

function EvidencePlate({
  journey,
  act,
  beat,
}: {
  journey: ChamberJourney;
  act: number;
  beat: number;
}) {
  if (act === 0) return <DecisionArrival journey={journey} beat={beat} />;
  if (act === 1) return <InquiryDesk journey={journey} beat={beat} />;
  if (act === 2) return <EvidenceAssembly journey={journey} beat={beat} />;

  if (act === 3) return <ChamberRouter journey={journey} beat={beat} />;
  if (act === 4) return <ChamberDossier journey={journey} beat={beat} />;

  return <ExecutiveDividend journey={journey} beat={beat} />;
}

export function ChamberDecisionJourneys() {
  const openingIndex = CHAMBER_JOURNEYS.findIndex(
    (journey) => journey.id === "01-defending-the-growth-figure",
  );
  const [journeyIndex, setJourneyIndex] = useState(openingIndex < 0 ? 0 : openingIndex);
  const [chamber, setChamber] = useState("01");
  const [act, setAct] = useState(0);
  const [beat, setBeat] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [cycle, setCycle] = useState(0);
  const [reduce, setReduce] = useState(false);
  const [narrated, setNarrated] = useState(false);
  const [narrationPhase, setNarrationPhase] = useState<"intro" | "acts" | "outro">("acts");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadRef = useRef<HTMLAudioElement | null>(null);
  const journey = CHAMBER_JOURNEYS[journeyIndex];
  const journeyNarration = CHAMBER_NARRATION_BY_ID[journey.id];
  const isFlagship = Boolean(journeyNarration);
  const chamberJourneys = useMemo(
    () => CHAMBER_JOURNEYS.filter((item) => item.chamber === chamber),
    [chamber],
  );
  const audit = useMemo(() => CHAMBER_JOURNEYS.every((item) => visualAudit(item).complete), []);

  useEffect(() => setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);

  // Timed autoplay when narration is off; when narration is on, only spread visual beats within the current act.
  useEffect(() => {
    if (!playing || reduce) return;
    const count = beatCount(act, journey);
    if (narrated) {
      if (narrationPhase !== "acts" || beat >= count - 1) return;
      const clip = journeyNarration?.acts[act];
      const beatDelay = clip
        ? Math.max(450, Math.floor((clip.durationSec * 1000 * 0.88) / count))
        : Math.max(450, Math.floor(BEAT_MS[act] / count));
      const timer = window.setTimeout(() => setBeat((b) => Math.min(count - 1, b + 1)), beatDelay);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      if (beat < count - 1) setBeat((b) => b + 1);
      else if (act < JOURNEY_ACTS.length - 1) {
        setBeat(0);
        setAct((current) => current + 1);
      } else {
        setBeat(0);
        setAct(0);
      }
    }, BEAT_MS[act]);
    return () => window.clearTimeout(timer);
  }, [act, beat, playing, reduce, cycle, journey, narrated, narrationPhase, journeyNarration]);

  // Audio-paced narration controller: advances acts only when Puck finishes each line + 800ms breath.
  useEffect(() => {
    if (!narrated) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      return;
    }

    let currentClip: NarrationClip | undefined;
    let nextClip: NarrationClip | undefined;
    let advance: () => void = () => {};

    if (narrationPhase === "intro") {
      currentClip = CHAMBER_NARRATION_INTRO;
      nextClip = journeyNarration?.acts[0];
      advance = () => {
        setNarrationPhase("acts");
        setAct(0);
        setBeat(0);
      };
    } else if (narrationPhase === "outro") {
      currentClip = CHAMBER_NARRATION_OUTRO;
      advance = () => {
        setNarrated(false);
        setNarrationPhase("acts");
        setPlaying(false);
      };
    } else {
      currentClip = journeyNarration?.acts[act];
      nextClip =
        act + 1 < JOURNEY_ACTS.length
          ? journeyNarration?.acts[act + 1]
          : CHAMBER_NARRATION_OUTRO;
      advance = () => {
        if (act + 1 < JOURNEY_ACTS.length) {
          setAct((current) => current + 1);
          setBeat(0);
        } else {
          setNarrationPhase("outro");
        }
      };
    }

    if (nextClip) {
      if (!preloadRef.current) preloadRef.current = new Audio();
      if (preloadRef.current.src !== new URL(nextClip.audioUrl, window.location.origin).href) {
        preloadRef.current.preload = "auto";
        preloadRef.current.src = nextClip.audioUrl;
      }
    }

    if (!currentClip) {
      if (!playing) return;
      const fallback = window.setTimeout(advance, BEAT_MS[act]);
      return () => window.clearTimeout(fallback);
    }

    if (!audioRef.current) audioRef.current = new Audio();
    const audio = audioRef.current;
    const targetSrc = new URL(currentClip.audioUrl, window.location.origin).href;
    if (audio.src !== targetSrc) {
      audio.src = currentClip.audioUrl;
      audio.currentTime = 0;
    }

    let gapTimer: number | undefined;
    let fallbackTimer: number | undefined;

    const handleEnded = () => {
      gapTimer = window.setTimeout(advance, NARRATION_GAP_MS);
    };
    const handleError = () => {
      if (playing) {
        fallbackTimer = window.setTimeout(advance, BEAT_MS[act]);
      }
    };

    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);

    if (playing) {
      claimPlayback("chamber-decision-journeys", () => {
        audioRef.current?.pause();
        setNarrated(false);
        setPlaying(false);
      });
      audio.play().catch(() => {
        // Autoplay or audio error fallback
      });
    } else {
      audio.pause();
      releasePlayback("chamber-decision-journeys");
    }

    return () => {
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
      if (gapTimer !== undefined) window.clearTimeout(gapTimer);
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
    };
  }, [narrated, narrationPhase, act, playing, journeyNarration]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      releasePlayback("chamber-decision-journeys");
    };
  }, []);

  const beginNarration = () => {
    if (!CHAMBER_NARRATION_BY_ID[journey.id]) {
      const flagshipId = CHAMBER_FLAGSHIP_ID_BY_CHAMBER[chamber];
      const flagshipIndex = CHAMBER_JOURNEYS.findIndex((item) => item.id === flagshipId);
      if (flagshipIndex >= 0) setJourneyIndex(flagshipIndex);
    }
    setAct(0);
    setBeat(0);
    setNarrationPhase("intro");
    setNarrated(true);
    setPlaying(true);
  };

  const stopNarration = () => {
    audioRef.current?.pause();
    setNarrated(false);
    setNarrationPhase("acts");
    setPlaying(false);
  };

  const chooseJourney = (next: ChamberJourney) => {
    const index = CHAMBER_JOURNEYS.findIndex((item) => item.id === next.id);
    if (index < 0) return;
    if (narrated) {
      audioRef.current?.pause();
      setNarrated(false);
      setNarrationPhase("acts");
    }
    setJourneyIndex(index);
    setChamber(next.chamber);
    setAct(0);
    setBeat(0);
    setPlaying(!reduce);
    setCycle((value) => value + 1);
  };
  const goToAct = (next: number, nextBeat = 0) => {
    setAct(Math.max(0, Math.min(JOURNEY_ACTS.length - 1, next)));
    setBeat(
      Math.max(
        0,
        Math.min(
          beatCount(Math.max(0, Math.min(JOURNEY_ACTS.length - 1, next)), journey) - 1,
          nextBeat,
        ),
      ),
    );
    setCycle((value) => value + 1);
  };
  const beatsHere = beatCount(act, journey);
  const stepForward = () => {
    if (beat < beatsHere - 1) setBeat((b) => b + 1);
    else goToAct(act + 1);
  };
  const stepBack = () => {
    if (beat > 0) setBeat((b) => b - 1);
    else goToAct(act - 1, Math.max(0, beatCount(act - 1, journey) - 1));
  };

  return (
    <div className="flex w-full min-h-0 min-w-0 flex-1 flex-col gap-4 lg:flex-row">
      <aside className="max-h-[260px] w-full shrink-0 overflow-y-auto border-b border-line-200 pb-4 lg:max-h-full lg:w-[300px] lg:overflow-y-auto lg:overscroll-contain lg:border-b-0 lg:border-r lg:pb-4 lg:pr-4">
        <div className="text-[14px] font-semibold text-ink-950">Explore a national priority</div>
        <button
          type="button"
          className="btn-ghost mt-2 w-full justify-start text-left text-[12px]"
          onClick={() => chooseJourney(CHAMBER_JOURNEYS[openingIndex < 0 ? 0 : openingIndex])}
        >
          <ArrowUpRight className="h-4 w-4 shrink-0" /> Start with Chamber 01
        </button>
        <div className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
          Choose a workspace · Chamber 01–10
        </div>
        <div
          className="mt-2 flex gap-1 overflow-x-auto pb-2 lg:grid lg:grid-cols-5"
          role="tablist"
          aria-label="Chamber journeys"
        >
          {CHAMBER_INDICES.map((index) => (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={chamber === index}
              aria-label={`Chamber ${index}, ${CHAMBER_NAMES[index]}`}
              onClick={() => {
                const next = CHAMBER_JOURNEYS.find((item) => item.chamber === index);
                if (next) chooseJourney(next);
              }}
              className={cn(
                "card-choice h-9 min-w-11 px-2 font-mono text-[11px]",
                chamber === index && "card-choice-active",
              )}
            >
              {index}
            </button>
          ))}
        </div>
        <div className="mt-2 space-y-2" aria-live="polite">
          <div className="text-[12px] font-semibold text-ink-950">{CHAMBER_NAMES[chamber]}</div>
          {chamberJourneys.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => chooseJourney(item)}
              aria-pressed={item.id === journey.id}
              className={cn(
                "card-choice w-full px-3 py-2 text-left",
                item.id === journey.id && "card-choice-active",
              )}
            >
              <span className="block text-[12px] font-semibold opacity-80">{item.title}</span>
              <span className="mt-1 block text-[12px] leading-snug">{item.question}</span>
            </button>
          ))}
        </div>
      </aside>

      <section className="flex min-h-[620px] min-w-0 flex-1 flex-col lg:min-h-0">
        <div className="shrink-0 border-l-2 border-gold-500 pl-3" aria-live="polite">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
            Chamber {journey.chamber} · {journey.method.name} · {JOURNEY_ACTS[act]}
          </div>
          <h2 className="mt-1 font-display text-xl text-ink-950 md:text-2xl">{journey.question}</h2>
        </div>

        <div
          className="mt-3 flex shrink-0 gap-1 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Decision stages"
        >
          {JOURNEY_ACTS.map((label, index) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={act === index}
              onClick={() => {
                goToAct(index);
                setPlaying(false);
              }}
              className={cn(
                "card-choice min-w-[112px] flex-1 px-2 py-2 text-left transition-none",
                act === index && "card-choice-active",
              )}
            >
              <span className="font-mono text-[10px] opacity-60">0{index + 1}</span>
              <span className="mt-1 block text-[11px] leading-tight">{label}</span>
            </button>
          ))}
        </div>

        <div
          key={`${journey.id}-${act}`}
          data-held={!playing || undefined}
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("button, a, summary, details")) return;
            if (!reduce) setPlaying((value) => !value);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              if (!reduce) setPlaying((value) => !value);
            }
          }}
          aria-label={playing ? "Pause decision journey" : "Resume decision journey"}
          className="card-surface-static hover-intent cjj relative mt-3 min-h-[430px] flex-1 cursor-pointer overflow-hidden rounded-lg"
        >
          <EvidencePlate
            journey={journey}
            act={act}
            beat={reduce ? beatCount(act, journey) - 1 : beat}
          />
        </div>

        <div className="mt-3 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-line-200 pt-2">
          <PlaybackStrip
            playing={playing}
            reduced={reduce}
            first={act === 0 && beat === 0}
            last={act === JOURNEY_ACTS.length - 1 && beat === beatsHere - 1}
            progress={`${act + 1} / ${JOURNEY_ACTS.length} · Step ${beat + 1} / ${beatsHere}`}
            narrated={narrated}
            narrationLabel={
              narrationPhase === "intro"
                ? "Narrating · Welcome"
                : narrationPhase === "outro"
                  ? "Narrating · Summary"
                  : `Narrating · ${JOURNEY_ACTS[act]}`
            }
            onBeginNarration={beginNarration}
            onStopNarration={stopNarration}
            onPrevious={() => {
              if (narrated) {
                audioRef.current?.pause();
                setNarrationPhase("acts");
              }
              setPlaying(false);
              stepBack();
            }}
            onNext={() => {
              if (narrated) {
                audioRef.current?.pause();
                setNarrationPhase("acts");
              }
              setPlaying(false);
              stepForward();
            }}
            onReplay={() => {
              if (narrated) {
                audioRef.current?.pause();
                if (audioRef.current) audioRef.current.currentTime = 0;
                setNarrationPhase("acts");
              }
              goToAct(0);
              setPlaying(narrated ? true : !reduce);
            }}
            onToggle={() => setPlaying((value) => !value)}
          />
          <div className="flex items-center gap-3">
            {!isFlagship && (
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
                Narration: flagship examples
              </span>
            )}
            <button
              type="button"
              className="btn-ghost text-[12px]"
              onClick={() => {
                goToAct(JOURNEY_ACTS.length - 1, beatCount(JOURNEY_ACTS.length - 1, journey) - 1);
                setPlaying(false);
              }}
            >
              Government value <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <p className="sr-only">
          Act {act + 1} of {JOURNEY_ACTS.length}: {JOURNEY_ACTS[act]}.{" "}
          {act === 4
            ? journey.method.stages.join(". ")
            : act === 5
              ? Object.values(journey.benefits).join(" ")
              : journey.question}
        </p>
        {!audit && <p className="sr-only">One or more journeys has incomplete visual content.</p>}
      </section>
    </div>
  );
}
