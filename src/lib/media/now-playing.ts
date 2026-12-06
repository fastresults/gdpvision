/**
 * Global single-active-audio coordinator.
 *
 * Ensures only one sound-producing player (DOM <video>/<audio> or programmatic
 * `new Audio()` narration) plays at a time across the entire application.
 * Muted elements (e.g. silent background loops) are ignored.
 */

type Owner = {
  id: string;
  stop: () => void;
};

let currentOwner: Owner | null = null;

/**
 * Claim exclusive playback for `id`. If another player currently owns
 * playback, its `stop` callback is invoked synchronously before switching.
 * Returns a release function that clears ownership only if `id` is still active.
 */
export function claimPlayback(id: string, stop: () => void): () => void {
  const prev = currentOwner;
  if (prev && prev.id !== id) {
    currentOwner = { id, stop };
    try {
      prev.stop();
    } catch {
      // Never let a stale player's stop() block the new player.
    }
  } else {
    currentOwner = { id, stop };
  }
  return () => releasePlayback(id);
}

/**
 * Release ownership if `id` is the current owner. No-op otherwise.
 */
export function releasePlayback(id: string): void {
  if (currentOwner?.id === id) {
    currentOwner = null;
  }
}

/**
 * Reset coordinator state (primarily for tests).
 */
export function resetPlaybackCoordinator(): void {
  currentOwner = null;
}

const elementIds = new WeakMap<HTMLMediaElement, string>();
let nextElementSeq = 1;

function getElementId(el: HTMLMediaElement): string {
  let id = elementIds.get(el);
  if (!id) {
    id = `dom-media-${nextElementSeq++}`;
    elementIds.set(el, id);
  }
  return id;
}

function isAudible(el: HTMLMediaElement): boolean {
  return !el.muted && el.volume > 0;
}

/**
 * Install capture-phase listeners on `document` so any unmuted <audio>/<video>
 * element automatically coordinates with both other DOM media elements and
 * programmatic `new Audio()` players registered via `claimPlayback`.
 */
export function installMediaPlayGuard(): () => void {
  if (typeof document === "undefined") return () => {};

  const onPlay = (event: Event) => {
    const target = event.target;
    if (!(target instanceof HTMLMediaElement)) return;
    if (!isAudible(target)) return;

    const id = getElementId(target);
    claimPlayback(id, () => {
      if (!target.paused) target.pause();
    });

    document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((el) => {
      if (el !== target && !el.paused && isAudible(el)) {
        el.pause();
      }
    });
  };

  const onPauseOrEnded = (event: Event) => {
    const target = event.target;
    if (!(target instanceof HTMLMediaElement)) return;
    const id = elementIds.get(target);
    if (id) releasePlayback(id);
  };

  document.addEventListener("play", onPlay, true);
  document.addEventListener("pause", onPauseOrEnded, true);
  document.addEventListener("ended", onPauseOrEnded, true);

  return () => {
    document.removeEventListener("play", onPlay, true);
    document.removeEventListener("pause", onPauseOrEnded, true);
    document.removeEventListener("ended", onPauseOrEnded, true);
  };
}