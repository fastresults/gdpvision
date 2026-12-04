import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Check, Plus, Sparkles, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { SuperAdminShell } from "@/components/admin/SuperAdminShell";
import { Explain } from "@/components/explain/Explain";
import { listMinisterOffices } from "@/lib/office/office.functions";
import {
  addMinisterAlias,
  decideReputationReply,
  deleteMinisterAlias,
  draftReputationReply,
  getMinistryReputation,
  updateReputationChannelMode,
  upsertReputationMention,
} from "@/lib/office/reputation.functions";
import type {
  MentionChannel,
  MentionSentiment,
  ReplyMode,
  RiskLevel,
  SourceTier,
} from "@/lib/office/reputation";

export const Route = createFileRoute("/_authenticated/admin/countries/$code/reputation")({
  head: ({ params }) => ({
    meta: [
      { title: `Minister Reputation Desk · ${params.code} · GDPVision` },
      { name: "description", content: "Press and social mentions, Net Sentiment score, and AI-assisted replies." },
      { property: "og:title", content: `Minister Reputation Desk · ${params.code}` },
      { property: "og:description", content: "Press and social mentions, Net Sentiment score, and AI-assisted replies." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CountryReputationPage,
});

const CHANNELS: Array<{ id: MentionChannel; label: string }> = [
  { id: "press", label: "Press" },
  { id: "x", label: "X (Twitter)" },
  { id: "facebook", label: "Facebook" },
  { id: "instagram", label: "Instagram" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "youtube", label: "YouTube" },
];

function CountryReputationPage() {
  const { code } = Route.useParams();
  const queryClient = useQueryClient();
  const listOffices = useServerFn(listMinisterOffices);
  const fetchRep = useServerFn(getMinistryReputation);
  const addAliasFn = useServerFn(addMinisterAlias);
  const delAliasFn = useServerFn(deleteMinisterAlias);
  const addMentionFn = useServerFn(upsertReputationMention);
  const setModeFn = useServerFn(updateReputationChannelMode);
  const draftFn = useServerFn(draftReputationReply);
  const decideFn = useServerFn(decideReputationReply);

  const { data: officesData } = useQuery({
    queryKey: ["minister-offices", code],
    queryFn: () => listOffices({ data: { country_code: code } }),
  });

  const ministries = officesData ?? [];
  const [selectedId, setSelectedId] = useState<string>("");
  const activeMinistry = ministries.find((m) => m.id === selectedId) ?? ministries[0];

  const repKey = ["ministry-reputation", code, activeMinistry?.id ?? ""];
  const { data: rep } = useQuery({
    queryKey: repKey,
    enabled: Boolean(activeMinistry?.id),
    queryFn: () => fetchRep({ data: { countryCode: code, ministryId: activeMinistry!.id } }),
  });

  const [aliasInput, setAliasInput] = useState("");
  const [mentionForm, setMentionForm] = useState({
    title: "",
    url: "",
    sourceName: "",
    channel: "press" as MentionChannel,
    sourceTier: "S2" as SourceTier,
    sentiment: "neutral" as MentionSentiment,
    riskLevel: "low" as RiskLevel,
    reach: "1000",
    topic: "",
    excerpt: "",
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: repKey });

  const addAliasMut = useMutation({
    mutationFn: () =>
      addAliasFn({ data: { countryCode: code, ministryId: activeMinistry!.id, alias: aliasInput } }),
    onSuccess: () => {
      setAliasInput("");
      toast.success("Alias saved.");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const delAliasMut = useMutation({
    mutationFn: (id: string) => delAliasFn({ data: { id } }),
    onSuccess: () => invalidate(),
  });

  const addMentionMut = useMutation({
    mutationFn: () =>
      addMentionFn({
        data: {
          countryCode: code,
          ministryId: activeMinistry!.id,
          title: mentionForm.title,
          url: mentionForm.url,
          sourceName: mentionForm.sourceName || "Direct intake",
          channel: mentionForm.channel,
          sourceTier: mentionForm.sourceTier,
          sentiment: mentionForm.sentiment,
          riskLevel: mentionForm.riskLevel,
          reach: Number(mentionForm.reach) || 0,
          topic: mentionForm.topic || undefined,
          excerpt: mentionForm.excerpt || undefined,
        },
      }),
    onSuccess: () => {
      setMentionForm((f) => ({ ...f, title: "", url: "", excerpt: "", topic: "" }));
      toast.success("Mention logged and triaged.");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const setModeMut = useMutation({
    mutationFn: (p: { channel: MentionChannel; replyMode: ReplyMode }) =>
      setModeFn({ data: { countryCode: code, ministryId: activeMinistry!.id, ...p } }),
    onSuccess: () => {
      toast.success("Channel reply mode updated.");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const draftMut = useMutation({
    mutationFn: (mentionId: string) =>
      draftFn({
        data: {
          countryCode: code,
          ministryId: activeMinistry!.id,
          mentionId,
          ministryName: activeMinistry!.name,
          ministerName: activeMinistry!.ministerName,
        },
      }),
    onSuccess: () => {
      toast.success("AI reply drafted.");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const decideMut = useMutation({
    mutationFn: (p: { replyId: string; decision: "approved" | "rejected" | "sent" }) =>
      decideFn({ data: p }),
    onSuccess: () => {
      toast.success("Reply updated.");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const summary = rep?.summary;
  const settingsByChannel = new Map((rep?.channelSettings ?? []).map((s) => [s.channel, s.reply_mode]));
  const repliesByMention = new Map((rep?.replies ?? []).map((r) => [r.mention_id, r]));

  return (
    <SuperAdminShell
      wide
      crumbs={[
        { label: "Countries", to: "/admin/countries" },
        { label: code, to: "/admin/countries/$code/ledger", params: { code } },
        { label: "Reputation" },
      ]}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line-200 pb-5">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500">
              Communicate · Minister Reputation Desk
            </div>
            <h1 className="mt-1 font-serif text-3xl text-ink-950">
              Press &amp; Social Reputation
            </h1>
            <p className="mt-1 text-sm text-ink-700">
              Mentions naming the minister, Chamber 05-style priority and action triage, Net Sentiment, and AI-drafted replies.
            </p>
          </div>
          {ministries.length > 0 && (
            <label className="flex flex-col gap-1 text-xs font-mono uppercase tracking-[0.16em] text-ink-500">
              Ministry
              <select
                value={activeMinistry?.id ?? ""}
                onChange={(e) => setSelectedId(e.target.value)}
                className="rounded-md border border-line-200 bg-paper-0 px-3 py-2 font-sans text-sm normal-case tracking-normal text-ink-950"
              >
                {ministries.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} {m.ministerName ? `— ${m.ministerName}` : ""}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {summary?.negativeSpike && (
          <div className="flex items-center gap-2 rounded-lg border border-signal-red/30 bg-signal-red/10 px-4 py-3 text-sm text-ink-950">
            <AlertTriangle size={16} className="shrink-0 text-signal-red" />
            <span>Negative spike detected in the last 48 hours. Review P1 mentions and brief the minister.</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-line-200 bg-paper-0 p-4">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
              <Explain id="office.reputation_score">Reputation score</Explain>
            </div>
            <div className="mt-2 font-serif text-3xl tabular-nums text-ink-950">
              {summary ? `${summary.reputationScore}/100` : "—"}
            </div>
          </div>
          <div className="rounded-xl border border-line-200 bg-paper-0 p-4">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
              <Explain id="office.net_sentiment">Net sentiment</Explain>
            </div>
            <div className="mt-2 font-serif text-3xl tabular-nums text-ink-950">
              {summary ? `${summary.netSentiment > 0 ? "+" : ""}${summary.netSentiment}` : "—"}
            </div>
            {summary?.deltaNetSentiment !== null && summary?.deltaNetSentiment !== undefined && (
              <div className="mt-1 text-xs text-ink-500">
                {summary.deltaNetSentiment >= 0 ? "+" : ""}
                {summary.deltaNetSentiment} vs prior 30d
              </div>
            )}
          </div>
          <div className="rounded-xl border border-line-200 bg-paper-0 p-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
              30-day breakdown
            </div>
            <div className="mt-2 flex items-baseline gap-4 text-sm tabular-nums">
              <span className="text-signal-green">{summary?.positiveCount ?? 0} pos</span>
              <span className="text-ink-500">{summary?.neutralCount ?? 0} neu</span>
              <span className="text-signal-red">{summary?.negativeCount ?? 0} neg</span>
            </div>
          </div>
          <div className="rounded-xl border border-line-200 bg-paper-0 p-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
              Top drivers
            </div>
            <div className="mt-2 space-y-1 text-xs text-ink-700">
              {(summary?.topDrivers ?? []).length === 0
                ? "No topic drivers yet."
                : summary!.topDrivers.slice(0, 3).map((d) => (
                    <div key={d.topic} className="flex justify-between gap-2">
                      <span className="truncate">{d.topic}</span>
                      <span className={d.direction === "lifting" ? "text-signal-green" : "text-signal-red"}>
                        {d.direction}
                      </span>
                    </div>
                  ))}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <section className="space-y-4">
            <div className="rounded-xl border border-line-200 bg-paper-0 p-5">
              <h2 className="font-serif text-xl text-ink-950">Mentions Feed</h2>
              <p className="mt-1 text-xs text-ink-500">
                Press scanning remains off until enabled in Media Scan. Connect X search or a listening service to pull public social mentions automatically, or log a mention below.
              </p>

              {(rep?.mentions ?? []).length === 0 ? (
                <p className="mt-4 text-sm text-ink-500">No mentions logged for this ministry yet.</p>
              ) : (
                <ul className="mt-4 divide-y divide-line-100">
                  {rep!.mentions.map((m) => {
                    const reply = repliesByMention.get(m.id);
                    return (
                      <li key={m.id} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
                            <span className="rounded bg-paper-100 px-1.5 py-0.5 font-semibold text-ink-950">
                              {m.priority}
                            </span>
                            <span>{m.source_tier}</span>
                            <span>{m.channel}</span>
                            <span>{m.sentiment}</span>
                            <span>· Action: {m.recommended_action}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={draftMut.isPending}
                              onClick={() => draftMut.mutate(m.id)}
                              className="btn-secondary inline-flex items-center gap-1 px-2.5 py-1 text-xs"
                            >
                              <Sparkles size={12} /> {reply ? "Redraft" : "Draft AI reply"}
                            </button>
                          </div>
                        </div>
                        <a
                          href={m.url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1.5 block text-base font-medium text-ink-950 hover:underline"
                        >
                          {m.title}
                        </a>
                        {m.excerpt && <p className="mt-1 text-sm text-ink-700">{m.excerpt}</p>}
                        {m.action_reason && (
                          <p className="mt-1 text-xs text-ink-500">{m.action_reason}</p>
                        )}
                        {reply && (
                          <div className="mt-3 rounded-lg border border-line-200 bg-paper-50 p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
                                AI reply · {reply.status} ({reply.mode})
                              </span>
                              {reply.status === "draft" && (
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => decideMut.mutate({ replyId: reply.id, decision: "approved" })}
                                    className="btn-primary inline-flex items-center gap-1 px-2.5 py-1 text-xs"
                                  >
                                    <Check size={12} /> Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => decideMut.mutate({ replyId: reply.id, decision: "rejected" })}
                                    className="btn-ghost inline-flex items-center gap-1 px-2 py-1 text-xs"
                                  >
                                    <X size={12} /> Reject
                                  </button>
                                </div>
                              )}
                            </div>
                            <p className="mt-2 text-sm text-ink-950">{reply.draft_text}</p>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!activeMinistry) return;
                addMentionMut.mutate();
              }}
              className="rounded-xl border border-line-200 bg-paper-0 p-5 space-y-3"
            >
              <h3 className="font-serif text-lg text-ink-950">Log a press or social mention</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  placeholder="Headline or post summary"
                  value={mentionForm.title}
                  onChange={(e) => setMentionForm((f) => ({ ...f, title: e.target.value }))}
                  className="rounded border border-line-200 bg-paper-0 px-3 py-2 text-sm"
                />
                <input
                  required
                  type="url"
                  placeholder="https://..."
                  value={mentionForm.url}
                  onChange={(e) => setMentionForm((f) => ({ ...f, url: e.target.value }))}
                  className="rounded border border-line-200 bg-paper-0 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Outlet or @handle"
                  value={mentionForm.sourceName}
                  onChange={(e) => setMentionForm((f) => ({ ...f, sourceName: e.target.value }))}
                  className="rounded border border-line-200 bg-paper-0 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Topic (e.g. Tourism, Budget)"
                  value={mentionForm.topic}
                  onChange={(e) => setMentionForm((f) => ({ ...f, topic: e.target.value }))}
                  className="rounded border border-line-200 bg-paper-0 px-3 py-2 text-sm"
                />
                <select
                  value={mentionForm.channel}
                  onChange={(e) => setMentionForm((f) => ({ ...f, channel: e.target.value as MentionChannel }))}
                  className="rounded border border-line-200 bg-paper-0 px-3 py-2 text-sm"
                >
                  {CHANNELS.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
                <select
                  value={mentionForm.sentiment}
                  onChange={(e) => setMentionForm((f) => ({ ...f, sentiment: e.target.value as MentionSentiment }))}
                  className="rounded border border-line-200 bg-paper-0 px-3 py-2 text-sm"
                >
                  <option value="positive">Positive</option>
                  <option value="neutral">Neutral</option>
                  <option value="negative">Negative</option>
                </select>
                <select
                  value={mentionForm.sourceTier}
                  onChange={(e) => setMentionForm((f) => ({ ...f, sourceTier: e.target.value as SourceTier }))}
                  className="rounded border border-line-200 bg-paper-0 px-3 py-2 text-sm"
                >
                  {(["S1", "S2", "S3", "S4", "S5"] as const).map((t) => (
                    <option key={t} value={t}>Tier {t}</option>
                  ))}
                </select>
                <select
                  value={mentionForm.riskLevel}
                  onChange={(e) => setMentionForm((f) => ({ ...f, riskLevel: e.target.value as RiskLevel }))}
                  className="rounded border border-line-200 bg-paper-0 px-3 py-2 text-sm"
                >
                  <option value="low">Low risk</option>
                  <option value="medium">Medium risk</option>
                  <option value="high">High risk</option>
                  <option value="crisis">Crisis</option>
                </select>
              </div>
              <button type="submit" disabled={addMentionMut.isPending} className="btn-primary text-xs">
                Add &amp; triage mention
              </button>
            </form>
          </section>

          <aside className="space-y-4">
            <div className="rounded-xl border border-line-200 bg-paper-0 p-5">
              <h3 className="font-serif text-lg text-ink-950">Minister aliases</h3>
              <p className="mt-1 text-xs text-ink-500">
                Names, titles, and handles matched across press and social feeds.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!aliasInput.trim() || !activeMinistry) return;
                  addAliasMut.mutate();
                }}
                className="mt-3 flex gap-2"
              >
                <input
                  value={aliasInput}
                  onChange={(e) => setAliasInput(e.target.value)}
                  placeholder="e.g. Hon. Minister, @handle"
                  className="min-w-0 flex-1 rounded border border-line-200 bg-paper-0 px-3 py-1.5 text-sm"
                />
                <button type="submit" className="btn-secondary inline-flex items-center gap-1 px-3 py-1.5 text-xs">
                  <Plus size={13} /> Add
                </button>
              </form>
              <ul className="mt-3 space-y-1.5">
                {(rep?.aliases ?? []).map((a) => (
                  <li key={a.id} className="flex items-center justify-between rounded bg-paper-50 px-2.5 py-1.5 text-xs">
                    <span>{a.alias}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${a.alias}`}
                      onClick={() => delAliasMut.mutate(a.id)}
                      className="text-ink-400 hover:text-signal-red"
                    >
                      <Trash2 size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-line-200 bg-paper-0 p-5">
              <h3 className="font-serif text-lg text-ink-950">AI reply modes</h3>
              <p className="mt-1 text-xs text-ink-500">
                Negative, political, legal, or crisis mentions always require a named official&apos;s approval.
              </p>
              <div className="mt-3 space-y-2.5">
                {CHANNELS.map((c) => {
                  const current = (settingsByChannel.get(c.id) as ReplyMode | undefined) ?? "approve";
                  return (
                    <div key={c.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-ink-950">{c.label}</span>
                      <select
                        value={current}
                        onChange={(e) =>
                          setModeMut.mutate({ channel: c.id, replyMode: e.target.value as ReplyMode })
                        }
                        className="rounded border border-line-200 bg-paper-0 px-2 py-1 text-xs"
                      >
                        <option value="suggest">Suggest only</option>
                        <option value="approve">Approve to send</option>
                        <option value="auto_send">Auto-send (low risk only)</option>
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </SuperAdminShell>
  );
}