// Browser-only audio cues for the Chief of Staff confirmation gate: a short
// beep and the recorded spoken prompt. Both register with the single-audio rule.
import { claimPlayback, releasePlayback } from "@/lib/media/now-playing";

const OWNER = "chief-of-staff-cue";
let current: HTMLAudioElement | null = null;

export function stopCue(): void {
  if (current) {
    current.pause();
    current = null;
  }
  releasePlayback(OWNER);
}

/** Two-tone attention beep (about a third of a second). Resolves when it ends. */
export function playBeep(): Promise<void> {
  return new Promise((resolve) => {
    try {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return resolve();
      const ctx = new Ctx();
      const gain = ctx.createGain();
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1175, now + 0.14);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.34);
      osc.onended = () => {
        void ctx.close().catch(() => {});
        resolve();
      };
    } catch {
      resolve();
    }
  });
}

/** Play a recorded prompt. Resolves false when the browser blocks playback. */
export async function playSpoken(url: string): Promise<boolean> {
  stopCue();
  const audio = new Audio(url);
  current = audio;
  claimPlayback(OWNER, () => {
    audio.pause();
    if (current === audio) current = null;
  });
  audio.onended = () => {
    if (current === audio) current = null;
    releasePlayback(OWNER);
  };
  try {
    await audio.play();
    return true;
  } catch {
    stopCue();
    return false;
  }
}
