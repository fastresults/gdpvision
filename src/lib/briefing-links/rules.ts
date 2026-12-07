export const BRIEFING_LINK_TTL_HOURS = 72;
export const BRIEFING_LINK_TTL_MS = BRIEFING_LINK_TTL_HOURS * 60 * 60 * 1000;
export const MIN_BRIEFING_LINK_TTL_HOURS = 1;
export const MAX_BRIEFING_LINK_TTL_HOURS = 720; // 30 days
export const PROPOSAL_SLOTS = [1, 2, 3, 4, 5] as const;
export type ProposalSlot = (typeof PROPOSAL_SLOTS)[number];

export const TTL_PRESET_HOURS = [24, 48, 72, 168] as const;

export type BriefingLinkStatus = "active" | "expired" | "revoked";
export type BriefingLinkDenyReason = "invalid" | "revoked" | "expired";

export type BriefingLinkCheckResult =
  | { ok: true; expiresAt: string }
  | { ok: false; reason: BriefingLinkDenyReason };

export function isValidProposalSlot(raw: unknown): raw is ProposalSlot {
  const n = typeof raw === "number" ? raw : Number(raw);
  return Number.isInteger(n) && n >= 1 && n <= 5;
}

export function parseProposalSlot(raw: unknown, fallback?: ProposalSlot): ProposalSlot {
  if ((raw === undefined || raw === null || raw === "") && fallback !== undefined) {
    return fallback;
  }
  const n = typeof raw === "number" ? raw : Number(raw);
  if (Number.isInteger(n) && n >= 1 && n <= 5) {
    return n as ProposalSlot;
  }
  throw new Error("Proposal slot must be between 1 and 5");
}

export function validateTtlHours(raw: unknown): number {
  const n = typeof raw === "number" ? raw : Number(raw);
  if (
    !Number.isInteger(n) ||
    n < MIN_BRIEFING_LINK_TTL_HOURS ||
    n > MAX_BRIEFING_LINK_TTL_HOURS
  ) {
    throw new Error(
      `Link duration must be between ${MIN_BRIEFING_LINK_TTL_HOURS} hour and 30 days`,
    );
  }
  return n;
}

export function resolveBriefingExpiry(
  options: {
    ttlHours?: number;
    customExpiresAt?: string | null;
  },
  nowMs: number = Date.now(),
): string {
  const custom = options.customExpiresAt?.trim();
  if (custom) {
    const parsed = Date.parse(custom);
    if (!Number.isFinite(parsed)) {
      throw new Error("Invalid custom expiry date");
    }
    const maxMs = nowMs + MAX_BRIEFING_LINK_TTL_HOURS * 60 * 60 * 1000;
    if (parsed <= nowMs + 60_000) {
      throw new Error("Custom expiry must be in the future");
    }
    if (parsed > maxMs) {
      throw new Error("Custom expiry cannot be more than 30 days ahead");
    }
    return new Date(parsed).toISOString();
  }
  const hours = validateTtlHours(options.ttlHours ?? BRIEFING_LINK_TTL_HOURS);
  return new Date(nowMs + hours * 60 * 60 * 1000).toISOString();
}

export function formatTtlLabel(hours: number): string {
  if (hours % 24 === 0 && hours >= 168) {
    const days = hours / 24;
    return `${days} days`;
  }
  return hours === 1 ? "1 hour" : `${hours} hours`;
}

export function isValidBriefingTokenFormat(token: string): boolean {
  const trimmed = token.trim();
  return (
    /^[23456789abcdefghjkmnpqrstuvwxyz]{8,16}$/i.test(trimmed) ||
    /^[a-f0-9]{32,128}$/i.test(trimmed)
  );
}

export function evaluateBriefingLink(
  row: { expires_at: string; revoked_at: string | null } | null,
  nowMs: number = Date.now(),
): BriefingLinkCheckResult {
  if (!row) return { ok: false, reason: "invalid" };
  if (row.revoked_at) return { ok: false, reason: "revoked" };
  const expiresMs = Date.parse(row.expires_at);
  if (!Number.isFinite(expiresMs) || nowMs >= expiresMs) {
    return { ok: false, reason: "expired" };
  }
  return { ok: true, expiresAt: row.expires_at };
}

export function getBriefingLinkStatus(
  row: { expires_at: string; revoked_at: string | null },
  nowMs: number = Date.now(),
): BriefingLinkStatus {
  if (row.revoked_at) return "revoked";
  const expiresMs = Date.parse(row.expires_at);
  if (!Number.isFinite(expiresMs) || nowMs >= expiresMs) return "expired";
  return "active";
}

export function formatRemainingTime(expiresAt: string, nowMs: number = Date.now()): string {
  const diffMs = Date.parse(expiresAt) - nowMs;
  if (!Number.isFinite(diffMs) || diffMs <= 0) return "Expired";
  const totalMinutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    const remHours = hours % 24;
    return `${days}d ${remHours}h left`;
  }
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${Math.max(1, minutes)}m left`;
}

/** A link may ask (or draft) only while it is under its question limit. */
export function hasBriefingAsksLeft(used: number, limit: number): boolean {
  return Number.isFinite(used) && Number.isFinite(limit) && used < limit;
}

/** Plain-language reason shown to a visitor whose link no longer grants access. */
export function briefingAccessDeniedMessage(reason: BriefingLinkDenyReason): string {
  if (reason === "expired") return "This briefing link has expired. Please ask your GDPVision contact for a new one.";
  if (reason === "revoked") return "This briefing link is no longer active. Please ask your GDPVision contact for a new one.";
  return "This page needs a valid briefing link. Please reopen the link you were sent.";
}

export function briefingAskLimitMessage(limit: number): string {
  return `This briefing link has reached its ${limit}-question limit. Please ask your GDPVision contact for a new one.`;
}
