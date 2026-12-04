// @domain office
// @tables minister_agenda_items
// @ui src/components/office/desk/AgendaColumn.tsx

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { AgendaItem, AgendaKind } from "@/lib/office/desk";

const scopeSchema = z.object({
  countryCode: z.string().min(2).max(8),
  ministryId: z.string().uuid(),
});

function mapRow(row: Record<string, unknown>): AgendaItem {
  const str = (k: string) => (typeof row[k] === "string" ? (row[k] as string) : null);
  return {
    id: String(row["id"] ?? ""),
    kind: (str("kind") ?? "todo") as AgendaKind,
    title: String(row["title"] ?? ""),
    notes: str("notes"),
    startsAt: str("starts_at"),
    endsAt: str("ends_at"),
    dueOn: str("due_on"),
    doneAt: str("done_at"),
  };
}

export const listAgendaItems = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { countryCode: string; ministryId: string }) => scopeSchema.parse(input))
  .handler(async ({ data, context }): Promise<AgendaItem[]> => {
    const since = new Date(Date.now() - 14 * 86_400_000).toISOString();
    const { data: rows, error } = await context.supabase
      .from("minister_agenda_items")
      .select("id, kind, title, notes, starts_at, ends_at, due_on, done_at")
      .eq("country_code", data.countryCode.toUpperCase())
      .eq("ministry_id", data.ministryId)
      .or(`done_at.is.null,done_at.gte.${since}`)
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error("Could not load the diary.");
    return (rows ?? []).map((r) => mapRow(r as Record<string, unknown>));
  });

export const createAgendaItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    scopeSchema
      .extend({
        kind: z.enum(["meeting", "todo", "deadline"]),
        title: z.string().trim().min(1).max(200),
        notes: z.string().trim().max(2000).nullable().optional(),
        startsAt: z.string().datetime({ offset: true }).nullable().optional(),
        endsAt: z.string().datetime({ offset: true }).nullable().optional(),
        dueOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }): Promise<AgendaItem> => {
    const { data: row, error } = await context.supabase
      .from("minister_agenda_items")
      .insert({
        country_code: data.countryCode.toUpperCase(),
        ministry_id: data.ministryId,
        kind: data.kind,
        title: data.title,
        notes: data.notes ?? null,
        starts_at: data.startsAt ?? null,
        ends_at: data.endsAt ?? null,
        due_on: data.dueOn ?? null,
        created_by: context.userId,
      })
      .select("id, kind, title, notes, starts_at, ends_at, due_on, done_at")
      .single();
    if (error || !row) throw new Error("Could not save to the diary.");
    return mapRow(row as Record<string, unknown>);
  });

export const setAgendaItemDone = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), done: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("minister_agenda_items")
      .update({ done_at: data.done ? new Date().toISOString() : null, updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error("Could not update the diary item.");
    return { ok: true as const };
  });

export const deleteAgendaItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("minister_agenda_items").delete().eq("id", data.id);
    if (error) throw new Error("Could not remove the diary item.");
    return { ok: true as const };
  });
