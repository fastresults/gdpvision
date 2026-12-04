import { Inbox } from "lucide-react";
import { useState } from "react";

import type { IncomingItem, IncomingSource } from "@/lib/office/desk";

import { DeskPanel, EmptyNote, TabPills, UrgencyDot, relativeTime } from "./deskUi";

type Tab = "all" | IncomingSource;

const SOURCE_LABEL: Record<IncomingSource, string> = {
  approval: "To sign",
  cabinet: "Cabinet",
  press: "Press",
  brief: "Brief",
  pledge: "Pledge",
};

export function IncomingColumn({
  items,
  forcedTab,
  onOpen,
}: {
  items: IncomingItem[];
  forcedTab?: Tab | null;
  onOpen: (item: IncomingItem) => void;
}) {
  const [tab, setTab] = useState<Tab>("all");
  const activeTab = forcedTab ?? tab;
  const count = (s: IncomingSource) => items.filter((i) => i.source === s).length;
  const visible = activeTab === "all" ? items : items.filter((i) => i.source === activeTab);

  return (
    <DeskPanel
      title="Incoming"
      icon={<Inbox size={12} />}
      aside={<span className="text-[11px] tabular-nums text-ink-400">{items.length} items</span>}
      className="h-full"
    >
      <TabPills
        label="Incoming filters"
        value={activeTab}
        onChange={setTab}
        tabs={[
          { id: "all", label: "All", count: items.length },
          { id: "approval", label: "To sign", count: count("approval") },
          { id: "cabinet", label: "Cabinet", count: count("cabinet") },
          { id: "press", label: "Press", count: count("press") },
          { id: "brief", label: "Briefs", count: count("brief") },
          { id: "pledge", label: "Pledges", count: count("pledge") },
        ]}
      />
      {visible.length === 0 ? (
        <EmptyNote>Nothing here right now. New approvals, Cabinet papers and press items land here.</EmptyNote>
      ) : (
        <ul className="min-h-0 flex-1 divide-y divide-line-100 overflow-y-auto px-2 py-2">
          {visible.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onOpen(item)}
                className="group grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2.5 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-paper-100"
              >
                <UrgencyDot urgency={item.urgency} />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-ink-950">{item.title}</span>
                  <span className="mt-0.5 block truncate text-[11px] text-ink-500">
                    <span className="font-mono uppercase tracking-[0.12em] text-ink-600">{SOURCE_LABEL[item.source]}</span>
                    {" · "}
                    {item.detail}
                    {item.at ? ` · ${relativeTime(item.at)}` : ""}
                  </span>
                </span>
                <span className="shrink-0 self-center rounded-full border border-line-200 px-2 py-0.5 text-[11px] text-ink-700 group-hover:border-gold-500 group-hover:text-ink-950">
                  {item.actionLabel}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </DeskPanel>
  );
}
