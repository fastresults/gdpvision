// @domain office
// @tables minister_aliases,reputation_channel_settings,reputation_mentions,reputation_replies
// @ui src/components/office/desk/ReputationPanel.tsx; src/routes/_authenticated/admin/countries.$code.reputation.tsx

/**
 * @domain office-reputation
 * @tables minister_aliases, reputation_mentions, reputation_replies, reputation_channel_settings
 * @ui src/components/office/desk/ReputationPanel.tsx, src/routes/_authenticated/admin/countries.$code.reputation.tsx
 */
import { createServerFn } from "@tanstack/react-start";
import { streamResponse } from "@lovable.dev/ai-gateway";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  canAutoSendReply,
  normalizeMentionUrl,
  summarizeReputation,
  triageMention,
  type MentionChannel,
  type MentionSentiment,
  type ReplyMode,
  type RiskLevel,
  type SourceTier,
} from "./reputation";

const REPLY_MODEL = "openai/gpt-6-astra" as const;

export const getMinistryReputation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { countryCode: string; ministryId: string }) => input)
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const [aliasesRes, mentionsRes, repliesRes, settingsRes] = await Promise.all([
      supabase
        .from("minister_aliases")
        .select("id, alias, kind, created_at")
        .eq("country_code", data.countryCode)
        .eq("ministry_id", data.ministryId)
        .order("created_at", { ascending: true })
        .limit(50),
      supabase
        .from("reputation_mentions")
        .select("*")
        .eq("country_code", data.countryCode)
        .eq("ministry_id", data.ministryId)
        .order("published_at", { ascending: false })
        .limit(100),
      supabase
        .from("reputation_replies")
        .select("*")
        .eq("country_code", data.countryCode)
        .eq("ministry_id", data.ministryId)
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("reputation_channel_settings")
        .select("*")
        .eq("country_code", data.countryCode)
        .eq("ministry_id", data.ministryId)
        .limit(20),
    ]);

    const mentions = mentionsRes.data ?? [];
    const summary = summarizeReputation(
      mentions.map((m) => ({
        id: m.id,
        sentiment: m.sentiment as MentionSentiment,
        sourceTier: m.source_tier as SourceTier,
        reach: m.reach,
        riskLevel: m.risk_level as RiskLevel,
        topic: m.topic,
        publishedAt: m.published_at,
      })),
    );

    return {
      aliases: aliasesRes.data ?? [],
      mentions,
      replies: repliesRes.data ?? [],
      channelSettings: settingsRes.data ?? [],
      summary,
    };
  });

