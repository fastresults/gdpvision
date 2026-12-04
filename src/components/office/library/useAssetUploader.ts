import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useState } from "react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { makeAssetPreview } from "@/lib/office/asset-preview";
import {
  validateAssetUpload,
  type AssetFolder,
  type MinistryAsset,
} from "@/lib/office/assets";
import {
  createAssetUpload,
  finalizeAssetUpload,
  prepareAssetThumbnailUpload,
  saveAssetPreview,
} from "@/lib/office/assets.functions";

export interface UploadQueueItem {
  id: string;
  fileName: string;
  sizeBytes: number;
  status: "hashing" | "uploading" | "saving" | "done" | "duplicate" | "error";
  progress: number;
  error?: string;
  duplicateAsset?: MinistryAsset;
  asset?: MinistryAsset;
}

async function sha256Hex(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function useAssetUploader({
  countryCode,
  ministryId,
  ministrySlug,
  defaultFolder,
}: {
  countryCode: string;
  ministryId: string;
  ministrySlug: string;
  defaultFolder?: AssetFolder;
}) {
  const queryClient = useQueryClient();
  const prepareUpload = useServerFn(createAssetUpload);
  const finalizeUpload = useServerFn(finalizeAssetUpload);
  const prepThumbBackfill = useServerFn(prepareAssetThumbnailUpload);
  const persistPreview = useServerFn(saveAssetPreview);
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);
  const [backfilling, setBackfilling] = useState(false);

  const updateItem = useCallback((id: string, patch: Partial<UploadQueueItem>) => {
    setQueue((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const uploadFiles = useCallback(
    async (files: FileList | File[], folderOverride?: AssetFolder) => {
      const list = Array.from(files);
      if (list.length === 0) return;

      const batch: UploadQueueItem[] = list.map((f) => ({
        id: crypto.randomUUID(),
        fileName: f.name,
        sizeBytes: f.size,
        status: "hashing",
        progress: 10,
      }));
      setQueue((prev) => [...batch, ...prev].slice(0, 20));

      let uploadedCount = 0;
      for (let i = 0; i < list.length; i += 1) {
        const file = list[i];
        const item = batch[i];
        if (!file || !item) continue;

        const check = validateAssetUpload(file.name, file.size);
        if (!check.ok) {
          updateItem(item.id, { status: "error", progress: 0, error: check.error });
          continue;
        }

        try {
          const hash = await sha256Hex(file);
          updateItem(item.id, { status: "uploading", progress: 35 });

          const prep = await prepareUpload({
            data: {
              countryCode,
              ministryId,
              ministrySlug,
              fileName: file.name,
              mimeType: file.type || "application/octet-stream",
              sizeBytes: file.size,
              sha256: hash,
            },
          });

          if (prep.duplicate) {
            updateItem(item.id, {
              status: "duplicate",
              progress: 100,
              duplicateAsset: prep.duplicate,
            });
            toast.info(`"${file.name}" is already in the library.`);
            continue;
          }

          if (!prep.upload) throw new Error("Upload preparation failed.");

          const { error: upErr } = await supabase.storage
            .from("ministry-assets")
            .uploadToSignedUrl(prep.upload.storagePath, prep.upload.token, file, {
              contentType: file.type || "application/octet-stream",
            });

          if (upErr) throw new Error(upErr.message);
          updateItem(item.id, { status: "saving", progress: 70 });

          // Generate browser preview thumbnail + metadata (never blocks upload)
          const { thumbnailBlob, previewMeta } = await makeAssetPreview(file, prep.upload.kind);
          let savedThumbPath: string | null = null;
          if (thumbnailBlob && prep.upload.thumbnailPath && prep.upload.thumbnailToken) {
            const { error: thumbErr } = await supabase.storage
              .from("ministry-assets")
              .uploadToSignedUrl(prep.upload.thumbnailPath, prep.upload.thumbnailToken, thumbnailBlob, {
                contentType: "image/png",
              });
            if (!thumbErr) savedThumbPath = prep.upload.thumbnailPath;
          }
          updateItem(item.id, { status: "saving", progress: 88 });

          const saved = await finalizeUpload({
            data: {
              assetId: prep.upload.assetId,
              countryCode,
              ministryId,
              ministrySlug,
              storagePath: prep.upload.storagePath,
              thumbnailPath: savedThumbPath,
              previewMeta,
              fileName: file.name,
              mimeType: file.type || "application/octet-stream",
              sizeBytes: file.size,
              sha256: hash,
              folder: folderOverride ?? defaultFolder ?? prep.upload.suggestedFolder,
            },
          });

          updateItem(item.id, { status: "done", progress: 100, asset: saved });
          uploadedCount += 1;
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Upload failed.";
          updateItem(item.id, { status: "error", progress: 0, error: msg });
          toast.error(`${file.name}: ${msg}`);
        }
      }

      if (uploadedCount > 0) {
        toast.success(uploadedCount === 1 ? "File added to Ministry Vault." : `${uploadedCount} files added to Ministry Vault.`);
        void queryClient.invalidateQueries({ queryKey: ["ministry-assets", countryCode, ministryId] });
      }
    },
    [countryCode, defaultFolder, finalizeUpload, ministryId, ministrySlug, prepareUpload, queryClient, updateItem],
  );

  const clearQueue = useCallback(() => setQueue([]), []);

  const backfillPreviews = useCallback(
    async (assets: MinistryAsset[]) => {
      const targets = assets.filter((a) => a.kind !== "image" && !a.thumbnailPath && !a.previewMeta);
      if (targets.length === 0) {
        toast.info("All files already have previews.");
        return;
      }
      setBackfilling(true);
      let done = 0;
      try {
        for (const asset of targets) {
          try {
            const prep = await prepThumbBackfill({ data: { assetId: asset.id } });
            const resp = await fetch(prep.downloadUrl);
            if (!resp.ok) continue;
            const blob = await resp.blob();
            const file = new File([blob], prep.fileName, { type: prep.mimeType });
            const { thumbnailBlob, previewMeta } = await makeAssetPreview(file, prep.kind);
            let savedThumbPath: string | null = null;
            if (thumbnailBlob && prep.thumbnailPath && prep.thumbnailToken) {
              const { error: thumbErr } = await supabase.storage
                .from("ministry-assets")
                .uploadToSignedUrl(prep.thumbnailPath, prep.thumbnailToken, thumbnailBlob, {
                  contentType: "image/png",
                });
              if (!thumbErr) savedThumbPath = prep.thumbnailPath;
            }
            await persistPreview({
              data: { assetId: asset.id, thumbnailPath: savedThumbPath, previewMeta },
            });
            done += 1;
          } catch {
            // Continue with remaining files
          }
        }
        if (done > 0) {
          toast.success(`Generated previews for ${done} ${done === 1 ? "file" : "files"}.`);
          void queryClient.invalidateQueries({ queryKey: ["ministry-assets", countryCode, ministryId] });
        } else {
          toast.info("No new previews could be generated.");
        }
      } finally {
        setBackfilling(false);
      }
    },
    [countryCode, ministryId, persistPreview, prepThumbBackfill, queryClient],
  );

  return { queue, uploadFiles, clearQueue, backfillPreviews, backfilling };
}