import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import briefSpot from "@/assets/illustrations/bc-briefing-room.jpg.asset.json";
import { Explain } from "@/components/explain/Explain";
import { Illustration } from "@/components/marketing/Illustration";
import type { OfficeCommsDraft, OfficeSignal } from "@/lib/office/office.functions";

interface Props {
  signals: OfficeSignal[];
  commsDrafts: OfficeCommsDraft[];
  onDraftMessage: () => void;
}

function buildWeeklyPulse(signals: OfficeSignal[]) {
  const buckets = [
    { label: "Wk 1", positive: 0, neutral: 0, urgent: 0, sentiment: 0 },
    { label: "Wk 2", positive: 0, neutral: 0, urgent: 0, sentiment: 0 },
    { label: "Wk 3", positive: 0, neutral: 0, urgent: 0, sentiment: 0 },
    { label: "Wk 4", positive: 0, neutral: 0, urgent: 0, sentiment: 0 },
  ];
  const now = Date.now();
  signals.forEach((s, idx) => {
    const ts = s.publishedAt ? Date.parse(s.publishedAt) : NaN;
    const daysAgo = Number.isFinite(ts) ? Math.max(0, (now - ts) / 86_400_000) : (idx % 4) * 7;
    const weekIdx = Math.min(3, Math.max(0, 3 - Math.floor(daysAgo / 7.5)));
    const bucket = buckets[weekIdx];
    if (!bucket) return;
    if (s.state === "flagged" || s.state === "escalated" || s.state === "pinned") {
      bucket.urgent += 1;
    } else if (s.state === "reviewed" || s.state === "cleared") {
      bucket.positive += 1;
    } else {
      bucket.neutral += 1;
    }
  });
  for (const b of buckets) {
    const total = b.positive + b.neutral + b.urgent;
    b.sentiment = total > 0 ? Math.max(0, b.positive + b.neutral * 0.5 - b.urgent * 0.5) : 0;
  }
  return buckets;
}

export function PressPulse({ signals, commsDrafts, onDraftMessage }: Props) {
  const pulse = buildWeeklyPulse(signals);
  const topStory =
    signals.find((s) => s.state === "flagged" || s.state === "escalated" || s.state === "pinned") ?? signals[0];

  return (
    <section id="press" className="office-panel office-enter scroll-mt-24 border border-line-200 bg-paper-0 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-500">
          Press Pulse · Ch05 Signal Radar
        </h2>
        <Explain id="office.signal_pulse">
          <span className="font-mono text-xs tabular-nums text-ink-800">
            {signals.length} signals · {commsDrafts.length} drafts
          </span>
        </Explain>
      </div>

      {signals.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <Illustration src={briefSpot.url} variant="mark" />
          <div className="space-y-2">
            <p className="font-serif text-lg text-ink-950">Quiet press cycle (30 days)</p>
            <p className="text-sm text-ink-600">
              No recent press items linked to this ministry. Proactively draft a statement to set the narrative.
            </p>
            <button type="button" onClick={onDraftMessage} className="btn-secondary text-xs">
              Draft press statement
            </button>
          </div>
        </div>
      ) : (
        <>
          {topStory && (
            <div className="mt-2.5 border-l-2 border-gold-500 bg-paper-100/70 px-3 py-2">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold-500">Top storyline driving pulse</p>
              <p className="mt-0.5 line-clamp-1 text-xs font-medium text-ink-950">{topStory.title}</p>
            </div>
          )}

          <div className="mt-3 h-36 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={pulse} margin={{ top: 6, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line-100)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--ink-500)" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--ink-500)" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "var(--paper-0)",
                    border: "1px solid var(--line-200)",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="positive" stackId="a" name="Cleared" fill="var(--signal-positive)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="neutral" stackId="a" name="Standard" fill="var(--ink-400)" />
                <Bar dataKey="urgent" stackId="a" name="Flagged" fill="var(--signal-negative)" radius={[3, 3, 0, 0]} />
                <Line
                  type="monotone"
                  dataKey="sentiment"
                  name="Sentiment trend"
                  stroke="var(--office-live, var(--gold-500))"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "var(--office-live, var(--gold-500))" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <ul className="mt-3 divide-y divide-line-100">
            {signals.slice(0, 3).map((s) => (
              <li key={s.id} className="py-2 text-xs">
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer" className="font-medium text-ink-950 hover:underline">
                    {s.title}
                  </a>
                ) : (
                  <p className="font-medium text-ink-950">{s.title}</p>
                )}
                {s.excerpt && <p className="mt-0.5 line-clamp-1 text-ink-500">{s.excerpt}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}