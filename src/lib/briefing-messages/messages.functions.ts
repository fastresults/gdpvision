// @domain briefing-messages
// @tables briefing_proposal_messages
// @ui src/components/present/PersonalMessageStep.tsx; src/components/admin/ProposalPeoplePanel.tsx; src/routes/_authenticated/admin/proposals.tsx
import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { parseProposalSlot, PROPOSAL_SLOTS, type ProposalSlot } from "@/lib/briefing-links/rules";

export type BriefingMessageSlotKey = "recipient" | "admin";

export type BriefingMessageSlot = {
  slot: BriefingMessageSlotKey;
  displayName: string;
  roleTitle: string;
  photoUrl: string | null;
  audioUrl: string | null;
  audioMime: string | null;
  transcriptRaw: string;
  transcriptFinal: string;
  updatedAt: string | null;
};

export type BriefingMessagesPayload = {
  authorized: boolean;
  isAdmin: boolean;
  proposalSlot: ProposalSlot;
  slots: Record<BriefingMessageSlotKey, BriefingMessageSlot>;
};

export type BriefingPersonSummary = {
  displayName: string;
  roleTitle: string;
  photoUrl: string | null;
  hasPhoto: boolean;
  hasAudio: boolean;
  hasMessage: boolean;
};

export type ProposalPeopleSummary = {
  proposalSlot: ProposalSlot;
  recipient: BriefingPersonSummary;
  admin: BriefingPersonSummary;
};

const BUCKET = "briefing-media";
const SIGNED_URL_TTL_SEC = 60 * 60; // 1 hour

function emptySlot(slot: BriefingMessageSlotKey): BriefingMessageSlot {
  return {
    slot,
    displayName: "",
    roleTitle: "",
    photoUrl: null,
    audioUrl: null,
    audioMime: null,
    transcriptRaw: "",
    transcriptFinal: "",
    updatedAt: null,
  };
}

function parseSlot(value: unknown): BriefingMessageSlotKey {
  if (value === "recipient" || value === "admin") return value;
  throw new Error("Invalid slot: expected 'recipient' or 'admin'");
}

async function assertSuperAdmin(supabase: any, userId: string) {
  const { data: isAdmin, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error || !isAdmin) {
    throw new Error("Forbidden: super-admin access required");
  }
}

async function signPath(supabaseAdmin: any, path: string | null): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await supabaseAdmin.storage
    .from(BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL_SEC);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

async function hydrateSlot(
  supabaseAdmin: any,
  slot: BriefingMessageSlotKey,
  row: any | null,
): Promise<BriefingMessageSlot> {
  if (!row) return emptySlot(slot);
  const [photoUrl, audioUrl] = await Promise.all([
    signPath(supabaseAdmin, row.photo_path ?? null),
    signPath(supabaseAdmin, row.audio_path ?? null),
  ]);
  return {
    slot,
    displayName: row.display_name ?? "",
    roleTitle: row.role_title ?? "",
    photoUrl,
    audioUrl,
    audioMime: row.audio_mime ?? null,
    transcriptRaw: row.transcript_raw ?? "",
    transcriptFinal: row.transcript_final ?? "",
    updatedAt: row.updated_at ?? null,
  };
}

async function checkBearerAdmin(): Promise<boolean> {
  const authHeader = getRequestHeader("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) return false;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: userData, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !userData?.user) return false;
  const { data: isAdmin } = await supabaseAdmin.rpc("has_role", {
    _user_id: userData.user.id,
    _role: "admin",
  });
  return Boolean(isAdmin);
}

export const getBriefingMessages = createServerFn({ method: "GET" })
  .inputValidator((input?: { proposalSlot?: number }) => ({
    proposalSlot: parseProposalSlot(input?.proposalSlot, 1),
  }))
  .handler(async ({ data }): Promise<BriefingMessagesPayload> => {
    const proposalSlot = data.proposalSlot;
    const empty: BriefingMessagesPayload = {
      authorized: false,
      isAdmin: false,
      proposalSlot,
      slots: { recipient: emptySlot("recipient"), admin: emptySlot("admin") },
    };

    const { getBriefingViewerPass } = await import("@/lib/briefing-links/session.server");
    const [isAdmin, viewerPass] = await Promise.all([
      checkBearerAdmin(),
      getBriefingViewerPass(),
    ]);

    const passMatchesSlot = Boolean(viewerPass && viewerPass.proposalSlot === proposalSlot);
    if (!isAdmin && !passMatchesSlot) return empty;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows } = await supabaseAdmin
      .from("briefing_proposal_messages")
      .select(
        "slot,display_name,role_title,photo_path,audio_path,audio_mime,transcript_raw,transcript_final,updated_at",
      )
      .eq("proposal_slot", proposalSlot);

    const bySlot = new Map<string, any>();
    for (const r of rows ?? []) bySlot.set(r.slot, r);

    const [recipient, admin] = await Promise.all([
      hydrateSlot(supabaseAdmin, "recipient", bySlot.get("recipient") ?? null),
      hydrateSlot(supabaseAdmin, "admin", bySlot.get("admin") ?? null),
    ]);

    return { authorized: true, isAdmin, proposalSlot, slots: { recipient, admin } };
  });

