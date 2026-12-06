import { useSession } from "@tanstack/react-start/server";
import { evaluateBriefingLink } from "./rules";

export type BriefingViewerSession = {
  linkId?: string;
  expiresAt?: string;
};

export function generateBriefingToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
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

export async function hasValidBriefingViewerPass(): Promise<boolean> {
  try {
    const session = await useSession<BriefingViewerSession>(briefingPassConfig());
    const { linkId, expiresAt } = session.data;
    if (!linkId || !expiresAt) return false;
    if (Date.now() >= Date.parse(expiresAt)) return false;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin
      .from("briefing_links")
      .select("expires_at,revoked_at")
      .eq("id", linkId)
      .maybeSingle();

    return evaluateBriefingLink(row).ok;
  } catch {
    return false;
  }
}