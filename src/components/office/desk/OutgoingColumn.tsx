import { Loader2, Send } from "lucide-react";
import { useState } from "react";

import type { OutgoingItem, OutgoingStatus } from "@/lib/office/desk";

import { DeskPanel, EmptyNote, TabPills, relativeTime } from "./deskUi";

type Tab = "all" | "progress" | "draft" | "sent";

const STATUS: Record<OutgoingStatus, { label: string; cls: string }> = {
  drafting: { label: "Drafting", cls: "text-gold-500" },
  awaiting_approval: { label: "Awaiting you", cls: "text-signal-negative" },
  draft: { label: "Draft", cls: "text-ink-600" },
  ready: { label: "Ready", cls: "text-signal-positive" },
  sent: { label: "Sent", cls: "text-ink-400" },
};

function matches(tab: Tab, s: OutgoingStatus): boolean {
  if (tab === "all") return true;
  if (tab === "progress") return s === "drafting" || s === "awaiting_approval";
  if (tab === "draft") return s === "draft" || s === "ready";
  return s === "sent";
}

export function OutgoingColumn({ items, onOpen }: { items: OutgoingItem[]; onOpen: (item: OutgoingItem) => void }) {
  const [tab, setTab] = useState<Tab>("all");
  const visible = items.filter((i) => matches(tab, i.status));
  const n = (t: Tab) => items.filter((i) => matches(t, i.status)).length;

  return (
    <DeskPanel
      title="Outgoing"
      icon={<Send size={12} />}
      aside={<span className="text-[11px] tabular-nums text-ink-400">{items.length} items</span>}
      className="h-full"
    >
      <TabPills
        label="Outgoing filters"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "all", label: "All", count: items.length },
          { id: "progress", label: "In progress", count: n("progress") },
          { id: "draft", label: "Drafts & ready", count: n("draft") },
          { id: "sent", label: "Sent", count: n("sent") },
        ]}
      />
      {visible.length === 0 ? (
        <EmptyNote>Nothing leaving the office yet. Use a tool below or ask the assistant to draft something.</EmptyNote>
      ) : (
        <ul className="min-h-0 flex-1 divide-y divide-line-100 overflow-y-auto px-2 py-2">
          {visible.map((item) => {
            const st = STATUS[item.status];
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onOpen(item)}
                  className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-2 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-paper-100"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium text-ink-950">{item.title}</span>
                    <span className="mt-0.5 block truncate text-[11px] text-ink-500">
                      {item.chamber ? `Chamber ${item.chamber} · ` : ""}
                      {item.detail} · {relativeTime(item.at)}
                    </span>
                  </span>
                  <span className={`inline-flex shrink-0 items-center gap-1 self-center text-[11px] font-medium ${st.cls}`}>
                    {item.status === "drafting" && <Loader2 size={11} className="animate-spin motion-reduce:animate-none" />}
                    {st.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </DeskPanel>
  );
}
