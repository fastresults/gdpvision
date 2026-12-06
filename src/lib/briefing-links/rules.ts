export const BRIEFING_LINK_TTL_HOURS = 72;
export const BRIEFING_LINK_TTL_MS = BRIEFING_LINK_TTL_HOURS * 60 * 60 * 1000;

export type BriefingLinkStatus = "active" | "expired" | "revoked";
export type BriefingLinkDenyReason = "invalid" | "revoked" | "expired";

export type BriefingLinkCheckResult =
  | { ok: true; expiresAt: string }
  | { ok: false; reason: BriefingLinkDenyReason };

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