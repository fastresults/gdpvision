// Small MediaRecorder wrapper for press-to-record voice input.
// Returns base64 audio + mime on stop; caller forwards to STT server fn.

import { useCallback, useEffect, useRef, useState } from "react";

type State = "idle" | "recording" | "processing" | "error";

export type RecordedClip = { base64: string; mime: string; sizeBytes: number };

/**
 * Hands-free listening: the recording ends itself. `onStop("spoke")` fires once
 * the speaker has been quiet for `silenceMs` after speaking (or at `maxMs`);
 * `onStop("silent")` fires when nothing was said within `noSpeechMs`.
 */
export type AutoStop = {
  silenceMs: number;
  maxMs: number;
  noSpeechMs: number;
  onStop: (reason: "spoke" | "silent") => void;
};

/** Level above which the microphone is hearing speech rather than room noise. */
const SPEECH_LEVEL = 0.1;

function pickMime(): string {
  if (typeof MediaRecorder === "undefined") return "audio/webm";
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/mpeg"];
  for (const m of candidates) {
    if (MediaRecorder.isTypeSupported?.(m)) return m;
  }
  return "audio/webm";
}

async function blobToBase64(blob: Blob): Promise<string> {
  const buf = await blob.arrayBuffer();
  let binary = "";
  const bytes = new Uint8Array(buf);
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function useVoiceRecorder() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const resolveRef = useRef<((c: RecordedClip | null) => void) | null>(null);

  const cleanup = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
    }
    audioCtxRef.current = null;
    recorderRef.current = null;
    setLevel(0);
  }, []);

  useEffect(() => () => cleanup(), [cleanup]);

  const start = useCallback(async (autoStop?: AutoStop) => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Level meter
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      const began = performance.now();
      let lastSpeech = 0;
      let lastDrawn = 0;
      // Room noise (a fan, an air conditioner) is learned as the quietest steady level heard,
      // so a noisy room still lets her notice when the speaker stops.
      let smooth = 0;
      let floor = Number.POSITIVE_INFINITY;
      let ended = false;
      const tick = () => {
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        const level = Math.min(1, Math.sqrt(sum / buf.length) * 3);
        // The meter moves about ten times a second; redrawing on every frame would stall the page around it.
        const at = performance.now();
        if (at - lastDrawn >= 100) {
          lastDrawn = at;
          setLevel(level);
        }
        if (autoStop && !ended) {
          const now = performance.now();
          smooth = smooth * 0.85 + level * 0.15;
          if (now - began > 250) floor = Math.min(floor, smooth);
          const threshold = Math.max(SPEECH_LEVEL, Number.isFinite(floor) ? floor * 2.2 + 0.03 : SPEECH_LEVEL);
          if (level >= threshold) lastSpeech = now;
          const reason =
            lastSpeech > 0 && (now - lastSpeech >= autoStop.silenceMs || now - began >= autoStop.maxMs)
              ? "spoke"
              : lastSpeech === 0 && now - began >= autoStop.noSpeechMs
                ? "silent"
                : null;
          if (reason) {
            ended = true;
            autoStop.onStop(reason);
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();

      const mime = pickMime();
      const rec = new MediaRecorder(stream, { mimeType: mime });
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: mime });
        cleanup();
        if (blob.size < 2048) {
          setState("error");
          setError("Recording too short — try again.");
          resolveRef.current?.(null);
          resolveRef.current = null;
          return;
        }
        setState("processing");
        try {
          const base64 = await blobToBase64(blob);
          resolveRef.current?.({ base64, mime, sizeBytes: blob.size });
        } catch {
          resolveRef.current?.(null);
        } finally {
          resolveRef.current = null;
          setState("idle");
        }
      };
      recorderRef.current = rec;
      rec.start();
      setState("recording");
    } catch (err) {
      setState("error");
      setError((err as Error).message || "Microphone access denied.");
      cleanup();
    }
  }, [cleanup]);

  const stop = useCallback((): Promise<RecordedClip | null> => {
    return new Promise((resolve) => {
      if (!recorderRef.current || recorderRef.current.state === "inactive") {
        resolve(null);
        return;
      }
      resolveRef.current = resolve;
      recorderRef.current.stop();
    });
  }, []);

  const cancel = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    cleanup();
    setState("idle");
    resolveRef.current?.(null);
    resolveRef.current = null;
  }, [cleanup]);

  return { state, error, level, start, stop, cancel };
}
