import { useCallback, useEffect, useRef, useState } from "react";
import { VideoPlayIcon } from "@/components/media/VideoPlayIcon";
import { PlaybackStrip } from "@/components/marketing/journeys/PlaybackStrip";
import { claimPlayback, releasePlayback } from "@/lib/media/now-playing";
import { MobileVaultDiagram } from "./MobileVaultDiagram";
import {
  SovereignVaultDiagram,
  type VaultTourStepId,
} from "@/components/vault/SovereignVaultDiagram";
import promiseAudio from "@/assets/tours/vault-diagram/01_promise.mp3.asset.json";
import sourcesAudio from "@/assets/tours/vault-diagram/02_sources.mp3.asset.json";
import firewallAudio from "@/assets/tours/vault-diagram/03_firewall.mp3.asset.json";
import privateAudio from "@/assets/tours/vault-diagram/04_private.mp3.asset.json";
import brainAudio from "@/assets/tours/vault-diagram/05_brain.mp3.asset.json";
import chambersAudio from "@/assets/tours/vault-diagram/06_chambers.mp3.asset.json";
import gateAudio from "@/assets/tours/vault-diagram/07_gate.mp3.asset.json";

interface TourStep {
  id: VaultTourStepId;
  title: string;
  caption: string;
  audioUrl: string;
  fallbackMs: number;
}

const VAULT_TOUR_STEPS: TourStep[] = [
  {
    id: "promise",
    title: "The promise",
    caption: "Your data never leaves home — everything sensitive stays inside the Sovereign Firewall.",
    audioUrl: promiseAudio.url,
    fallbackMs: 10000,
  },
  {
    id: "sources",
    title: "Public world data arrives",
    caption: "Global measuring bodies stream one-way into the Vault — nothing flows back out.",
    audioUrl: sourcesAudio.url,
    fallbackMs: 10000,
  },
  {
    id: "firewall",
    title: "The firewall",
    caption: "The Sovereign Firewall is designed to run on your government's own server, in country.",
    audioUrl: firewallAudio.url,
    fallbackMs: 10000,
  },
  {
    id: "private",
    title: "Private sovereign data joins",
    caption: "Tax, customs, treasury, registry, and ministry records connect inside the wall and never cross it.",
    audioUrl: privateAudio.url,
    fallbackMs: 10000,
  },
  {
    id: "brain",
    title: "The Second Brain thinks locally",
    caption: "Second Brain 2.0 and local AI run every calculation, model, and method on premises.",
    audioUrl: brainAudio.url,
    fallbackMs: 10000,
  },
  {
    id: "chambers",
    title: "Chambers 01–10 produce answers",
    caption: "Ten Chambers turn unified intelligence into decisions for Cabinet, Finance, ministries, press, and investment teams.",
    audioUrl: chambersAudio.url,
    fallbackMs: 10000,
  },
  {
    id: "gate",
    title: "The release gate",
    caption: "Two named officials approve cleared findings; raw rows, models, and methods are blocked.",
    audioUrl: gateAudio.url,
    fallbackMs: 12000,
  },
];

const BREATH_PAUSE_MS = 900;

