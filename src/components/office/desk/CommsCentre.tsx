import { ExternalLink, Megaphone, PenLine } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";

import type { OfficeCommsDraft, OfficeSignal } from "@/lib/office/office.functions";

import { DeskPanel, relativeTime } from "./deskUi";

const P1 = new Set(["flagged", "escalated", "pinned"]);
const HIDDEN = new Set(["discarded", "duplicate", "error"]);

function lastFourteenDays(signals: OfficeSignal[]) {
  const out: Array<{ day: string; stories: number; p1: number }> = [];
  const today = new Date();
  for (let i = 13; i >= 0; i -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    out.push({ day: d.toLocaleDateString(undefined, { day: "numeric", month: "short" }), stories: 0, p1: 0 });
  }
  for (const s of signals) {
    if (!s.publishedAt || HIDDEN.has((s.state ?? "").toLowerCase())) continue;
    const pub = new Date(s.publishedAt);
    const diff = Math.floor(
      (new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() -
        new Date(pub.getFullYear(), pub.getMonth(), pub.getDate()).getTime()) /
        86_400_000,
    );
    const slot = out[13 - diff];
    if (!slot || diff < 0) continue;
    if (P1.has((s.state ?? "").toLowerCase())) slot.p1 += 1;
    else slot.stories += 1;
  }
  return out;
}

export function CommsCentre({
  signals,
  commsDrafts,
  onAsk,
}: {
  signals: OfficeSignal[];
  commsDrafts: OfficeCommsDraft[];
  onAsk: (prompt: string) => void;
}) {
  const visible = signals.filter((s) => !HIDDEN.has((s.state ?? "").toLowerCase()));
  const top = visible.find((s) => P1.has((s.state ?? "").toLowerCase())) ?? visible[0];
  const series = lastFourteenDays(signals);
  const drafts = commsDrafts.slice(0, 3);

  return (
    <DeskPanel
      title="Comms centre"
      icon={<Megaphone size={12} />}
      aside={
        <button
          type="button"
          onClick={() => onAsk("Draft a press statement responding to today's top storyline for my ministry.")}
          className="btn-accent gap-1 px-2.5 py-0.5 text-[11px]"
        >
          <PenLine size={11} /> New statement
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <div className="mb-1 flex items-baseline justify-between">
            <span className="text-[11px] text-ink-600">Coverage · last 14 days</span>
            <span className="text-[11px] tabular-nums text-ink-400">{visible.length} stories</span>
          </div>
          <div className="h-16">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <XAxis dataKey="day" hide />
                <Tooltip
                  cursor={{ fill: "var(--paper-100)" }}
                  contentStyle={{ background: "var(--paper-0)", border: "1px solid var(--line-200)", fontSize: 11 }}
                />
                <Bar dataKey="stories" stackId="a" fill="var(--ink-300)" isAnimationActive={false} />
                <Bar dataKey="p1" name="P1" stackId="a" fill="var(--signal-negative)" isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {top ? (
            <div className="mt-2 rounded-lg bg-paper-100 p-2.5">
              <span className="text-[10px] uppercase tracking-[0.16em] text-ink-500">Top storyline</span>
              <p className="mt-0.5 line-clamp-2 text-[13px] font-medium text-ink-950">{top.title}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onAsk(`Draft a short press line responding to: "${top.title}"`)}
                  className="btn-secondary px-2 py-0.5 text-[11px]"
                >
                  Draft response
                </button>
                {top.url && (
                  <a href={top.url} target="_blank" rel="noreferrer" className="btn-ghost gap-1 px-2 py-0.5 text-[11px]">
                    Source <ExternalLink size={10} />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-2 text-xs text-ink-500">No press coverage in the last 30 days.</p>
          )}
        </div>
        <div className="min-w-0">
          <span className="text-[11px] text-ink-600">Draft queue</span>
          {drafts.length === 0 ? (
            <p className="mt-2 text-xs text-ink-500">No drafts yet. Start one with “New statement”.</p>
          ) : (
            <ul className="mt-1 space-y-1.5">
              {drafts.map((d) => (
                <li key={d.id} className="rounded-lg border border-line-100 px-2.5 py-1.5">
                  <span className="block truncate text-[13px] text-ink-950">{d.title ?? "Untitled"}</span>
                  <span className="block truncate text-[11px] text-ink-500">
                    {[d.kind, d.channel, d.draftState].filter(Boolean).join(" · ")} · {relativeTime(d.updatedAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </DeskPanel>
  );
}
