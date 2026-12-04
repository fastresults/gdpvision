import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Check, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Explain } from "@/components/explain/Explain";
import {
  decideReputationReply,
  draftReputationReply,
  getMinistryReputation,
} from "@/lib/office/reputation.functions";

interface ReputationPanelProps {
  countryCode: string;
  ministryId: string;
  ministryName: string;
  ministerName?: string | null;
}

const ACTION_LABEL: Record<string, string> = {
  respond: "Respond",
  correct: "Correct the record",
  amplify: "Amplify",
  brief: "Brief the minister",
  monitor: "Monitor",
  ignore: "Ignore",
};

export function ReputationPanel({
  countryCode,
  ministryId,
  ministryName,
  ministerName,
}: ReputationPanelProps) {
  const queryClient = useQueryClient();
  const fetchRep = useServerFn(getMinistryReputation);
  const draftFn = useServerFn(draftReputationReply);
  const decideFn = useServerFn(decideReputationReply);

  const { data } = useQuery({
    queryKey: ["ministry-reputation", countryCode, ministryId],
    queryFn: () => fetchRep({ data: { countryCode, ministryId } }),
  });

  const draftMut = useMutation({
    mutationFn: (mentionId: string) =>
      draftFn({ data: { countryCode, ministryId, mentionId, ministryName, ministerName } }),
    onSuccess: () => {
      toast.success("AI reply drafted for approval.");
      queryClient.invalidateQueries({ queryKey: ["ministry-reputation", countryCode, ministryId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const approveMut = useMutation({
    mutationFn: (replyId: string) => decideFn({ data: { replyId, decision: "approved" } }),
    onSuccess: () => {
      toast.success("Reply approved.");
      queryClient.invalidateQueries({ queryKey: ["ministry-reputation", countryCode, ministryId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const summary = data?.summary;
  const mentions = data?.mentions.slice(0, 4) ?? [];
  const repliesByMention = new Map((data?.replies ?? []).map((r) => [r.mention_id, r]));

  return (
    <section className="rounded-xl border border-line-200 bg-paper-0 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
            Reputation &amp; Mentions
          </div>
          <h3 className="mt-1 font-serif text-[20px] text-ink-950">Minister Brand Pulse</h3>
        </div>
        <Link
          to="/admin/countries/$code/reputation"
          params={{ code: countryCode }}
          className="btn-ghost text-xs"
        >
          Open full desk →
        </Link>
      </div>

      {summary?.negativeSpike && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-signal-red/30 bg-signal-red/10 px-3 py-2 text-xs text-ink-950">
          <AlertTriangle size={14} className="shrink-0 text-signal-red" />
          <span>Negative spike detected in the last 48 hours — review P1 mentions below.</span>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-line-100 bg-paper-50 p-3">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
            <Explain id="office.reputation_score">Reputation</Explain>
          </div>
          <div className="mt-1 font-serif text-2xl tabular-nums text-ink-950">
            {summary ? `${summary.reputationScore}/100` : "—"}
          </div>
        </div>
        <div className="rounded-lg border border-line-100 bg-paper-50 p-3">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
            <Explain id="office.net_sentiment">Net sentiment</Explain>
          </div>
          <div className="mt-1 font-serif text-2xl tabular-nums text-ink-950">
            {summary ? `${summary.netSentiment > 0 ? "+" : ""}${summary.netSentiment}` : "—"}
          </div>
        </div>
        <div className="col-span-2 rounded-lg border border-line-100 bg-paper-50 p-3 sm:col-span-1">
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
            30-day mentions
          </div>
          <div className="mt-1 font-serif text-2xl tabular-nums text-ink-950">
            {summary?.totalMentions ?? 0}
          </div>
        </div>
      </div>

      {mentions.length === 0 ? (
        <p className="mt-4 text-xs text-ink-500">
          No mentions recorded yet. Add minister aliases or log press/social mentions on the full Reputation desk.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-line-100">
          {mentions.map((m) => {
            const reply = repliesByMention.get(m.id);
            return (
              <li key={m.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
                    <span className="rounded bg-paper-100 px-1.5 py-0.5 text-ink-950">{m.priority}</span>
                    <span>{m.source_tier}</span>
                    <span>{m.channel}</span>
                    <span>· {ACTION_LABEL[m.recommended_action] ?? m.recommended_action}</span>
                  </div>
                  {!reply ? (
                    <button
                      type="button"
                      disabled={draftMut.isPending}
                      onClick={() => draftMut.mutate(m.id)}
                      className="btn-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
                    >
                      <Sparkles size={12} /> Draft reply
                    </button>
                  ) : reply.status === "draft" ? (
                    <button
                      type="button"
                      disabled={approveMut.isPending}
                      onClick={() => approveMut.mutate(reply.id)}
                      className="btn-primary inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
                    >
                      <Check size={12} /> Approve reply
                    </button>
                  ) : (
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
                      {reply.status}
                    </span>
                  )}
                </div>
                <a
                  href={m.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block text-sm font-medium text-ink-950 hover:underline"
                >
                  {m.title}
                </a>
                {m.action_reason && <p className="mt-0.5 text-xs text-ink-500">{m.action_reason}</p>}
                {reply && (
                  <p className="mt-2 rounded border border-line-100 bg-paper-50 p-2 text-xs text-ink-700">
                    <span className="font-mono text-[10px] uppercase text-ink-500">AI draft: </span>
                    {reply.draft_text}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}