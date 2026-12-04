// @domain office
// @tables ministry_asset_events,ministry_assets
// @ui src/components/office/library/AssetDetailDrawer.tsx; src/components/office/library/LibraryDeskStrip.tsx; src/components/office/library/MinistryLibraryView.tsx

/**
 * @domain office
 * @tables ministry_assets, ministry_asset_events, country_sources
 * @ui MinistryLibraryView, LibraryDeskStrip, AssetDetailDrawer
 */
import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import {
  classifyAssetKind,
  computeAssetStats,
  sanitizeFileName,
  suggestAssetFolder,
  validateAssetUpload,
  type AssetBrainStatus,
  type AssetFolder,
  type AssetKind,
  type AssetPreviewMeta,
  type AssetSensitivity,
  type MinistryAsset,
  type MinistryAssetStats,
} from "@/lib/office/assets";

const BUCKET = "ministry-assets";

type AssetRow = Database["public"]["Tables"]["ministry_assets"]["Row"];

function mapAssetRow(row: AssetRow, thumbnailUrl?: string | null): MinistryAsset {
  return {
    id: row.id,
    countryCode: row.country_code,
    ministryId: row.ministry_id,
    ministrySlug: row.ministry_slug,
    folder: row.folder as AssetFolder,
    title: row.title,
    fileName: row.file_name,
    storagePath: row.storage_path,
    thumbnailPath: row.thumbnail_path,
    thumbnailUrl: thumbnailUrl ?? null,
    previewMeta: (row.preview_meta as AssetPreviewMeta | null) ?? null,
    mimeType: row.mime_type,
    kind: row.kind as AssetKind,
    sizeBytes: Number(row.size_bytes ?? 0),
    sha256: row.sha256,
    sensitivity: row.sensitivity as AssetSensitivity,
    tags: row.tags ?? [],
    starred: Boolean(row.starred),
    version: row.version ?? 1,
    parentAssetId: row.parent_asset_id,
    uploadedBy: row.uploaded_by,
    uploadedByName: row.uploaded_by_name,
    brainStatus: row.brain_status as AssetBrainStatus,
    brainSourceId: row.brain_source_id,
    chamberRefs: row.chamber_refs ?? [],
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const listMinistryAssets = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { countryCode: string; ministryId: string }) => input)
  .handler(async ({ data, context }): Promise<{ assets: MinistryAsset[]; stats: MinistryAssetStats }> => {
    const { supabase } = context;
    const { data: rows, error } = await supabase
      .from("ministry_assets")
      .select("*")
      .eq("country_code", data.countryCode)
      .eq("ministry_id", data.ministryId)
      .is("archived_at", null)
      .order("created_at", { ascending: false })
      .limit(500);

    if (error) throw new Error(error.message);
    const list = rows ?? [];

    // Generate short-lived signed URLs for image previews (capped at 60)
    const previewPaths = list
      .filter((r) => r.kind === "image" || Boolean(r.thumbnail_path))
      .slice(0, 60)
      .map((r) => r.thumbnail_path ?? r.storage_path);

    const urlMap = new Map<string, string>();
    if (previewPaths.length > 0) {
      const { data: signed } = await supabase.storage.from(BUCKET).createSignedUrls(previewPaths, 3600);
      for (const item of signed ?? []) {
        if (item.path && item.signedUrl) urlMap.set(item.path, item.signedUrl);
      }
    }

    const assets = list.map((r) => mapAssetRow(r, urlMap.get(r.thumbnail_path ?? r.storage_path) ?? null));
    return { assets, stats: computeAssetStats(assets) };
  });

