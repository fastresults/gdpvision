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

// One lasting player each for her voice and the bell. Some browsers (Safari, iOS) only let a
// sound start by itself on a player the user has already started once, and her reply arrives
// long after the key press that asked for it; `primeSound` makes that first start during the press.
let voiceEl: HTMLAudioElement | null = null;
let bellEl: HTMLAudioElement | null = null;
let primed = false;
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

function players(): { voice: HTMLAudioElement; bell: HTMLAudioElement } {
  voiceEl ??= new Audio();
  if (!bellEl) {
    bellEl = new Audio(bell.url);
    bellEl.preload = "auto";
    bellEl.volume = 0.9;
  }
  return { voice: voiceEl, bell: bellEl };
}

/** Call from a click or key press: unlocks her voice and the bell so later replies can be heard without another press. */
export function primeSound(): void {
  if (primed || typeof window === "undefined") return;
  primed = true;
  try {
    const { voice, bell: ring } = players();
    if (!playing) {
      voice.src = SILENCE;
      void voice.play().then(() => voice.pause()).catch(() => { primed = false; });
    }
    ring.muted = true;
    void ring
      .play()
      .then(() => {
        ring.pause();
        ring.currentTime = 0;
      })
      .catch(() => { primed = false; })
      .finally(() => { ring.muted = false; });
  } catch {
    primed = false;
  }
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
      const { bell: ring } = players();
      ring.muted = false;
      ring.currentTime = 0;
      ring.onended = finish;
      ring.onerror = () => void playBeep().then(finish);
      window.setTimeout(finish, 1100);
      ring.play().catch(() => void playBeep().then(finish));
    } catch {
      void playBeep().then(finish);
    }
  });
}

const OWNER = "chief-of-staff-cue";
/** Counts her spoken lines, so an ended or stopped line never acts for a newer one. */
let line = 0;
let playing = false;
let waiters: Array<() => void> = [];
function quiet(): void {
  playing = false;
  const ws = waiters;
  waiters = [];
  for (const w of ws) w();
}

/** Resolves once she is not speaking: at once when silent, otherwise when her line ends or is stopped. */
export function whenQuiet(): Promise<void> {
  return playing ? new Promise((resolve) => waiters.push(resolve)) : Promise.resolve();
}

export function stopCue(): void {
  line += 1;
  if (playing && voiceEl) voiceEl.pause();
  quiet();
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
  const { voice } = players();
  const mine = ++line;
  playing = true;
  claimPlayback(OWNER, () => {
    if (line !== mine) return;
    voice.pause();
    quiet();
  });
  voice.onended = () => {
    if (line !== mine) return;
    quiet();
    releasePlayback(OWNER);
    onEnded?.();
  };
  voice.src = url;
  try {
    await voice.play();
    return true;
  } catch {
    // Stopped on purpose (a newer line, or the user moved on) is not a refusal by the browser.
    if (line !== mine) return true;
    stopCue();
    return false;
  }
}
