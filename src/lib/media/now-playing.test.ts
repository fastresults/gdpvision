import { afterEach, describe, expect, it, vi } from "vitest";
import {
  claimPlayback,
  releasePlayback,
  resetPlaybackCoordinator,
} from "./now-playing";

describe("now-playing coordinator", () => {
  afterEach(() => {
    resetPlaybackCoordinator();
  });

  it("stops the previous player when a different player claims playback", () => {
    const stopA = vi.fn();
    const stopB = vi.fn();

    claimPlayback("player-a", stopA);
    expect(stopA).not.toHaveBeenCalled();

    claimPlayback("player-b", stopB);
    expect(stopA).toHaveBeenCalledTimes(1);
    expect(stopB).not.toHaveBeenCalled();
  });

  it("does not stop itself when the same player re-claims playback", () => {
    const stopA = vi.fn();
    claimPlayback("player-a", stopA);
    claimPlayback("player-a", stopA);
    expect(stopA).not.toHaveBeenCalled();
  });

  it("ignores release calls from a non-owner", () => {
    const stopA = vi.fn();
    const stopB = vi.fn();
    const stopC = vi.fn();

    const releaseA = claimPlayback("player-a", stopA);
    claimPlayback("player-b", stopB);

    // Stale release from A must not clear B's ownership
    releaseA();

    claimPlayback("player-c", stopC);
    expect(stopB).toHaveBeenCalledTimes(1);
  });

  it("does not call stop after the current owner releases", () => {
    const stopA = vi.fn();
    const stopB = vi.fn();

    claimPlayback("player-a", stopA);
    releasePlayback("player-a");

    claimPlayback("player-b", stopB);
    expect(stopA).not.toHaveBeenCalled();
  });
});