export const createAssetUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      countryCode: string;
      ministryId: string;
      ministrySlug: string;
      fileName: string;
      mimeType: string;
      sizeBytes: number;
      sha256: string;
      allowDuplicate?: boolean;
    }) => input,
  )
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const check = validateAssetUpload(data.fileName, data.sizeBytes);
    if (!check.ok) throw new Error(check.error);

    if (!data.allowDuplicate) {
      const { data: existing } = await supabase
        .from("ministry_assets")
        .select("*")
        .eq("country_code", data.countryCode)
        .eq("ministry_id", data.ministryId)
        .eq("sha256", data.sha256)
        .is("archived_at", null)
        .maybeSingle();

      if (existing) {
        return { duplicate: mapAssetRow(existing), upload: null };
      }
    }

    const assetId = crypto.randomUUID();
    const safeName = sanitizeFileName(data.fileName);
    const storagePath = `${data.countryCode}/${data.ministrySlug}/${assetId}/${safeName}`;
    const thumbnailPath = `${data.countryCode}/${data.ministrySlug}/thumbs/${assetId}.png`;
    const { data: signed, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(storagePath);
    if (error || !signed) throw new Error(error?.message ?? "Could not prepare upload URL.");
    const { data: thumbSigned } = await supabase.storage.from(BUCKET).createSignedUploadUrl(thumbnailPath);

    const kind = classifyAssetKind(data.mimeType, data.fileName);
    const suggestedFolder = suggestAssetFolder(data.fileName, kind);

    return {
      duplicate: null,
      upload: {
        assetId,
        storagePath,
        token: signed.token,
        thumbnailPath: thumbSigned ? thumbnailPath : null,
        thumbnailToken: thumbSigned?.token ?? null,
        kind,
        suggestedFolder,
      },
    };
  });

export const finalizeAssetUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      assetId: string;
      countryCode: string;
      ministryId: string;
      ministrySlug: string;
      storagePath: string;
      thumbnailPath?: string | null;
      previewMeta?: AssetPreviewMeta | null;
      fileName: string;
      title?: string;
      mimeType: string;
      sizeBytes: number;
      sha256: string;
      folder?: AssetFolder;
      sensitivity?: AssetSensitivity;
      tags?: string[];
      parentAssetId?: string | null;
    }) => input,
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId, claims } = context;
    const kind = classifyAssetKind(data.mimeType, data.fileName);
    const folder = data.folder ?? suggestAssetFolder(data.fileName, kind);
    const title = (data.title?.trim() || data.fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ")).slice(0, 180);
    const uploadedByName = (claims?.email as string | undefined) ?? "Official";

    let version = 1;
    if (data.parentAssetId) {
      const { data: parent } = await supabase
        .from("ministry_assets")
        .select("version")
        .eq("id", data.parentAssetId)
        .maybeSingle();
      if (parent) version = (parent.version ?? 1) + 1;
    }

    const { data: row, error } = await supabase
      .from("ministry_assets")
      .insert({
        id: data.assetId,
        country_code: data.countryCode,
        ministry_id: data.ministryId,
        ministry_slug: data.ministrySlug,
        folder,
        title,
        file_name: data.fileName,
        storage_path: data.storagePath,
        thumbnail_path: data.thumbnailPath ?? null,
        preview_meta: (data.previewMeta ?? null) as Database["public"]["Tables"]["ministry_assets"]["Insert"]["preview_meta"],
        mime_type: data.mimeType || "application/octet-stream",
        kind,
        size_bytes: data.sizeBytes,
        sha256: data.sha256,
        sensitivity: data.sensitivity ?? "internal",
        tags: data.tags ?? [],
        version,
        parent_asset_id: data.parentAssetId ?? null,
        uploaded_by: userId,
        uploaded_by_name: uploadedByName,
      })
      .select("*")
      .single();

    if (error || !row) throw new Error(error?.message ?? "Could not save file record.");

    await supabase.from("ministry_asset_events").insert({
      asset_id: row.id,
      country_code: data.countryCode,
      ministry_id: data.ministryId,
      actor_id: userId,
      event_type: "uploaded",
      detail: { folder, kind, size_bytes: data.sizeBytes, version },
    });

    return mapAssetRow(row);
  });

