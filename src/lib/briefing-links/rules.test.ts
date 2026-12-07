import { describe, expect, it } from "vitest";
import {
  BRIEFING_LINK_TTL_HOURS,
  BRIEFING_LINK_TTL_MS,
  evaluateBriefingLink,
  getBriefingLinkStatus,
  isValidBriefingTokenFormat,
  parseProposalSlot,
  resolveBriefingExpiry,
  validateTtlHours,
} from "./rules";

describe("briefing link 72-hour expiry and revocation rules", () => {
  const createdMs = Date.parse("2026-12-06T12:00:00.000Z");
  const expiresAt = new Date(createdMs + BRIEFING_LINK_TTL_MS).toISOString();

  it("uses a fixed 72-hour lifetime", () => {
    expect(BRIEFING_LINK_TTL_HOURS).toBe(72);
    expect(BRIEFING_LINK_TTL_MS).toBe(72 * 60 * 60 * 1000);
  });

  it("allows an active link before 72 hours", () => {
    const at71h59m = createdMs + BRIEFING_LINK_TTL_MS - 60_000;
    expect(evaluateBriefingLink({ expires_at: expiresAt, revoked_at: null }, at71h59m)).toEqual({
      ok: true,
      expiresAt,
    });
    expect(getBriefingLinkStatus({ expires_at: expiresAt, revoked_at: null }, at71h59m)).toBe(
      "active",
    );
  });

  it("refuses a link at and after 72 hours", () => {
    const at72h = createdMs + BRIEFING_LINK_TTL_MS;
    const after72h = at72h + 1000;
    expect(evaluateBriefingLink({ expires_at: expiresAt, revoked_at: null }, at72h)).toEqual({
      ok: false,
      reason: "expired",
    });
    expect(evaluateBriefingLink({ expires_at: expiresAt, revoked_at: null }, after72h)).toEqual({
      ok: false,
      reason: "expired",
    });
    expect(getBriefingLinkStatus({ expires_at: expiresAt, revoked_at: null }, at72h)).toBe(
      "expired",
    );
  });

  it("refuses a revoked link even before 72 hours", () => {
    const at1h = createdMs + 3_600_000;
    const revokedAt = new Date(createdMs + 1_800_000).toISOString();
    expect(evaluateBriefingLink({ expires_at: expiresAt, revoked_at: revokedAt }, at1h)).toEqual({
      ok: false,
      reason: "revoked",
    });
    expect(getBriefingLinkStatus({ expires_at: expiresAt, revoked_at: revokedAt }, at1h)).toBe(
      "revoked",
    );
  });

  it("refuses an unknown token row", () => {
    expect(evaluateBriefingLink(null, createdMs)).toEqual({ ok: false, reason: "invalid" });
  });

  it("validates short-link codes and legacy hex tokens", () => {
    expect(isValidBriefingTokenFormat("k7m9p2x4q8")).toBe(true);
    expect(isValidBriefingTokenFormat("a".repeat(64))).toBe(true);
    expect(isValidBriefingTokenFormat("short")).toBe(false);
    expect(isValidBriefingTokenFormat("not-valid!")).toBe(false);
  });

  it("accepts proposal slots 1 through 5 and rejects out-of-range values", () => {
    expect(parseProposalSlot(1)).toBe(1);
    expect(parseProposalSlot("5")).toBe(5);
    expect(() => parseProposalSlot(0)).toThrow();
    expect(() => parseProposalSlot(6)).toThrow();
    expect(() => parseProposalSlot("abc")).toThrow();
  });

  it("validates per-proposal TTL range (1h to 30 days) and custom expiry dates", () => {
    expect(validateTtlHours(24)).toBe(24);
    expect(validateTtlHours(168)).toBe(168);
    expect(validateTtlHours(720)).toBe(720);
    expect(() => validateTtlHours(0)).toThrow();
    expect(() => validateTtlHours(721)).toThrow();

    const exp24 = resolveBriefingExpiry({ ttlHours: 24 }, createdMs);
    expect(Date.parse(exp24)).toBe(createdMs + 24 * 60 * 60 * 1000);

    const customIso = new Date(createdMs + 48 * 60 * 60 * 1000).toISOString();
    expect(resolveBriefingExpiry({ customExpiresAt: customIso }, createdMs)).toBe(customIso);
    expect(() =>
      resolveBriefingExpiry({ customExpiresAt: new Date(createdMs - 1000).toISOString() }, createdMs),
    ).toThrow();
    expect(() =>
      resolveBriefingExpiry(
        { customExpiresAt: new Date(createdMs + 31 * 24 * 60 * 60 * 1000).toISOString() },
        createdMs,
      ),
    ).toThrow();
  });
});
describe("briefing link question limit", () => {
  it("allows questions only while the link is under its limit", async () => {
    const { hasBriefingAsksLeft } = await import("./rules");
    expect(hasBriefingAsksLeft(0, 50)).toBe(true);
    expect(hasBriefingAsksLeft(49, 50)).toBe(true);
    expect(hasBriefingAsksLeft(50, 50)).toBe(false);
    expect(hasBriefingAsksLeft(51, 50)).toBe(false);
  });

  it("tells an expired or revoked visitor what happened in plain words", async () => {
    const { briefingAccessDeniedMessage, briefingAskLimitMessage } = await import("./rules");
    expect(briefingAccessDeniedMessage("expired")).toContain("has expired");
    expect(briefingAccessDeniedMessage("revoked")).toContain("no longer active");
    expect(briefingAskLimitMessage(50)).toContain("50-question limit");
  });
});
