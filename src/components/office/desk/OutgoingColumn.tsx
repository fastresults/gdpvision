import { Clock, Loader2, Send } from "lucide-react";
import { useMemo, useState } from "react";

import { channelLabel, groupOutgoing, type OutgoingCampaign, type OutgoingItem, type OutgoingStatus } from "@/lib/office/desk";

import { DeskPanel, EmptyNote, relativeTime } from "./deskUi";

type Tab = "all" | "progress" | "draft" | "sent";

const CHIP_TONE: Record<OutgoingStatus, string> = {
  drafting: "border-gold-500/40 bg-gold-500/10 text-gold-500",
  awaiting_approval: "border-signal-negative/40 bg-signal-negative/10 text-signal-negative",
  draft: "border-line-200 bg-paper-50 text-ink-700",
  ready: "border-signal-positive/40 bg-signal-positive/10 text-signal-positive",
  sent: "border-line-200 bg-paper-100 text-ink-400",
};

function matchesCampaign(tab: Tab, c: OutgoingCampaign): boolean {
  if (tab === "all") return true;
  if (tab === "progress") return c.counts.drafting > 0 || c.counts.awaitingApproval > 0;
  if (tab === "draft") return c.counts.draft > 0 || c.counts.ready > 0;
  return c.counts.sent > 0;
}

function campaignSummary(c: OutgoingCampaign): string {
  const { total, draft, ready, sent, drafting, awaitingApproval } = c.counts;
  if (total === 1) {
    if (drafting) return "Drafting";
    if (awaitingApproval) return "Awaiting approval";
    if (ready) return "Ready";
    if (sent) return "Sent";
    return "Draft";
  }
  const parts: string[] = [];
  if (draft > 0) parts.push(`${draft} of ${total} drafts`);
  if (ready > 0) parts.push(`${ready} ready`);
  if (drafting > 0) parts.push(`${drafting} drafting`);
  parts.push(`${sent} sent`);
  return parts.join(" · ");
}

export function OutgoingColumn({
  items,
  onOpenCampaign,
}: {
  items: OutgoingItem[];
  onOpenCampaign: (campaign: OutgoingCampaign, focusVersion?: OutgoingItem) => void;
}) {
  const [tab, setTab] = useState<Tab>("all");
  const campaigns = useMemo(() => groupOutgoing(items), [items]);
  const visible = campaigns.filter((c) => matchesCampaign(tab, c));

  const tabStats = (t: Tab) => {
    const list = campaigns.filter((c) => matchesCampaign(t, c));
    const vers = list.reduce((sum, c) => sum + c.versions.length, 0);
    return { campaigns: list.length, versions: vers };
  };

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: "all", label: "All" },
    { id: "progress", label: "In progress" },
    { id: "draft", label: "Drafts & ready" },
    { id: "sent", label: "Sent" },
  ];

  return (
    <DeskPanel
      title="Outgoing"
      icon={<Send size={12} />}
      aside={
        <span className="text-[11px] tabular-nums text-ink-400">
          {campaigns.length} {campaigns.length === 1 ? "campaign" : "campaigns"} ({items.length})
        </span>
      }
      className="h-full"
    >
      <div role="tablist" aria-label="Outgoing filters" className="flex flex-wrap gap-1 border-b border-line-100 px-3 py-2">
        {tabs.map((t) => {
          const active = tab === t.id;
          const stats = tabStats(t.id);
          return (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`rounded-full px-2.5 py-0.5 text-[11px] transition-colors ${
                active ? "border border-gold-500 font-medium text-ink-950" : "border border-line-200 text-ink-500 hover:text-ink-900"
              }`}
            >
              {t.label}{" "}
              <span className="tabular-nums opacity-75">
                {stats.campaigns}
                {stats.versions !== stats.campaigns ? ` (${stats.versions})` : ""}
              </span>
            </button>
          );
        })}
      </div>
      {visible.length === 0 ? (
        <EmptyNote>Nothing leaving the office yet. Use a tool below or ask the assistant to draft something.</EmptyNote>
      ) : (
        <ul className="min-h-0 flex-1 divide-y divide-line-100 overflow-y-auto px-2 py-2">
          {visible.map((c) => (
            <li key={c.key} className="py-2 first:pt-1">
              <div
                role="button"
                tabIndex={0}
                onClick={() => onOpenCampaign(c)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onOpenCampaign(c);
                  }
                }}
                className="w-full cursor-pointer rounded-lg px-2 py-2 text-left transition-colors hover:bg-paper-100"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="line-clamp-2 text-[13px] font-medium leading-snug text-ink-950">{c.title}</span>
                  {c.stale && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-gold-500/40 bg-gold-500/10 px-2 py-0.5 text-[10px] font-medium text-gold-500">
                      <Clock size={10} /> Stale
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-[11px] text-ink-500">
                  {c.chamber ? `Chamber ${c.chamber} · ` : ""}
                  {campaignSummary(c)} · {relativeTime(c.latestAt)}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {c.versions.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCampaign(c, v);
                      }}
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors hover:border-ink-900 ${CHIP_TONE[v.status]}`}
                    >
                      {v.status === "drafting" && <Loader2 size={9} className="animate-spin motion-reduce:animate-none" />}
                      {channelLabel(v.channel, v.kind)}
                    </button>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DeskPanel>
  );
}