export const updateMinistryAsset = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      assetId: string;
      title?: string;
      folder?: AssetFolder;
      sensitivity?: AssetSensitivity;
      tags?: string[];
      starred?: boolean;
      notes?: string | null;
      chamberRefs?: string[];
    }) => input,
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const patch: Database["public"]["Tables"]["ministry_assets"]["Update"] = {
      updated_at: new Date().toISOString(),
    };
    if (data.title !== undefined) patch.title = data.title.trim().slice(0, 180);
    if (data.folder !== undefined) patch.folder = data.folder;
    if (data.sensitivity !== undefined) patch.sensitivity = data.sensitivity;
    if (data.tags !== undefined) patch.tags = data.tags.map((t) => t.trim()).filter(Boolean).slice(0, 12);
    if (data.starred !== undefined) patch.starred = data.starred;
    if (data.notes !== undefined) patch.notes = data.notes;
    if (data.chamberRefs !== undefined) patch.chamber_refs = data.chamberRefs;

    const { data: row, error } = await supabase
      .from("ministry_assets")
      .update(patch)
      .eq("id", data.assetId)
      .select("*")
      .single();

    if (error || !row) throw new Error(error?.message ?? "Could not update file.");

    await supabase.from("ministry_asset_events").insert({
      asset_id: row.id,
      country_code: row.country_code,
      ministry_id: row.ministry_id,
      actor_id: userId,
      event_type: "updated",
      detail: { fields: Object.keys(patch).filter((k) => k !== "updated_at") },
    });

    return mapAssetRow(row);
  });

export const archiveMinistryAsset = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { assetId: string }) => input)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: row, error } = await supabase
      .from("ministry_assets")
      .update({ archived_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("id", data.assetId)
      .select("id, country_code, ministry_id")
      .single();

    if (error || !row) throw new Error(error?.message ?? "Could not archive file.");

    await supabase.from("ministry_asset_events").insert({
      asset_id: row.id,
      country_code: row.country_code,
      ministry_id: row.ministry_id,
      actor_id: userId,
      event_type: "archived",
      detail: {},
    });

    return { ok: true };
  });

export const getAssetDownloadUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { assetId: string }) => input)
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: row, error } = await supabase
      .from("ministry_assets")
      .select("storage_path, file_name")
      .eq("id", data.assetId)
      .is("archived_at", null)
      .single();

    if (error || !row) throw new Error("File not found.");
    const { data: signed, error: signErr } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(row.storage_path, 300);
    if (signErr || !signed) throw new Error(signErr?.message ?? "Could not create download link.");
    return { url: signed.signedUrl, fileName: row.file_name };
  });

export const sendAssetToSecondBrain = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { assetId: string; approveRestricted?: boolean }) => input)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: row, error } = await supabase
      .from("ministry_assets")
      .select("*")
      .eq("id", data.assetId)
      .is("archived_at", null)
      .single();

    if (error || !row) throw new Error("File not found.");
    if (row.sensitivity === "restricted" && !data.approveRestricted) {
      throw new Error("Restricted files require explicit approval before sending to the Second Brain.");
    }

    const { data: hasAccess } = await supabase.rpc("has_ministry_access", {
      _user_id: userId,
      _country_code: row.country_code,
      _ministry_id: row.ministry_id,
    });
    if (!hasAccess) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { upsertCountrySource } = await import("@/lib/country-data/sources.server");

    const sourceUrl = `ministry-vault://${row.country_code}/${row.ministry_slug}/${row.id}`;
    const upserted = await upsertCountrySource(supabaseAdmin, {
      country_code: row.country_code,
      url: sourceUrl,
      title: row.title,
      org: row.ministry_slug,
      kind: "ministry_asset",
      visibility: row.sensitivity === "public" ? "public" : "private",
      owner_country_code: row.country_code,
      quality_score: 4,
    });

    const { data: updated, error: updErr } = await supabase
      .from("ministry_assets")
      .update({
        brain_status: "sent",
        brain_source_id: upserted?.id ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id)
      .select("*")
      .single();

    if (updErr || !updated) throw new Error(updErr?.message ?? "Could not update Second Brain status.");

    await supabase.from("ministry_asset_events").insert({
      asset_id: row.id,
      country_code: row.country_code,
      ministry_id: row.ministry_id,
      actor_id: userId,
      event_type: "sent_to_brain",
      detail: { brain_source_id: upserted?.id ?? null, existed: upserted?.existed ?? false },
    });

    return mapAssetRow(updated);
  });

