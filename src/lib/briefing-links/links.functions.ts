// @domain briefing-links
// @tables briefing_links
// @ui src/routes/_authenticated/admin/briefing-links.tsx; src/routes/b.$token.tsx
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  BRIEFING_LINK_TTL_MS,
  evaluateBriefingLink,
  isValidBriefingTokenFormat,
  type BriefingLinkDenyReason,
} from "./rules";

export type BriefingLinkRow = {
  id: string;
  client_label: string;
  created_by: string;
  created_by_email: string | null;
  created_at: string;
  expires_at: string;
  revoked_at: string | null;
  open_count: number;
  last_opened_at: string | null;
};

export type CreatedBriefingLink = BriefingLinkRow & {
  token: string;
};

export type RedeemBriefingLinkResult =
  | { ok: true; clientLabel: string; expiresAt: string }
  | { ok: false; reason: BriefingLinkDenyReason };

async function assertSuperAdmin(supabase: any, userId: string) {
  const { data: isAdmin, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error || !isAdmin) {
    throw new Error("Forbidden: super-admin access required");
  }
}

export const listBriefingLinks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<BriefingLinkRow[]> => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("briefing_links")
      .select(
        "id,client_label,created_by,created_by_email,created_at,expires_at,revoked_at,open_count,last_opened_at",
      )
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return (data ?? []) as BriefingLinkRow[];
  });

export const createBriefingLink = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { clientLabel: string }) => {
    const clientLabel = String(input?.clientLabel ?? "").trim().slice(0, 140);
    if (!clientLabel) throw new Error("Client name is required");
    return { clientLabel };
  })
  .handler(async ({ data, context }): Promise<CreatedBriefingLink> => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { generateBriefingToken, hashBriefingToken } = await import("./session.server");
    const token = generateBriefingToken();
    const tokenHash = await hashBriefingToken(token);
    const expiresAt = new Date(Date.now() + BRIEFING_LINK_TTL_MS).toISOString();
    const creatorEmail =
      typeof context.claims?.["email"] === "string" ? String(context.claims["email"]) : null;

    const { data: row, error } = await context.supabase
      .from("briefing_links")
      .insert({
        token_hash: tokenHash,
        client_label: data.clientLabel,
        created_by: context.userId,
        created_by_email: creatorEmail,
        expires_at: expiresAt,
      })
      .select(
        "id,client_label,created_by,created_by_email,created_at,expires_at,revoked_at,open_count,last_opened_at",
      )
      .single();

    if (error || !row) throw error ?? new Error("Failed to create briefing link");
    return { ...(row as BriefingLinkRow), token };
  });

export const revokeBriefingLink = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => {
    const id = String(input?.id ?? "").trim();
    if (!id) throw new Error("Link id is required");
    return { id };
  })
  .handler(async ({ data, context }): Promise<{ ok: true }> => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("briefing_links")
      .update({ revoked_at: new Date().toISOString() })
      .eq("id", data.id)
      .is("revoked_at", null);
    if (error) throw error;
    return { ok: true };
  });

export const redeemBriefingLink = createServerFn({ method: "GET" })
  .inputValidator((input: { token: string }) => ({
    token: String(input?.token ?? "").trim().slice(0, 140),
  }))
  .handler(async ({ data }): Promise<RedeemBriefingLinkResult> => {
    if (!isValidBriefingTokenFormat(data.token)) {
      return { ok: false, reason: "invalid" };
    }

    const { hashBriefingToken, setBriefingViewerPass } = await import("./session.server");
    const tokenHash = await hashBriefingToken(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: row } = await supabaseAdmin
      .from("briefing_links")
      .select("id,client_label,expires_at,revoked_at,open_count")
      .eq("token_hash", tokenHash)
      .maybeSingle();

    const check = evaluateBriefingLink(row);
    if (!check.ok || !row) {
      return { ok: false, reason: check.ok ? "invalid" : check.reason };
    }

    await Promise.all([
      setBriefingViewerPass(row.id, row.expires_at),
      supabaseAdmin
        .from("briefing_links")
        .update({
          open_count: (row.open_count ?? 0) + 1,
          last_opened_at: new Date().toISOString(),
        })
        .eq("id", row.id),
    ]);

    return {
      ok: true,
      clientLabel: row.client_label,
      expiresAt: row.expires_at,
    };
  });