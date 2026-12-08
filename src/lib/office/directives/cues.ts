// Browser-only sound for the Chief of Staff: the bell that rings whenever the
// user is needed, and her spoken lines. Speech registers with the single-audio rule.
import bell from "@/assets/office/cos-bell.mp3.asset.json";
import { claimPlayback, releasePlayback } from "@/lib/media/now-playing";

const MUTE_KEY = "chief-of-staff-voice-muted";

/** Muting silences her voice only; the bell and the on-screen text always remain. */
export function isVoiceMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}
export function setVoiceMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    // Private browsing: the choice lasts for this page only.
  }
  if (muted) stopCue();
}

/** The attention bell. Resolves once it has rung enough for speech to follow. Falls back to a tone if the recording cannot play. */
export function playBell(): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    try {
      const audio = new Audio(bell.url);
      audio.volume = 0.9;
      audio.onended = finish;
      audio.onerror = () => void playBeep().then(finish);
      window.setTimeout(finish, 1100);
      audio.play().catch(() => void playBeep().then(finish));
    } catch {
      void playBeep().then(finish);
    }
  });
}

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

/**
 * Play a recorded prompt. Resolves false when the browser blocks playback.
 * `onEnded` fires only when the line was heard to its end (not when it was stopped or muted),
 * which is the moment the microphone may reopen for a reply.
 */
export async function playSpoken(url: string, onEnded?: () => void): Promise<boolean> {
  stopCue();
  if (isVoiceMuted()) return true;
  const audio = new Audio(url);
  current = audio;
  claimPlayback(OWNER, () => {
    audio.pause();
    if (current === audio) current = null;
  });
  audio.onended = () => {
    const wasCurrent = current === audio;
    if (wasCurrent) current = null;
    releasePlayback(OWNER);
    if (wasCurrent) onEnded?.();
  };
  try {
    await audio.play();
    return true;
  } catch {
    stopCue();
    return false;
  }
}