export const addMinisterAlias = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      countryCode: string;
      ministryId: string;
      alias: string;
      kind?: "name" | "title" | "handle" | "nickname";
    }) => input,
  )
  .handler(async ({ data, context }) => {
    const alias = data.alias.trim();
    if (!alias) throw new Error("Alias cannot be empty.");
    const { data: row, error } = await context.supabase
      .from("minister_aliases")
      .upsert(
        {
          country_code: data.countryCode,
          ministry_id: data.ministryId,
          alias,
          kind: data.kind ?? "name",
          created_by: context.userId,
        },
        { onConflict: "ministry_id,alias" },
      )
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteMinisterAlias = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("minister_aliases").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const upsertReputationMention = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      countryCode: string;
      ministryId: string;
      sourceName: string;
      channel: MentionChannel;
      url: string;
      title: string;
      excerpt?: string;
      authorHandle?: string;
      reach?: number;
      sourceTier?: SourceTier;
      sentiment?: MentionSentiment;
      riskLevel?: RiskLevel;
      topic?: string;
      publishedAt?: string;
    }) => input,
  )
  .handler(async ({ data, context }) => {
    const url = data.url.trim();
    const title = data.title.trim();
    if (!url || !title) throw new Error("URL and title are required.");
    const sentiment = data.sentiment ?? "neutral";
    const sourceTier = data.sourceTier ?? "S3";
    const reach = Math.max(0, Math.round(data.reach ?? 0));
    const riskLevel = data.riskLevel ?? "low";
    const triaged = triageMention({ sentiment, sourceTier, reach, riskLevel });
    const sentimentScore = sentiment === "positive" ? 0.75 : sentiment === "negative" ? -0.75 : 0;

    const { data: row, error } = await context.supabase
      .from("reputation_mentions")
      .upsert(
        {
          country_code: data.countryCode,
          ministry_id: data.ministryId,
          source_name: data.sourceName.trim() || "Direct intake",
          channel: data.channel,
          url,
          normalized_url: normalizeMentionUrl(url),
          author_handle: data.authorHandle?.trim() || null,
          title,
          excerpt: data.excerpt?.trim() || null,
          published_at: data.publishedAt ?? new Date().toISOString(),
          reach,
          source_tier: sourceTier,
          sentiment,
          sentiment_score: sentimentScore,
          priority: triaged.priority,
          risk_level: riskLevel,
          recommended_action: triaged.recommendedAction,
          action_reason: triaged.reason,
          topic: data.topic?.trim() || null,
        },
        { onConflict: "ministry_id,normalized_url" },
      )
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateReputationChannelMode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      countryCode: string;
      ministryId: string;
      channel: MentionChannel;
      replyMode: ReplyMode;
    }) => input,
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("reputation_channel_settings")
      .upsert(
        {
          country_code: data.countryCode,
          ministry_id: data.ministryId,
          channel: data.channel,
          reply_mode: data.replyMode,
          updated_by: context.userId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "ministry_id,channel" },
      )
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const draftReputationReply = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      countryCode: string;
      ministryId: string;
      mentionId: string;
      ministryName: string;
      ministerName?: string | null;
    }) => input,
  )
  .handler(async ({ data, context }) => {
    const { data: mention, error: mErr } = await context.supabase
      .from("reputation_mentions")
      .select("*")
      .eq("id", data.mentionId)
      .single();
    if (mErr || !mention) throw new Error("Mention not found.");

    const { data: setting } = await context.supabase
      .from("reputation_channel_settings")
      .select("reply_mode, auto_send_categories")
      .eq("ministry_id", data.ministryId)
      .eq("channel", mention.channel)
      .maybeSingle();

    const mode = (setting?.reply_mode as ReplyMode | undefined) ?? "approve";

    let draftText = "";
    try {
      const stream = await streamResponse({
        model: REPLY_MODEL,
        instructions:
          "You are the communications chief for a government ministry. Draft a concise, calm, factual, public-ready reply (under 90 words) in the ministry's official voice. Never invent statistics or promises. If the mention is negative or sensitive, acknowledge clearly and point to verified public facts or official channels.",
        input: [
          {
            role: "user",
            content: `Ministry: ${data.ministryName}\nMinister: ${data.ministerName ?? "the Minister"}\nChannel: ${mention.channel}\nSource: ${mention.source_name} (${mention.source_tier})\nSentiment: ${mention.sentiment} | Risk: ${mention.risk_level} | Recommended action: ${mention.recommended_action}\nHeadline: ${mention.title}\nExcerpt: ${mention.excerpt ?? "(none)"}`,
          },
        ],
      });
      for await (const ev of stream) {
        if (ev.type === "response.output_text.delta" && typeof ev.delta === "string") {
          draftText += ev.delta;
        }
      }
    } catch {
      draftText = `Thank you for raising this. The ${data.ministryName} is reviewing the matter and will share verified updates through official channels.`;
    }

    draftText = draftText.trim() || `Thank you for your note. The ${data.ministryName} appreciates the engagement.`;

    const autoAllowed = canAutoSendReply({
      mode,
      sentiment: mention.sentiment as MentionSentiment,
      riskLevel: mention.risk_level as RiskLevel,
      category: mention.topic,
      allowedCategories: setting?.auto_send_categories ?? undefined,
    });

    const { data: reply, error } = await context.supabase
      .from("reputation_replies")
      .insert({
        country_code: data.countryCode,
        ministry_id: data.ministryId,
        mention_id: data.mentionId,
        draft_text: draftText,
        mode: autoAllowed ? "auto_send" : mode,
        status: "draft",
        created_by: context.userId,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return reply;
  });

export const decideReputationReply = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: { replyId: string; decision: "approved" | "rejected" | "sent"; draftText?: string }) =>
      input,
  )
  .handler(async ({ data, context }) => {
    const now = new Date().toISOString();
    const patch: {
      status: string;
      updated_at: string;
      draft_text?: string;
      approved_by?: string;
      approved_at?: string;
      sent_at?: string;
    } = {
      status: data.decision,
      updated_at: now,
    };
    if (data.draftText?.trim()) patch.draft_text = data.draftText.trim();
    if (data.decision === "approved" || data.decision === "sent") {
      patch.approved_by = context.userId;
      patch.approved_at = now;
    }
    if (data.decision === "sent") {
      patch.sent_at = now;
    }

    const { data: row, error } = await context.supabase
      .from("reputation_replies")
      .update(patch)
      .eq("id", data.replyId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });