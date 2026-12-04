import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useState } from "react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import {
  validateAssetUpload,
  type AssetFolder,
  type MinistryAsset,
} from "@/lib/office/assets";
import { createAssetUpload, finalizeAssetUpload } from "@/lib/office/assets.functions";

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
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);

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
          updateItem(item.id, { status: "saving", progress: 80 });

          const saved = await finalizeUpload({
            data: {
              assetId: prep.upload.assetId,
              countryCode,
              ministryId,
              ministrySlug,
              storagePath: prep.upload.storagePath,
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

  return { queue, uploadFiles, clearQueue };
}