export const prepareAssetThumbnailUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { assetId: string }) => input)
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: row, error } = await supabase
      .from("ministry_assets")
      .select("id, country_code, ministry_slug, storage_path, file_name, mime_type, kind")
      .eq("id", data.assetId)
      .is("archived_at", null)
      .single();

    if (error || !row) throw new Error("File not found.");
    const thumbnailPath = `${row.country_code}/${row.ministry_slug}/thumbs/${row.id}.png`;
    const [{ data: fileSigned }, { data: thumbSigned }] = await Promise.all([
      supabase.storage.from(BUCKET).createSignedUrl(row.storage_path, 180),
      supabase.storage.from(BUCKET).createSignedUploadUrl(thumbnailPath, { upsert: true }),
    ]);
    if (!fileSigned?.signedUrl) throw new Error("Could not read file for preview.");

    return {
      downloadUrl: fileSigned.signedUrl,
      thumbnailPath: thumbSigned ? thumbnailPath : null,
      thumbnailToken: thumbSigned?.token ?? null,
      fileName: row.file_name,
      mimeType: row.mime_type,
      kind: row.kind as AssetKind,
    };
  });

export const saveAssetPreview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      assetId: string;
      thumbnailPath?: string | null;
      previewMeta: AssetPreviewMeta;
    }) => input,
  )
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const patch: Database["public"]["Tables"]["ministry_assets"]["Update"] = {
      preview_meta: data.previewMeta as Database["public"]["Tables"]["ministry_assets"]["Update"]["preview_meta"],
      updated_at: new Date().toISOString(),
    };
    if (data.thumbnailPath !== undefined) patch.thumbnail_path = data.thumbnailPath;

    const { data: row, error } = await supabase
      .from("ministry_assets")
      .update(patch)
      .eq("id", data.assetId)
      .select("*")
      .single();

    if (error || !row) throw new Error(error?.message ?? "Could not save preview.");
    return mapAssetRow(row);
  });

export const summariseMinistryAsset = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { assetId: string }) => input)
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: row, error } = await supabase
      .from("ministry_assets")
      .select("*")
      .eq("id", data.assetId)
      .is("archived_at", null)
      .single();
    if (error || !row) throw new Error("File not found.");

    const meta = (row.preview_meta as AssetPreviewMeta | null) ?? null;
    const excerpt = meta?.excerpt?.trim() ?? "";
    const facts = [
      `Title: ${row.title}`,
      `File: ${row.file_name} (${row.kind})`,
      meta?.pages ? `Pages: ${meta.pages}` : null,
      meta?.durationSec ? `Duration: ${meta.durationSec}s` : null,
      excerpt ? `Excerpt:\n${excerpt}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    let summary = "";
    try {
      const { streamResponse } = await import("@lovable.dev/ai-gateway");
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions:
          "Write a concise 2-3 sentence ministerial brief summarising this file for a busy Cabinet minister. " +
          "Use plain English, no markdown bullets, and do not invent facts beyond what is provided.",
        input: facts,
      });
      let acc = "";
      for await (const event of stream) {
        if (event.type === "response.output_text.delta" && typeof event.delta === "string") {
          acc += event.delta;
        }
      }
      summary = acc.trim();
    } catch {
      summary = excerpt
        ? `${row.title}: ${excerpt.slice(0, 220)}${excerpt.length > 220 ? "…" : ""}`
        : `${row.title} (${row.kind.toUpperCase()}${meta?.pages ? `, ${meta.pages} pages` : ""}${meta?.durationSec ? `, ${Math.round(meta.durationSec)}s` : ""}).`;
    }

    const { data: updated, error: updErr } = await supabase
      .from("ministry_assets")
      .update({ notes: summary, updated_at: new Date().toISOString() })
      .eq("id", row.id)
      .select("*")
      .single();
    if (updErr || !updated) throw new Error(updErr?.message ?? "Could not save summary.");
    return mapAssetRow(updated);
  });