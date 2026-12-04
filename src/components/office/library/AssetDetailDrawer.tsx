import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Brain, Check, Download, FileText, ShieldAlert, Star, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { DeskDrawer } from "@/components/office/desk/DeskDrawer";
import {
  ASSET_FOLDERS,
  ASSET_SENSITIVITIES,
  formatBytes,
  type AssetFolder,
  type AssetSensitivity,
  type MinistryAsset,
} from "@/lib/office/assets";
import {
  archiveMinistryAsset,
  getAssetDownloadUrl,
  sendAssetToSecondBrain,
  updateMinistryAsset,
} from "@/lib/office/assets.functions";
import { OFFICE_CHAMBERS } from "@/lib/office/tasks";

export function AssetDetailDrawer({
  asset,
  open,
  onClose,
  onChanged,
}: {
  asset: MinistryAsset | null;
  open: boolean;
  onClose: () => void;
  onChanged: () => void;
}) {
  const saveAsset = useServerFn(updateMinistryAsset);
  const removeAsset = useServerFn(archiveMinistryAsset);
  const fetchDownload = useServerFn(getAssetDownloadUrl);
  const syncBrain = useServerFn(sendAssetToSecondBrain);

  const [title, setTitle] = useState("");
  const [folder, setFolder] = useState<AssetFolder>("other");
  const [sensitivity, setSensitivity] = useState<AssetSensitivity>("internal");
  const [tagsText, setTagsText] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmRestricted, setConfirmRestricted] = useState(false);

  useEffect(() => {
    if (!asset) return;
    setTitle(asset.title);
    setFolder(asset.folder);
    setSensitivity(asset.sensitivity);
    setTagsText(asset.tags.join(", "));
    setNotes(asset.notes ?? "");
    setConfirmRestricted(false);
  }, [asset]);

  if (!asset) return null;

  const onSave = async () => {
    setBusy(true);
    try {
      const tags = tagsText.split(",").map((t) => t.trim()).filter(Boolean);
      await saveAsset({ data: { assetId: asset.id, title, folder, sensitivity, tags, notes } });
      toast.success("File details saved.");
      onChanged();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save changes.");
    } finally {
      setBusy(false);
    }
  };

  const onToggleStar = async () => {
    setBusy(true);
    try {
      await saveAsset({ data: { assetId: asset.id, starred: !asset.starred } });
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  const onDownload = async () => {
    setBusy(true);
    try {
      const { url } = await fetchDownload({ data: { assetId: asset.id } });
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not open file.");
    } finally {
      setBusy(false);
    }
  };

  const onSendToBrain = async (approveRestricted = false) => {
    if (asset.sensitivity === "restricted" && !approveRestricted) {
      setConfirmRestricted(true);
      return;
    }
    setBusy(true);
    try {
      await syncBrain({ data: { assetId: asset.id, approveRestricted } });
      toast.success("Sent to Second Brain.");
      setConfirmRestricted(false);
      onChanged();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not send to Second Brain.");
    } finally {
      setBusy(false);
    }
  };

  const onArchive = async () => {
    setBusy(true);
    try {
      await removeAsset({ data: { assetId: asset.id } });
      toast.success("File removed from library.");
      onChanged();
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not remove file.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DeskDrawer open={open} title={asset.title} onClose={onClose}>
      <div className="space-y-4">
        {/* Preview */}
        <div className="office-panel overflow-hidden rounded-xl border border-line-200 bg-paper-0">
          {asset.thumbnailUrl ? (
            <img src={asset.thumbnailUrl} alt={asset.title} className="max-h-56 w-full object-contain bg-paper-100" />
          ) : (
            <div className="flex items-center gap-3 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-paper-100 text-gold-500">
                <FileText size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink-950">{asset.fileName}</p>
                <p className="text-xs text-ink-500">
                  {asset.kind.toUpperCase()} · {formatBytes(asset.sizeBytes)} · v{asset.version}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={busy} onClick={() => void onDownload()} className="btn-primary gap-1.5 px-3 py-1.5 text-xs">
            <Download size={13} /> Open / Download
          </button>
          <button
            type="button"
            disabled={busy || asset.brainStatus === "sent"}
            onClick={() => void onSendToBrain(false)}
            className="btn-accent gap-1.5 px-3 py-1.5 text-xs"
          >
            {asset.brainStatus === "sent" ? <Check size={13} /> : <Brain size={13} />}
            {asset.brainStatus === "sent" ? "In Second Brain" : "Send to Second Brain"}
          </button>
          <button type="button" disabled={busy} onClick={() => void onToggleStar()} className="btn-secondary gap-1.5 px-3 py-1.5 text-xs">
            <Star size={13} className={asset.starred ? "fill-gold-500 text-gold-500" : ""} />
            {asset.starred ? "Favourited" : "Favourite"}
          </button>
        </div>

        {confirmRestricted && (
          <div className="rounded-lg border border-line-200 bg-paper-0 p-3 text-xs text-ink-800">
            <p className="flex items-center gap-1.5 font-semibold text-ink-950">
              <ShieldAlert size={14} className="text-gold-500" /> Restricted file approval
            </p>
            <p className="mt-1 text-ink-600">
              Restricted files are hidden from AI by default. Confirm you want this file registered in your private Second Brain.
            </p>
            <div className="mt-2 flex gap-2">
              <button type="button" disabled={busy} onClick={() => void onSendToBrain(true)} className="btn-primary px-3 py-1 text-xs">
                Approve &amp; Send
              </button>
              <button type="button" onClick={() => setConfirmRestricted(false)} className="btn-ghost px-3 py-1 text-xs">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Metadata editor */}
        <div className="office-panel space-y-3 rounded-xl border border-line-200 bg-paper-0 p-4">
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-ink-700">Title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-line-200 bg-paper-50 px-3 py-1.5 text-sm text-ink-950"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-ink-700">Folder</span>
              <select
                value={folder}
                onChange={(e) => setFolder(e.target.value as AssetFolder)}
                className="w-full rounded-lg border border-line-200 bg-paper-50 px-2.5 py-1.5 text-xs text-ink-950"
              >
                {ASSET_FOLDERS.map((f) => (
                  <option key={f.id} value={f.id}>{f.label}</option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-medium text-ink-700">Sensitivity</span>
              <select
                value={sensitivity}
                onChange={(e) => setSensitivity(e.target.value as AssetSensitivity)}
                className="w-full rounded-lg border border-line-200 bg-paper-50 px-2.5 py-1.5 text-xs text-ink-950"
              >
                {ASSET_SENSITIVITIES.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1 text-xs">
            <span className="font-medium text-ink-700">Tags (comma separated)</span>
            <input
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="tourism, cabinet, q4"
              className="w-full rounded-lg border border-line-200 bg-paper-50 px-3 py-1.5 text-xs text-ink-950"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-medium text-ink-700">Notes</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-line-200 bg-paper-50 px-3 py-1.5 text-xs text-ink-950"
            />
          </label>

          <button type="button" disabled={busy} onClick={() => void onSave()} className="btn-primary px-3 py-1.5 text-xs">
            Save details
          </button>
        </div>

        {/* Use in a Chamber */}
        <div className="office-panel rounded-xl border border-line-200 bg-paper-0 p-4">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500">Use in a Chamber</h4>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {OFFICE_CHAMBERS.slice(0, 6).map((ch) => (
              <Link
                key={ch.code}
                to={`/console/${asset.countryCode}/chamber/${ch.slug}` as never}
                search={{ ministry: asset.ministrySlug, asset: asset.id } as never}
                className="rounded-md border border-line-200 px-2 py-1 text-[11px] text-ink-700 transition-colors hover:border-gold-500 hover:text-ink-950"
              >
                <span className="mr-1 font-mono text-[10px] font-semibold text-gold-500">{ch.code}</span>
                {ch.shortLabel}
              </Link>
            ))}
          </div>
        </div>

        {/* Provenance & Remove */}
        <div className="flex items-center justify-between border-t border-line-200 pt-3 text-[11px] text-ink-500">
          <div>
            Added by <strong className="text-ink-700">{asset.uploadedByName ?? "Official"}</strong> ·{" "}
            {new Date(asset.createdAt).toLocaleDateString()} · v{asset.version}
          </div>
          <button type="button" disabled={busy} onClick={() => void onArchive()} className="btn-ghost gap-1 px-2 py-1 text-xs text-[var(--signal-negative)]">
            <Trash2 size={12} /> Remove
          </button>
        </div>
      </div>
    </DeskDrawer>
  );
}