import { useSession } from "@tanstack/react-start/server";
import { evaluateBriefingLink, parseProposalSlot, type ProposalSlot } from "./rules";

export type BriefingViewerSession = {
  linkId?: string;
  expiresAt?: string;
};

const SHORT_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
const SHORT_CODE_LENGTH = 10;

export function generateBriefingToken(): string {
  const bytes = new Uint8Array(SHORT_CODE_LENGTH);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => SHORT_ALPHABET[b % SHORT_ALPHABET.length]!).join("");
}

export async function hashBriefingToken(rawToken: string): Promise<string> {
  const encoded = new TextEncoder().encode(rawToken.trim().toLowerCase());
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function briefingPassConfig(maxAgeSec?: number) {
  return {
    password: process.env["SESSION_SECRET"]!,
    name: "gdpv-briefing-pass",
    ...(maxAgeSec && maxAgeSec > 0 ? { maxAge: maxAgeSec } : {}),
    cookie: {
      httpOnly: true,
      secure: true,
      sameSite: "none" as const,
      path: "/",
    },
  };
}

export async function setBriefingViewerPass(linkId: string, expiresAt: string): Promise<void> {
  const remainingSec = Math.max(1, Math.floor((Date.parse(expiresAt) - Date.now()) / 1000));
  const session = await useSession<BriefingViewerSession>(briefingPassConfig(remainingSec));
  await session.update({ linkId, expiresAt });
}

export async function getBriefingViewerPass(): Promise<{
  linkId: string;
  proposalSlot: ProposalSlot;
} | null> {
  try {
    const session = await useSession<BriefingViewerSession>(briefingPassConfig());
    const { linkId, expiresAt } = session.data;
    if (!linkId || !expiresAt) return null;
    if (Date.now() >= Date.parse(expiresAt)) return null;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin
      .from("briefing_links")
      .select("expires_at,revoked_at,proposal_slot")
      .eq("id", linkId)
      .maybeSingle();

    if (!evaluateBriefingLink(row).ok || !row) return null;
    return {
      linkId,
      proposalSlot: parseProposalSlot(row.proposal_slot, 1),
    };
  } catch {
    return null;
  }
}

export async function hasValidBriefingViewerPass(): Promise<boolean> {
  return Boolean(await getBriefingViewerPass());
}