export const uploadBriefingPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("FormData required");
    const proposalSlot = parseProposalSlot(data.get("proposalSlot"), 1);
    const slot = parseSlot(data.get("slot"));
    const file = data.get("file");
    if (!(file instanceof File)) throw new Error("Image file required");
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) throw new Error("Use a JPG, PNG, or WebP image");
    if (file.size > 10 * 1024 * 1024) throw new Error("Image must be under 10 MB");
    return { proposalSlot, slot, file };
  })
  .handler(async ({ data, context }): Promise<BriefingMessageSlot> => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const ext = data.file.type === "image/png" ? "png" : data.file.type === "image/webp" ? "webp" : "jpg";
    const path = `photos/p${data.proposalSlot}-${data.slot}-${Date.now()}.${ext}`;
    const bytes = new Uint8Array(await data.file.arrayBuffer());

    const { error: uploadErr } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(path, bytes, { contentType: data.file.type, upsert: true });
    if (uploadErr) throw uploadErr;

    const { data: row, error } = await supabaseAdmin
      .from("briefing_proposal_messages")
      .upsert(
        {
          proposal_slot: data.proposalSlot,
          slot: data.slot,
          photo_path: path,
          updated_by: context.userId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "proposal_slot,slot" },
      )
      .select()
      .single();
    if (error || !row) throw error ?? new Error("Failed to save photo");

    return hydrateSlot(supabaseAdmin, data.slot, row);
  });

export const uploadAndTranscribeBriefingAudio = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("FormData required");
    const proposalSlot = parseProposalSlot(data.get("proposalSlot"), 1);
    const slot = parseSlot(data.get("slot"));
    const file = data.get("file");
    if (!(file instanceof File)) throw new Error("Audio recording required");
    if (file.size > 25 * 1024 * 1024) throw new Error("Recording must be under 25 MB");
    return { proposalSlot, slot, file };
  })
  .handler(async ({ data, context }): Promise<BriefingMessageSlot> => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { transcribeAudio } = await import("@lovable.dev/ai-gateway");

    const rawMime = (data.file.type || "audio/webm").split(";")[0]!.trim();
    const ext = rawMime.includes("mp4")
      ? "m4a"
      : rawMime.includes("mpeg")
        ? "mp3"
        : rawMime.includes("ogg")
          ? "ogg"
          : rawMime.includes("wav")
            ? "wav"
            : "webm";
    const path = `audio/p${data.proposalSlot}-${data.slot}-${Date.now()}.${ext}`;
    const bytes = new Uint8Array(await data.file.arrayBuffer());

    const { error: uploadErr } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(path, bytes, { contentType: rawMime, upsert: true });
    if (uploadErr) throw uploadErr;

    const blob = new Blob([bytes], { type: rawMime });
    const transcription = await transcribeAudio({
      model: "openai/gpt-transcribe",
      file: blob,
      response_format: "json",
    });

    const rawText =
      typeof transcription === "string"
        ? transcription.trim()
        : String((transcription as { text?: string })?.text ?? "").trim();

    const { data: row, error } = await supabaseAdmin
      .from("briefing_proposal_messages")
      .upsert(
        {
          proposal_slot: data.proposalSlot,
          slot: data.slot,
          audio_path: path,
          audio_mime: rawMime,
          transcript_raw: rawText,
          transcript_final: rawText,
          updated_by: context.userId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "proposal_slot,slot" },
      )
      .select()
      .single();
    if (error || !row) throw error ?? new Error("Failed to save recording");

    return hydrateSlot(supabaseAdmin, data.slot, row);
  });

export const saveBriefingMessageText = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      proposalSlot?: number;
      slot: BriefingMessageSlotKey;
      displayName: string;
      roleTitle: string;
      transcriptFinal: string;
    }) => ({
      proposalSlot: parseProposalSlot(input?.proposalSlot, 1),
      slot: parseSlot(input?.slot),
      displayName: String(input?.displayName ?? "").trim().slice(0, 120),
      roleTitle: String(input?.roleTitle ?? "").trim().slice(0, 140),
      transcriptFinal: String(input?.transcriptFinal ?? "").trim().slice(0, 4000),
    }),
  )
  .handler(async ({ data, context }): Promise<BriefingMessageSlot> => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: row, error } = await supabaseAdmin
      .from("briefing_proposal_messages")
      .upsert(
        {
          proposal_slot: data.proposalSlot,
          slot: data.slot,
          display_name: data.displayName,
          role_title: data.roleTitle,
          transcript_final: data.transcriptFinal,
          updated_by: context.userId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "proposal_slot,slot" },
      )
      .select()
      .single();
    if (error || !row) throw error ?? new Error("Failed to save message");

    return hydrateSlot(supabaseAdmin, data.slot, row);
  });