export function VaultDiagramTour() {
  const [active, setActive] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [narrated, setNarrated] = useState(false);
  const [reduced, setReduced] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const clearAudioAndTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
    }
  }, []);

  useEffect(() => () => clearAudioAndTimer(), [clearAudioAndTimer]);

  const advanceOrFinish = useCallback(() => {
    setStepIdx((prev) => {
      if (prev >= VAULT_TOUR_STEPS.length - 1) {
        setPlaying(false);
        setNarrated(false);
        return prev;
      }
      return prev + 1;
    });
  }, []);

  useEffect(() => {
    clearAudioAndTimer();
    if (!active || !playing) return;

    const step = VAULT_TOUR_STEPS[stepIdx];
    if (!step) return;

    if (!narrated) {
      timerRef.current = window.setTimeout(advanceOrFinish, step.fallbackMs);
      return;
    }

    claimPlayback("vault-diagram-tour", () => {
      clearAudioAndTimer();
      setPlaying(false);
      setNarrated(false);
      setActive(false);
    });
    const audio = audioRef.current ?? new Audio();
    audioRef.current = audio;
    audio.src = step.audioUrl;
    audio.onended = () => {
      timerRef.current = window.setTimeout(advanceOrFinish, BREATH_PAUSE_MS);
    };
    audio.onerror = () => {
      timerRef.current = window.setTimeout(advanceOrFinish, step.fallbackMs);
    };
    audio.play().catch(() => {
      timerRef.current = window.setTimeout(advanceOrFinish, step.fallbackMs);
    });
  }, [active, playing, narrated, stepIdx, clearAudioAndTimer, advanceOrFinish]);

  const handleBegin = () => {
    setActive(true);
    setStepIdx(0);
    setNarrated(true);
    setPlaying(true);
  };

  const handleStop = () => {
    clearAudioAndTimer();
    releasePlayback("vault-diagram-tour");
    setPlaying(false);
    setNarrated(false);
    setActive(false);
  };

  const handlePrevious = () => {
    clearAudioAndTimer();
    setPlaying(false);
    setNarrated(false);
    setActive(true);
    setStepIdx((i) => Math.max(0, i - 1));
  };

  const handleNext = () => {
    clearAudioAndTimer();
    setPlaying(false);
    setNarrated(false);
    setActive(true);
    setStepIdx((i) => Math.min(VAULT_TOUR_STEPS.length - 1, i + 1));
  };

  const handleToggle = () => {
    if (!active) {
      handleBegin();
      return;
    }
    if (playing) {
      clearAudioAndTimer();
      setPlaying(false);
    } else {
      setNarrated(true);
      setPlaying(true);
    }
  };

  const handleReplay = () => {
    clearAudioAndTimer();
    setActive(true);
    setStepIdx(0);
    setNarrated(true);
    setPlaying(true);
  };

  const currentStep = active ? VAULT_TOUR_STEPS[stepIdx] ?? null : null;

  return (
    <div className="mt-8">
      <div className="flex flex-col items-start gap-3 border-y border-line-200 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        {!active ? (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleBegin}
              className="btn-tour btn-tour-pulse inline-flex items-center gap-2.5 px-6 py-3 text-[13px]"
            >
              <VideoPlayIcon className="h-4 w-4" pulsing />
              Begin the tour
            </button>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-500">
              7-step narrated walkthrough · ~3 min
            </span>
          </div>
        ) : (
          <PlaybackStrip
            playing={playing}
            reduced={reduced}
            first={stepIdx === 0}
            last={stepIdx === VAULT_TOUR_STEPS.length - 1}
            progress={`Step ${stepIdx + 1} of ${VAULT_TOUR_STEPS.length}`}
            onPrevious={handlePrevious}
            onNext={handleNext}
            onReplay={handleReplay}
            onToggle={handleToggle}
            narrated={narrated}
            narrationLabel={playing ? "Narrating" : "Paused"}
            onBeginNarration={handleBegin}
            onStopNarration={handleStop}
          />
        )}

        {active && currentStep && (
          <div className="min-w-0 flex-1 text-left sm:text-right">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold-500">
              Step {stepIdx + 1} of {VAULT_TOUR_STEPS.length} · {currentStep.title}
            </span>
            <p className="mt-0.5 text-[13.5px] leading-snug text-ink-800">{currentStep.caption}</p>
          </div>
        )}
      </div>

      <MobileVaultDiagram activeStep={currentStep?.id ?? null} steps={VAULT_TOUR_STEPS} />
      <div className="mt-6 hidden overflow-x-auto lg:block">
        <SovereignVaultDiagram
          activeStep={currentStep?.id ?? null}
          className="mx-auto min-w-[760px] max-w-[1200px]"
        />
      </div>
    </div>
  );
}