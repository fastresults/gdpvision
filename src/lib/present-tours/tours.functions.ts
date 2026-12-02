// @domain present-tours
// @tables card_tours
// @ui src/components/present/TourPlayer.tsx; src/routes/_authenticated/admin/tours.tsx

/**
 * @domain present-tours
 * @tables card_tours, demo_seed_rows
 * @ui src/components/present/TourPlayer.tsx, src/routes/_authenticated/admin/tours.tsx
 */
import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database, Json } from "@/integrations/supabase/types";
import {
  PRESENT_TOUR_CATALOG,
  validateChapters,
  type DemoDataNote,
  type PresentTourRecord,
  type TourChapter,
  type TourScript,
  type TourStatus,
} from "@/lib/present-tours";

function createPublicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

function mapRow(
  row: Database["public"]["Tables"]["card_tours"]["Row"],
): PresentTourRecord {
  return {
    card_key: row.card_key,
    script: (row.script as unknown as TourScript) ?? { hook: "", steps: [], outcome: "" },
    chapters: (Array.isArray(row.chapters) ? (row.chapters as unknown as TourChapter[]) : []),
    video_url: row.video_url,
    poster_url: row.poster_url,
    duration_sec: row.duration_sec,
    production_status: row.production_status as TourStatus,
    production_error: row.production_error,
    queued_at: row.queued_at,
    enabled: row.enabled,
    publish_when_ready: row.publish_when_ready,
    demo_data_used: row.demo_data_used,
    demo_data_notes: (Array.isArray(row.demo_data_notes)
      ? (row.demo_data_notes as unknown as DemoDataNote[])
      : []),
    updated_at: row.updated_at,
  };
}

/** Public read of enabled tours for /present. */
export const getEnabledPresentTours = createServerFn({ method: "GET" }).handler(
  async (): Promise<Record<string, PresentTourRecord>> => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("card_tours")
      .select("*")
      .eq("enabled", true)
      .limit(50);
    if (error || !data) return {};
    const out: Record<string, PresentTourRecord> = {};
    for (const row of data) {
      out[row.card_key] = mapRow(row);
    }
    return out;
  },
);

async function assertAdmin(
  supabase: Parameters<Parameters<typeof createServerFn>[0] extends never ? never : never>,
  userId: string,
) {
  const { data: isAdmin } = await (supabase as unknown as {
    rpc: (fn: string, args: Record<string, unknown>) => Promise<{ data: boolean | null }>;
  }).rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!isAdmin) throw new Error("Forbidden: admin access required");
}

/** Admin list of all cataloged tours merged with DB state. */
export const listAdminPresentTours = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PresentTourRecord[]> => {
    await assertAdmin(context.supabase as never, context.userId);
    const { data, error } = await context.supabase
      .from("card_tours")
      .select("*")
      .limit(100);
    if (error) throw new Error(error.message);
    const byKey = new Map((data ?? []).map((r) => [r.card_key, mapRow(r)]));
    return PRESENT_TOUR_CATALOG.map((entry) => {
      const existing = byKey.get(entry.cardKey);
      if (existing) return existing;
      return {
        card_key: entry.cardKey,
        script: entry.defaultScript,
        chapters: [],
        video_url: null,
        poster_url: null,
        duration_sec: null,
        production_status: "idle",
        production_error: null,
        queued_at: null,
        enabled: false,
        publish_when_ready: true,
        demo_data_used: false,
        demo_data_notes: [],
      };
    });
  });

/** Admin save script & voice settings for a tour. */
export const savePresentTourScript = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { cardKey: string; script: TourScript }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never, context.userId);
    const { error } = await context.supabase.from("card_tours").upsert(
      {
        card_key: data.cardKey,
        script: data.script as unknown as NonNullable<Json>,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "card_key" },
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Admin queue or cancel a tour for production. */
export const queuePresentTour = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: { cardKey: string; queue: boolean; publishWhenReady?: boolean; script?: TourScript }) =>
      input,
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never, context.userId);
    const now = new Date().toISOString();
    const payload: Database["public"]["Tables"]["card_tours"]["Insert"] = {
      card_key: data.cardKey,
      production_status: data.queue ? "queued" : "idle",
      production_error: null,
      queued_at: data.queue ? now : null,
      updated_at: now,
    };
    if (data.publishWhenReady !== undefined) {
      payload.publish_when_ready = data.publishWhenReady;
    }
    if (data.script !== undefined) {
      payload.script = data.script as unknown as NonNullable<Json>;
    }
    const { error } = await context.supabase
      .from("card_tours")
      .upsert(payload, { onConflict: "card_key" });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Admin toggle whether a tour is visible on /present. */
export const togglePresentTourEnabled = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { cardKey: string; enabled: boolean }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never, context.userId);
    const { error } = await context.supabase.from("card_tours").upsert(
      {
        card_key: data.cardKey,
        enabled: data.enabled,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "card_key" },
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Admin update video, poster, duration, and chapters for a tour. */
export const updatePresentTourMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      cardKey: string;
      videoUrl: string | null;
      posterUrl: string | null;
      durationSec: number | null;
      chapters: TourChapter[];
    }) => input,
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never, context.userId);
    const check = validateChapters(data.chapters, data.durationSec);
    if (!check.valid) throw new Error(check.error ?? "Invalid chapter timings");
    const { error } = await context.supabase.from("card_tours").upsert(
      {
        card_key: data.cardKey,
        video_url: data.videoUrl,
        poster_url: data.posterUrl,
        duration_sec: data.durationSec,
        chapters: data.chapters as unknown as NonNullable<Json>,
        production_status: data.videoUrl ? "ready" : "idle",
        production_error: null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "card_key" },
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });