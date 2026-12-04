import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Archive, Calendar, Check, Clock, Copy, ExternalLink, Plus, Send, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { channelLabel, type OutgoingCampaign, type OutgoingItem } from "@/lib/office/desk";
import { archiveDuplicateVersions, archiveOutgoing, updateOutgoingStatus } from "@/lib/office/office.functions";

import { relativeTime } from "./deskUi";

const STANDARD_CHANNELS = [
  { id: "press_release", label: "Press release" },
  { id: "pm_statement", label: "PM statement" },
  { id: "x_thread", label: "X thread" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "cabinet_memo", label: "Cabinet memo" },
  { id: "radio_60", label: "Radio 60s" },
  { id: "op_ed_lede", label: "Op-ed lede" },
] as const;

export function CampaignDrawer({
  countryCode,
  campaign,
  focusVersionId,
  onChanged,
  onAsk,
}: {
  countryCode: string;
  campaign: OutgoingCampaign;
  focusVersionId?: string;
  onChanged: () => void;
  onAsk: (prompt: string) => void;
}) {
  const updateFn = useServerFn(updateOutgoingStatus);
  const archiveFn = useServerFn(archiveOutgoing);
  const dedupeFn = useServerFn(archiveDuplicateVersions);

  const [busy, setBusy] = useState<string | null>(null);
  const [scheduleId, setScheduleId] = useState<string | null>(null);
  const [scheduleVal, setScheduleVal] = useState("");
  const [sentId, setSentId] = useState<string | null>(null);
  const [sentUrl, setSentUrl] = useState("");
  const [addingChannel, setAddingChannel] = useState(false);

  const commsVersions = campaign.versions.filter((v): v is OutgoingItem & { commsId: string } => Boolean(v.commsId));
  const existingChannels = new Set(commsVersions.map((v) => (v.channel ?? "").toLowerCase()));
  const missingChannels = STANDARD_CHANNELS.filter((ch) => !existingChannels.has(ch.id));
  const unsentCommsIds = commsVersions.filter((v) => v.status !== "sent").map((v) => v.commsId);

  const run = async (key: string, fn: () => Promise<void>, okMsg: string) => {
    setBusy(key);
    try {
      await fn();
      toast.success(okMsg);
      onChanged();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update outgoing item");
    } finally {
      setBusy(null);
    }
  };

  const ordered = focusVersionId
    ? [...campaign.versions].sort((a, b) => (a.id === focusVersionId ? -1 : b.id === focusVersionId ? 1 : 0))
    : campaign.versions;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-500">
        <span>
          {campaign.chamber ? `Chamber ${campaign.chamber} · ` : ""}
          {campaign.counts.total} {campaign.counts.total === 1 ? "version" : "versions"} · {campaign.counts.sent} sent ·{" "}
          {relativeTime(campaign.latestAt)}
        </span>
        {campaign.stale && (
          <span className="inline-flex items-center gap-1 rounded-full border border-gold-500/40 bg-gold-500/10 px-2 py-0.5 text-[11px] font-medium text-gold-500">
            <Clock size={11} /> Stale (30+ days)
          </span>
        )}
      </div>

      {campaign.duplicateIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gold-500/40 bg-gold-500/10 px-3 py-2 text-xs text-ink-900">
          <span className="inline-flex items-center gap-1.5">
            <Copy size={13} className="text-gold-500" />
            {campaign.duplicateIds.length} duplicate channel {campaign.duplicateIds.length === 1 ? "draft" : "drafts"} found.
          </span>
          <button
            type="button"
            disabled={busy !== null}
            onClick={() =>
              void run(
                "dedupe",
                async () => {
                  await dedupeFn({ data: { countryCode, ids: campaign.duplicateIds } });
                },
                "Archived older duplicate drafts",
              )
            }
            className="btn-secondary px-2.5 py-1 text-[11px]"
          >
            Keep newest, archive others
          </button>
        </div>
      )}

      {commsVersions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {unsentCommsIds.length > 0 && (
            <button
              type="button"
              disabled={busy !== null}
              onClick={() =>
                void run(
                  "bulk-approve",
                  async () => {
                    await updateFn({ data: { countryCode, ids: unsentCommsIds, draftState: "review" } });
                  },
                  `Sent ${unsentCommsIds.length} drafts for approval`,
                )
              }
              className="btn-primary gap-1.5 px-3 py-1.5 text-xs"
            >
              <Send size={12} /> Send all for approval
            </button>
          )}
          {campaign.stale && unsentCommsIds.length > 0 && (
            <button
              type="button"
              disabled={busy !== null}
              onClick={() =>
                void run(
                  "bulk-stale",
                  async () => {
                    await archiveFn({ data: { countryCode, ids: unsentCommsIds } });
                  },
                  "Archived stale drafts",
                )
              }
              className="btn-secondary gap-1.5 px-3 py-1.5 text-xs"
            >
              <Archive size={12} /> Archive stale drafts
            </button>
          )}
          <button
            type="button"
            disabled={busy !== null}
            onClick={() =>
              void run(
                "bulk-archive",
                async () => {
                  await archiveFn({ data: { countryCode, ids: commsVersions.map((v) => v.commsId) } });
                },
                "Archived campaign",
              )
            }
            className="btn-ghost gap-1.5 px-3 py-1.5 text-xs"
          >
            <Archive size={12} /> Archive campaign
          </button>
          {missingChannels.length > 0 && (
            <button
              type="button"
              onClick={() => setAddingChannel((v) => !v)}
              className="btn-accent gap-1.5 px-3 py-1.5 text-xs"
            >
              <Plus size={12} /> Add channel
            </button>
          )}
        </div>
      )}

      {addingChannel && missingChannels.length > 0 && (
        <div className="rounded-lg border border-line-200 bg-paper-0 p-3">
          <p className="mb-2 text-xs text-ink-600">Pick a missing channel to draft from this plan (requires your approval):</p>
          <div className="flex flex-wrap gap-1.5">
            {missingChannels.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setAddingChannel(false);
                  onAsk(`Draft a ${ch.label} version for the "${campaign.title}" campaign in Chamber 05.`);
                }}
                className="btn-secondary px-2.5 py-1 text-xs"
              >
                + {ch.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <ul className="space-y-3">
        {ordered.map((v) => {
          const focused = v.id === focusVersionId;
          const cid = v.commsId;
          return (
            <li
              key={v.id}
              className={`office-panel rounded-xl border p-3.5 ${
                focused ? "border-gold-500 bg-paper-0" : "border-line-200 bg-paper-0"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-ink-950">{channelLabel(v.channel, v.kind)}</p>
                  <p className="text-xs text-ink-500">
                    {v.audience ? `${v.audience} · ` : ""}
                    Updated {relativeTime(v.at)}
                    {v.assignedReviewers && v.assignedReviewers.length > 0 ? ` · Reviewer: ${v.assignedReviewers[0]}` : ""}
                  </p>
                </div>
                <span className="rounded-full border border-line-200 px-2 py-0.5 text-[10px] font-medium capitalize text-ink-600">
                  {v.status.replace("_", " ")}
                </span>
              </div>

              {v.scheduledFor && (
                <p className="mt-1.5 text-xs text-ink-600">Scheduled: {new Date(v.scheduledFor).toLocaleString()}</p>
              )}
              {v.publishedUrl && (
                <a href={v.publishedUrl} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-xs text-gold-500 hover:underline">
                  Published link <ExternalLink size={11} />
                </a>
              )}

              {v.draftText && (
                <details open={focused} className="mt-2">
                  <summary className="cursor-pointer text-xs font-medium text-ink-600 hover:text-ink-950">Preview draft</summary>
                  <div className="mt-2 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-lg border border-line-100 bg-paper-50 p-3 text-xs leading-relaxed text-ink-800">
                    {v.draftText}
                  </div>
                </details>
              )}

              <div className="mt-3 flex flex-wrap gap-1.5">
                {cid && (
                  <Link
                    to="/console/$code/chamber/$chamber"
                    params={{ code: countryCode, chamber: "05" }}
                    className="btn-ghost gap-1 px-2.5 py-1 text-[11px]"
                  >
                    Open in Chamber 05 <ExternalLink size={11} />
                  </Link>
                )}
                {cid && v.status !== "sent" && (
                  <>
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() =>
                        void run(
                          `approve-${cid}`,
                          async () => {
                            await updateFn({ data: { countryCode, ids: [cid], draftState: "review" } });
                          },
                          `Sent ${channelLabel(v.channel, v.kind)} for approval`,
                        )
                      }
                      className="btn-secondary gap-1 px-2.5 py-1 text-[11px]"
                    >
                      <Send size={11} /> Send for approval
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setScheduleId(scheduleId === cid ? null : cid);
                        setSentId(null);
                      }}
                      className="btn-ghost gap-1 px-2.5 py-1 text-[11px]"
                    >
                      <Calendar size={11} /> Schedule
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSentId(sentId === cid ? null : cid);
                        setScheduleId(null);
                      }}
                      className="btn-ghost gap-1 px-2.5 py-1 text-[11px]"
                    >
                      <Check size={11} /> Mark sent
                    </button>
                  </>
                )}
                {cid && (
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() =>
                      void run(
                        `archive-${cid}`,
                        async () => {
                          await archiveFn({ data: { countryCode, ids: [cid] } });
                        },
                        `Archived ${channelLabel(v.channel, v.kind)}`,
                      )
                    }
                    className="btn-ghost gap-1 px-2.5 py-1 text-[11px]"
                  >
                    <Archive size={11} /> Archive
                  </button>
                )}
                {!cid && (
                  <button
                    type="button"
                    onClick={() => onAsk(`Improve and tighten "${v.title}".`)}
                    className="btn-accent gap-1 px-2.5 py-1 text-[11px]"
                  >
                    <Sparkles size={11} /> Improve this
                  </button>
                )}
              </div>

              {cid && scheduleId === cid && (
                <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-line-200 bg-paper-50 p-2">
                  <input
                    type="datetime-local"
                    value={scheduleVal}
                    onChange={(e) => setScheduleVal(e.target.value)}
                    className="rounded border border-line-200 bg-paper-0 px-2 py-1 text-xs text-ink-950"
                  />
                  <button
                    type="button"
                    disabled={!scheduleVal || busy !== null}
                    onClick={() =>
                      void run(
                        `sched-${cid}`,
                        async () => {
                          await updateFn({
                            data: { countryCode, ids: [cid], scheduledFor: new Date(scheduleVal).toISOString() },
                          });
                          setScheduleId(null);
                          setScheduleVal("");
                        },
                        "Scheduled",
                      )
                    }
                    className="btn-primary px-2.5 py-1 text-xs"
                  >
                    Save
                  </button>
                </div>
              )}

              {cid && sentId === cid && (
                <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-line-200 bg-paper-50 p-2">
                  <input
                    type="url"
                    placeholder="Published link (optional)"
                    value={sentUrl}
                    onChange={(e) => setSentUrl(e.target.value)}
                    className="min-w-0 flex-1 rounded border border-line-200 bg-paper-0 px-2 py-1 text-xs text-ink-950"
                  />
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() =>
                      void run(
                        `sent-${cid}`,
                        async () => {
                          await updateFn({
                            data: {
                              countryCode,
                              ids: [cid],
                              draftState: "released",
                              publishedUrl: sentUrl.trim() || null,
                            },
                          });
                          setSentId(null);
                          setSentUrl("");
                        },
                        "Marked as sent",
                      )
                    }
                    className="btn-primary px-2.5 py-1 text-xs"
                  >
                    Confirm sent
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}