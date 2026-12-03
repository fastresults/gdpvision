// @domain office
// @tables ministries,ministry_profiles,country_kpis,comms_artifacts,memory_objects
// @ui src/components/office/MinisterWorkbench.tsx

import { createServerFn } from "@tanstack/react-start";
import { generateText } from "ai";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const TEMPLATE_LABELS: Record<string, { label: string; chamber: string; kind: string }> = {
  cabinet_note: { label: "Cabinet note", chamber: "Chamber 06 · Cabinet Decisions", kind: "cabinet_note" },
  quarterly_report: { label: "Quarterly performance report", chamber: "Chamber 08 · Mandate Delivery", kind: "brief" },
  investor_one_pager: { label: "Investor one-pager", chamber: "Chamber 04 · Investment Studio", kind: "investor_note" },
  press_statement: { label: "Press statement", chamber: "Chamber 05 · Communications", kind: "press_release" },
  sector_briefing: { label: "Sector briefing", chamber: "Chamber 02 · Sector Development", kind: "brief" },
};

async function fetchMinistryMemory(
  supabase: Parameters<typeof createServerFn>[0] extends never ? never : any,
  code: string,
  ministryName: string,
) {
  const keyword = ministryName.split(/\s+/).find((w) => w.length > 4 && w.toLowerCase() !== "ministry") ?? "";
  const q = supabase
    .from("memory_objects")
    .select("id, title, kind, body")
    .eq("scope_key", code)
    .order("updated_at", { ascending: false })
    .limit(6);
  const { data } = keyword ? await q.ilike("title", `%${keyword}%`) : await q;
  return (data ?? []) as Array<{ id: string; title: string; kind: string; body: string | null }>;
}

export const askMinisterBrain = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { country_code: string; ministry_slug: string; question: string }) =>
    z
      .object({
        country_code: z.string().min(2).max(8),
        ministry_slug: z.string().min(1).max(120),
        question: z.string().min(2).max(1500),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const code = data.country_code.toUpperCase();
    const { supabase } = context;

    const { data: minRow } = await supabase
      .from("ministries")
      .select("id, name")
      .eq("country_code", code)
      .eq("slug", data.ministry_slug)
      .maybeSingle();

    const ministryName = minRow?.name ?? data.ministry_slug;
    const hits = await fetchMinistryMemory(supabase, code, ministryName);

    const evidenceBlock = hits
      .map((h, i) => `[${i + 1}] ${h.title} (${h.kind}): ${(h.body ?? "").slice(0, 280)}`)
      .join("\n");

    const apiKey = process.env["LOVABLE_API_KEY"] ?? "";
    const provider = createLovableAiGatewayProvider(apiKey);
    const result = await generateText({
      model: provider("google/gemini-2.5-flash"),
      system:
        `You are the Second Brain briefing assistant for the ${ministryName} in ${code}. ` +
        `Answer concisely in plain, ministerial language. Cite sources using [1], [2] from the evidence below. ` +
        `Never fabricate numbers; if evidence is thin, state what is missing.`,
      prompt: `Evidence:\n${evidenceBlock || "(No matching corpus records found)"}\n\nQuestion: ${data.question}`,
    });

    return {
      answer: result.text,
      chamber: "Chamber 01 · Second Brain",
      citations: hits.map((h, i) => ({
        index: i + 1,
        title: h.title,
        kind: h.kind,
      })),
    };
  });

export const generateMinisterArtifact = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      country_code: string;
      ministry_slug: string;
      template: string;
      focus: string;
      save_to_comms?: boolean;
    }) =>
      z
        .object({
          country_code: z.string().min(2).max(8),
          ministry_slug: z.string().min(1).max(120),
          template: z.enum([
            "cabinet_note",
            "quarterly_report",
            "investor_one_pager",
            "press_statement",
            "sector_briefing",
          ]),
          focus: z.string().min(2).max(1500),
          save_to_comms: z.boolean().optional(),
        })
        .parse(input),
  )
  .handler(async ({ data, context }) => {
    const code = data.country_code.toUpperCase();
    const { supabase, userId } = context;
    const meta = TEMPLATE_LABELS[data.template] ?? TEMPLATE_LABELS["sector_briefing"]!;

    const { data: minRow } = await supabase
      .from("ministries")
      .select("id, name")
      .eq("country_code", code)
      .eq("slug", data.ministry_slug)
      .maybeSingle();

    const ministryName = minRow?.name ?? data.ministry_slug;
    const hits = await fetchMinistryMemory(supabase, code, ministryName);
    const evidenceBlock = hits
      .map((h, i) => `[${i + 1}] ${h.title}: ${(h.body ?? "").slice(0, 280)}`)
      .join("\n");

    const apiKey = process.env["LOVABLE_API_KEY"] ?? "";
    const provider = createLovableAiGatewayProvider(apiKey);
    const result = await generateText({
      model: provider("google/gemini-2.5-flash"),
      system:
        `Draft a crisp, structured ${meta.label} for the ${ministryName} (${code}). ` +
        `Use plain executive language, clear headings, and cite evidence [1]..[N] where available. ` +
        `Mark any unverified figure as [confirm before release].`,
      prompt: `Evidence:\n${evidenceBlock || "(No matching corpus records)"}\n\nBriefing focus: ${data.focus}`,
    });

    let savedId: string | null = null;
    if (data.save_to_comms) {
      const { data: inserted } = await supabase
        .from("comms_artifacts")
        .insert({
          scope_key: code,
          kind: meta.kind,
          audience: "Cabinet / Public",
          channel: data.template === "press_statement" ? "press" : "internal",
          title: `${meta.label} — ${ministryName}`,
          body: result.text,
          draft_state: "draft",
          created_by: userId,
          tags: [data.ministry_slug, data.template],
        })
        .select("id")
        .maybeSingle();
      savedId = inserted?.id ?? null;
    }

    return {
      title: `${meta.label} — ${ministryName}`,
      body: result.text,
      chamber: meta.chamber,
      savedId,
      citations: hits.map((h, i) => ({ index: i + 1, title: h.title, kind: h.kind })),
    };
  });