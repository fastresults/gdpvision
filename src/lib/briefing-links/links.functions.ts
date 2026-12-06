// @domain briefing-links
// @tables briefing_links, briefing_proposals
// @ui src/routes/_authenticated/admin/proposals.tsx; src/routes/_authenticated/admin/briefing-links.tsx; src/routes/b.$token.tsx
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  evaluateBriefingLink,
  isValidBriefingTokenFormat,
  parseProposalSlot,
  resolveBriefingExpiry,
  validateTtlHours,
  type BriefingLinkDenyReason,
  type ProposalSlot,
} from "./rules";

export type BriefingProposalRow = {
  slot: ProposalSlot;
  label: string;
  client_name: string;
  link_ttl_hours: number;
  updated_at: string;
};

export type BriefingLinkRow = {
  id: string;
  proposal_slot: ProposalSlot;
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
  | { ok: true; clientLabel: string; expiresAt: string; proposalSlot: ProposalSlot }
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

export const listBriefingProposals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<BriefingProposalRow[]> => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("briefing_proposals")
      .select("slot,label,client_name,link_ttl_hours,updated_at")
      .order("slot", { ascending: true });
    if (error) throw error;
    return (data ?? []).map((r) => ({
      ...r,
      slot: parseProposalSlot(r.slot, 1),
    })) as BriefingProposalRow[];
  });

export const updateBriefingProposal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      slot: number;
      label?: string;
      clientName?: string;
      linkTtlHours?: number;
    }) => {
      const slot = parseProposalSlot(input?.slot);
      const label =
        input?.label !== undefined ? String(input.label).trim().slice(0, 80) : undefined;
      const clientName =
        input?.clientName !== undefined ? String(input.clientName).trim().slice(0, 140) : undefined;
      const linkTtlHours =
        input?.linkTtlHours !== undefined ? validateTtlHours(input.linkTtlHours) : undefined;
      return { slot, label, clientName, linkTtlHours };
    },
  )
  .handler(async ({ data, context }): Promise<BriefingProposalRow> => {
    await assertSuperAdmin(context.supabase, context.userId);
    const patch: {
      label?: string;
      client_name?: string;
      link_ttl_hours?: number;
      updated_by: string;
      updated_at: string;
    } = {
      updated_by: context.userId,
      updated_at: new Date().toISOString(),
    };
    if (data.label !== undefined && data.label.length > 0) patch.label = data.label;
    if (data.clientName !== undefined) patch.client_name = data.clientName;
    if (data.linkTtlHours !== undefined) patch.link_ttl_hours = data.linkTtlHours;

    const { data: row, error } = await context.supabase
      .from("briefing_proposals")
      .update(patch)
      .eq("slot", data.slot)
      .select("slot,label,client_name,link_ttl_hours,updated_at")
      .single();
    if (error || !row) throw error ?? new Error("Failed to update proposal");
    return { ...row, slot: parseProposalSlot(row.slot, 1) } as BriefingProposalRow;
  });

export const listBriefingLinks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<BriefingLinkRow[]> => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("briefing_links")
      .select(
        "id,proposal_slot,client_label,created_by,created_by_email,created_at,expires_at,revoked_at,open_count,last_opened_at",
      )
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return (data ?? []).map((r) => ({
      ...r,
      proposal_slot: parseProposalSlot(r.proposal_slot, 1),
    })) as BriefingLinkRow[];
  });

export const createBriefingLink = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      proposalSlot?: number;
      clientLabel: string;
      ttlHours?: number;
      customExpiresAt?: string | null;
    }) => {
      const proposalSlot = parseProposalSlot(input?.proposalSlot, 1);
      const clientLabel = String(input?.clientLabel ?? "").trim().slice(0, 140);
      if (!clientLabel) throw new Error("Client name is required");
      return {
        proposalSlot,
        clientLabel,
        ttlHours: input?.ttlHours,
        customExpiresAt: input?.customExpiresAt ?? null,
      };
    },
  )
  .handler(async ({ data, context }): Promise<CreatedBriefingLink> => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { generateBriefingToken, hashBriefingToken } = await import("./session.server");
    const token = generateBriefingToken();
    const tokenHash = await hashBriefingToken(token);

    let ttlHours = data.ttlHours;
    if (ttlHours === undefined && !data.customExpiresAt) {
      const { data: proposal } = await context.supabase
        .from("briefing_proposals")
        .select("link_ttl_hours")
        .eq("slot", data.proposalSlot)
        .maybeSingle();
      ttlHours = proposal?.link_ttl_hours ?? 72;
    }
    const expiresAt = resolveBriefingExpiry({
      ttlHours,
      customExpiresAt: data.customExpiresAt,
    });
    const creatorEmail =
      typeof context.claims?.["email"] === "string" ? String(context.claims["email"]) : null;

    const { data: row, error } = await context.supabase
      .from("briefing_links")
      .insert({
        token_hash: tokenHash,
        proposal_slot: data.proposalSlot,
        client_label: data.clientLabel,
        created_by: context.userId,
        created_by_email: creatorEmail,
        expires_at: expiresAt,
      })
      .select(
        "id,proposal_slot,client_label,created_by,created_by_email,created_at,expires_at,revoked_at,open_count,last_opened_at",
      )
      .single();

    if (error || !row) throw error ?? new Error("Failed to create briefing link");
    return {
      ...(row as BriefingLinkRow),
      proposal_slot: parseProposalSlot(row.proposal_slot, 1),
      token,
    };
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
      .select("id,proposal_slot,client_label,expires_at,revoked_at,open_count")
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
      proposalSlot: parseProposalSlot(row.proposal_slot, 1),
    };
  });