export const enhanceBriefingTranscript = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { text: string; instruction?: string }) => {
    const text = String(input?.text ?? "").trim().slice(0, 4000);
    if (!text) throw new Error("Transcript text is required");
    const instruction = String(input?.instruction ?? "").trim().slice(0, 300);
    return { text, instruction };
  })
  .handler(async ({ data, context }): Promise<{ enhanced: string }> => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { streamResponse } = await import("@lovable.dev/ai-gateway");

    const prompt = data.instruction
      ? `Instruction: ${data.instruction}\n\nTranscript:\n${data.text}`
      : `Transcript:\n${data.text}`;

    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions:
        "You polish spoken briefing transcripts into clear, warm, executive prose for a head-of-government presentation. Preserve the speaker's exact meaning and facts. Fix filler words, grammar, and pacing. Return only the polished paragraph with no preamble or quotes.",
      input: prompt,
    });

    let out = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta" && typeof event.delta === "string") {
        out += event.delta;
      }
    }
    return { enhanced: out.trim() || data.text };
  });

export const clearBriefingMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { proposalSlot?: number; slot: BriefingMessageSlotKey }) => ({
    proposalSlot: parseProposalSlot(input?.proposalSlot, 1),
    slot: parseSlot(input?.slot),
  }))
  .handler(async ({ data, context }): Promise<BriefingMessageSlot> => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: row, error } = await supabaseAdmin
      .from("briefing_proposal_messages")
      .upsert(
        {
          proposal_slot: data.proposalSlot,
          slot: data.slot,
          audio_path: null,
          audio_mime: null,
          transcript_raw: "",
          transcript_final: "",
          updated_by: context.userId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "proposal_slot,slot" },
      )
      .select()
      .single();
    if (error || !row) throw error ?? new Error("Failed to clear message");

    return hydrateSlot(supabaseAdmin, data.slot, row);
  });

export const listBriefingPeopleSummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ProposalPeopleSummary[]> => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: rows } = await supabaseAdmin
      .from("briefing_proposal_messages")
      .select("proposal_slot,slot,display_name,role_title,photo_path,audio_path,transcript_final")
      .in("proposal_slot", [...PROPOSAL_SLOTS]);

    const byKey = new Map<string, any>();
    for (const r of rows ?? []) {
      byKey.set(`${r.proposal_slot}:${r.slot}`, r);
    }

    async function summarize(row: any | null): Promise<BriefingPersonSummary> {
      if (!row) {
        return {
          displayName: "",
          roleTitle: "",
          photoUrl: null,
          hasPhoto: false,
          hasAudio: false,
          hasMessage: false,
        };
      }
      const photoUrl = await signPath(supabaseAdmin, row.photo_path ?? null);
      const transcript = String(row.transcript_final ?? "").trim();
      return {
        displayName: String(row.display_name ?? "").trim(),
        roleTitle: String(row.role_title ?? "").trim(),
        photoUrl,
        hasPhoto: Boolean(row.photo_path),
        hasAudio: Boolean(row.audio_path),
        hasMessage: Boolean(row.audio_path || transcript),
      };
    }

    return Promise.all(
      PROPOSAL_SLOTS.map(async (proposalSlot) => {
        const [recipient, admin] = await Promise.all([
          summarize(byKey.get(`${proposalSlot}:recipient`) ?? null),
          summarize(byKey.get(`${proposalSlot}:admin`) ?? null),
        ]);
        return { proposalSlot, recipient, admin };
      }),
    );
  });

export const copyBriefingPresenter = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { fromSlot: number; toSlot: number }) => {
    const fromSlot = parseProposalSlot(input?.fromSlot, 1);
    const toSlot = parseProposalSlot(input?.toSlot, 1);
    if (fromSlot === toSlot) throw new Error("Choose a different proposal to copy from");
    return { fromSlot, toSlot };
  })
  .handler(async ({ data, context }): Promise<BriefingMessageSlot> => {
    await assertSuperAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: source, error: srcErr } = await supabaseAdmin
      .from("briefing_proposal_messages")
      .select("display_name,role_title,photo_path")
      .eq("proposal_slot", data.fromSlot)
      .eq("slot", "admin")
      .maybeSingle();
    if (srcErr) throw srcErr;
    if (!source || (!source.display_name && !source.role_title && !source.photo_path)) {
      throw new Error(`Proposal ${data.fromSlot} has no presenter set up yet`);
    }

    const { data: row, error } = await supabaseAdmin
      .from("briefing_proposal_messages")
      .upsert(
        {
          proposal_slot: data.toSlot,
          slot: "admin",
          display_name: source.display_name ?? "",
          role_title: source.role_title ?? "",
          photo_path: source.photo_path ?? null,
          updated_by: context.userId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "proposal_slot,slot" },
      )
      .select()
      .single();
    if (error || !row) throw error ?? new Error("Failed to copy presenter");

    return hydrateSlot(supabaseAdmin, "admin", row);
  });