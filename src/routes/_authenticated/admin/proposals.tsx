import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { AlertTriangle, Ban, Check, Clock, Copy, ExternalLink, Link2, Save, User } from "lucide-react";
import { toast } from "sonner";

import { SuperAdminShell } from "@/components/admin/SuperAdminShell";
import { StatStrip, WorkspaceHeader } from "@/components/workspace";
import { ProposalPeoplePanel } from "@/components/admin/ProposalPeoplePanel";
import {
  listBriefingPeopleSummary,
  type BriefingPersonSummary,
} from "@/lib/briefing-messages/messages.functions";
import {
  createBriefingLink,
  listBriefingLinks,
  listBriefingProposals,
  revokeBriefingLink,
  updateBriefingProposal,
  type CreatedBriefingLink,
} from "@/lib/briefing-links/links.functions";
import {
  formatRemainingTime,
  formatTtlLabel,
  getBriefingLinkStatus,
  PROPOSAL_SLOTS,
  TTL_PRESET_HOURS,
  type ProposalSlot,
} from "@/lib/briefing-links/rules";

export const Route = createFileRoute("/_authenticated/admin/proposals")({
  head: () => ({
    meta: [
      { title: "Proposals (1–5) — GDPVision Admin" },
      {
        name: "description",
        content: "Manage five active executive briefing proposals, personal messages, timers, and private client links.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Proposals (1–5) — GDPVision Admin" },
      {
        property: "og:description",
        content: "Manage five active executive briefing proposals, personal messages, timers, and private client links.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProposalsAdminPage,
});

function buildShareUrl(token: string): string {
  return `https://gdpvision.com/b/${token}`;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function personReadinessText(target?: BriefingPersonSummary): string {
  if (!target) return "Target not set";
  if (target.hasAudio) return "Message recorded";
  if (target.hasMessage && !target.hasPhoto) return "No photo yet";
  if (target.hasMessage) return "Message ready";
  if (target.displayName && !target.hasPhoto) return "No photo yet";
  if (target.displayName || target.hasPhoto) return "No message yet";
  return "Target not set";
}

function MiniAvatar({
  photoUrl,
  alt,
  inverted,
}: {
  photoUrl: string | null;
  alt: string;
  inverted: boolean;
}) {
  if (photoUrl) {
    return <img src={photoUrl} alt={alt} className="h-5 w-5 shrink-0 rounded-full object-cover" />;
  }
  return (
    <span
      className={
        inverted
          ? "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-paper-0/30 bg-paper-0/10 text-paper-0/70"
          : "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line-200 bg-paper-50 text-ink-500"
      }
    >
      <User className="h-3 w-3" />
    </span>
  );
}

function ProposalsAdminPage() {
  const qc = useQueryClient();
  const listProposalsFn = useServerFn(listBriefingProposals);
  const updateProposalFn = useServerFn(updateBriefingProposal);
  const listLinksFn = useServerFn(listBriefingLinks);
  const createLinkFn = useServerFn(createBriefingLink);
  const revokeLinkFn = useServerFn(revokeBriefingLink);
  const listPeopleFn = useServerFn(listBriefingPeopleSummary);

  const [selectedSlot, setSelectedSlot] = useState<ProposalSlot>(1);
  const [label, setLabel] = useState("Proposal 1");
  const [clientName, setClientName] = useState("");
  const [ttlHours, setTtlHours] = useState<number>(72);
  const [linkClientLabel, setLinkClientLabel] = useState("");
  const [useCustomExpiry, setUseCustomExpiry] = useState(false);
  const [customExpiryLocal, setCustomExpiryLocal] = useState("");
  const [freshLink, setFreshLink] = useState<CreatedBriefingLink | null>(null);
  const [copied, setCopied] = useState(false);

  const { data: proposals = [] } = useQuery({
    queryKey: ["briefing-proposals"],
    queryFn: () => listProposalsFn(),
  });

  const { data: links = [], isLoading: linksLoading } = useQuery({
    queryKey: ["briefing-links"],
    queryFn: () => listLinksFn(),
  });

  const { data: peopleSummaries = [] } = useQuery({
    queryKey: ["briefing-people-summary"],
    queryFn: () => listPeopleFn(),
    staleTime: 60_000,
  });

  const activeProposal = proposals.find((p) => p.slot === selectedSlot);

  useEffect(() => {
    if (!activeProposal) return;
    setLabel(activeProposal.label);
    setClientName(activeProposal.client_name);
    setTtlHours(activeProposal.link_ttl_hours);
    setLinkClientLabel(activeProposal.client_name);
    setUseCustomExpiry(false);
    setCustomExpiryLocal("");
    setFreshLink(null);
  }, [activeProposal?.slot, activeProposal?.updated_at]);

  const saveProposalMut = useMutation({
    mutationFn: () =>
      updateProposalFn({
        data: {
          slot: selectedSlot,
          label: label.trim() || `Proposal ${selectedSlot}`,
          clientName: clientName.trim(),
          linkTtlHours: ttlHours,
        },
      }),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: ["briefing-proposals"] });
      if (!linkClientLabel.trim() && updated.client_name) {
        setLinkClientLabel(updated.client_name);
      }
      toast.success(`Saved ${updated.label}`);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save proposal"),
  });

  const createMut = useMutation({
    mutationFn: (payload: {
      proposalSlot: ProposalSlot;
      clientLabel: string;
      ttlHours?: number;
      customExpiresAt?: string | null;
    }) => createLinkFn({ data: payload }),
    onSuccess: (created) => {
      setFreshLink(created);
      setCopied(false);
      qc.invalidateQueries({ queryKey: ["briefing-links"] });
      toast.success(`Link generated for ${created.client_label}`);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not generate link"),
  });

  const revokeMut = useMutation({
    mutationFn: (id: string) => revokeLinkFn({ data: { id } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["briefing-links"] });
      toast.success("Briefing link revoked");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not revoke link"),
  });

  function handleGenerate(e: FormEvent) {
    e.preventDefault();
    const trimmed = (linkClientLabel || clientName).trim();
    if (!trimmed) {
      toast.error("Enter a client name first");
      return;
    }
    if (useCustomExpiry) {
      if (!customExpiryLocal) {
        toast.error("Choose an expiry date and time");
        return;
      }
      const iso = new Date(customExpiryLocal).toISOString();
      createMut.mutate({ proposalSlot: selectedSlot, clientLabel: trimmed, customExpiresAt: iso });
      return;
    }
    createMut.mutate({ proposalSlot: selectedSlot, clientLabel: trimmed, ttlHours });
  }

  async function handleCopy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Briefing link copied");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Copy failed — select the link manually");
    }
  }

  const activeLinksAll = links.filter((l) => getBriefingLinkStatus(l) === "active");
  const totalOpens = links.reduce((sum, l) => sum + (l.open_count ?? 0), 0);
  const slotLinks = links.filter((l) => l.proposal_slot === selectedSlot);
  const selectedPeople = peopleSummaries.find((s) => s.proposalSlot === selectedSlot);
  const missingTargetItems: string[] = [];
  if (!selectedPeople?.recipient.displayName) missingTargetItems.push("target name");
  if (!selectedPeople?.recipient.hasPhoto) missingTargetItems.push("target photo");
  if (!selectedPeople?.recipient.hasMessage) missingTargetItems.push("target message");

  return (
    <SuperAdminShell
      eyebrow="People & Access"
      crumbs={[{ label: "Admin", to: "/admin" }, { label: "Proposals (1–5)" }]}
    >
      <div className="space-y-6">
        <WorkspaceHeader
          title="Proposals (1–5)"
          meta="Five active briefing slots sharing one deck, each with its own personal messages, timer, and short links"
          actions={
            <Link
              to="/present/$slot"
              params={{ slot: String(selectedSlot) }}
              className="btn-secondary inline-flex items-center gap-1.5"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open /present/{selectedSlot}
            </Link>
          }
        />

        <StatStrip
          items={[
            { label: "Proposal slots", value: "5" },
            { label: "Active links", value: String(activeLinksAll.length) },
            { label: "Total links", value: String(links.length) },
            { label: "Total opens", value: String(totalOpens) },
          ]}
        />

        {/* Five Proposal Slot Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {PROPOSAL_SLOTS.map((slot) => {
            const p = proposals.find((row) => row.slot === slot);
            const people = peopleSummaries.find((s) => s.proposalSlot === slot);
            const pLinks = links.filter((l) => l.proposal_slot === slot);
            const pActive = pLinks.filter((l) => getBriefingLinkStatus(l) === "active");
            const statusLabel =
              pActive.length > 0 ? "Active" : pLinks.length > 0 ? "Expired" : "Draft";
            const isSelected = slot === selectedSlot;
            const latestActive = pActive[0];

            return (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedSlot(slot)}
                className={
                  isSelected
                    ? "card-choice card-choice-active text-left p-4 space-y-2"
                    : "card-choice text-left p-4 space-y-2"
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={
                      isSelected
                        ? "font-mono text-[10px] uppercase tracking-[0.18em] text-paper-0/70"
                        : "font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500"
                    }
                  >
                    /present/{slot}
                  </span>
                  <span
                    className={
                      statusLabel === "Active"
                        ? "border border-gold-500/40 bg-paper-50 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-950"
                        : "border border-line-200 bg-paper-50 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-500"
                    }
                  >
                    {statusLabel}
                  </span>
                </div>
                <div
                  className={
                    isSelected
                      ? "font-semibold text-sm text-paper-0 truncate"
                      : "font-semibold text-sm text-ink-950 truncate"
                  }
                >
                  {p?.label ?? `Proposal ${slot}`}
                </div>
                <div
                  className={
                    isSelected
                      ? "text-xs text-paper-0/75 truncate"
                      : "text-xs text-ink-600 truncate"
                  }
                >
                  {p?.client_name || "No client assigned"}
                </div>
                <div
                  className={
                    isSelected
                      ? "space-y-1.5 border-t border-paper-0/15 pt-2 text-[11px] text-paper-0/85"
                      : "space-y-1.5 border-t border-line-100 pt-2 text-[11px] text-ink-700"
                  }
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <MiniAvatar
                      photoUrl={people?.recipient.photoUrl ?? null}
                      alt={people?.recipient.displayName || "Proposal target"}
                      inverted={isSelected}
                    />
                    <span className="truncate">
                      <span className={isSelected ? "text-paper-0/60" : "text-ink-500"}>For: </span>
                      {people?.recipient.displayName || "Target not set"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <MiniAvatar
                      photoUrl={people?.admin.photoUrl ?? null}
                      alt={people?.admin.displayName || "Presenter"}
                      inverted={isSelected}
                    />
                    <span className="truncate">
                      <span className={isSelected ? "text-paper-0/60" : "text-ink-500"}>From: </span>
                      {people?.admin.displayName || "Presenter not set"}
                    </span>
                  </div>
                  <div
                    className={isSelected ? "font-mono text-[10px] text-paper-0/65" : "font-mono text-[10px] text-ink-500"}
                  >
                    {personReadinessText(people?.recipient)}
                  </div>
                </div>
                <div
                  className={
                    isSelected
                      ? "pt-1 flex items-center justify-between text-[11px] font-mono text-paper-0/70"
                      : "pt-1 flex items-center justify-between text-[11px] font-mono text-ink-500"
                  }
                >
                  <span>{formatTtlLabel(p?.link_ttl_hours ?? 72)}</span>
                  <span>
                    {latestActive
                      ? formatRemainingTime(latestActive.expires_at)
                      : `${pLinks.length} links`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Proposal Settings */}
        <section className="border border-line-200 bg-paper-0 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gold-500" />
              <h2 className="text-sm font-semibold text-ink-950">
                Proposal {selectedSlot} settings &amp; default timer
              </h2>
            </div>
            <Link
              to="/present/$slot"
              params={{ slot: String(selectedSlot) }}
              className="btn-ghost inline-flex items-center gap-1.5 text-xs"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Preview /present/{selectedSlot}
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <label className="space-y-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
                Proposal label
              </span>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                maxLength={80}
                className="w-full border border-line-200 bg-paper-0 px-3 py-2 text-sm text-ink-950 focus:border-ink-950 focus:outline-none"
              />
            </label>

            <label className="space-y-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
                Client / Government
              </span>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Ministry of Finance, St Lucia"
                maxLength={140}
                className="w-full border border-line-200 bg-paper-0 px-3 py-2 text-sm text-ink-950 placeholder:text-ink-500 focus:border-ink-950 focus:outline-none"
              />
            </label>

            <div className="space-y-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
                Default link timer (hours)
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {TTL_PRESET_HOURS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setTtlHours(h)}
                    className={
                      ttlHours === h
                        ? "btn-primary px-2.5 py-1.5 text-xs"
                        : "btn-secondary px-2.5 py-1.5 text-xs"
                    }
                  >
                    {h === 168 ? "7d" : `${h}h`}
                  </button>
                ))}
                <input
                  type="number"
                  min={1}
                  max={720}
                  value={ttlHours}
                  onChange={(e) => setTtlHours(Math.max(1, Math.min(720, Number(e.target.value) || 72)))}
                  className="w-20 border border-line-200 bg-paper-0 px-2 py-1.5 font-mono text-xs text-ink-950 focus:border-ink-950 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={saveProposalMut.isPending}
              onClick={() => saveProposalMut.mutate()}
              className="btn-primary inline-flex items-center gap-1.5"
            >
              <Save className="h-3.5 w-3.5" />
              {saveProposalMut.isPending ? "Saving…" : "Save proposal settings"}
            </button>
          </div>
        </section>

        {/* Dedicated People Panel for Selected Proposal */}
        <ProposalPeoplePanel
          proposalSlot={selectedSlot}
          clientName={clientName}
          summaries={peopleSummaries}
        />

        {/* Generate Link for Selected Proposal */}
        <section className="border border-line-200 bg-paper-0 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-gold-500" />
              <h2 className="text-sm font-semibold text-ink-950">
                Generate client link for Proposal {selectedSlot}
              </h2>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-ink-700 cursor-pointer">
              <input
                type="checkbox"
                checked={useCustomExpiry}
                onChange={(e) => setUseCustomExpiry(e.target.checked)}
              />
              Use custom expiry date/time
            </label>
          </div>

          {missingTargetItems.length > 0 && (
            <div className="flex items-start gap-2.5 border border-gold-500/40 bg-paper-50 px-3.5 py-2.5 text-xs text-ink-800">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-500" />
              <span>
                Before sending Proposal {selectedSlot}: missing{" "}
                <strong>{missingTargetItems.join(", ")}</strong>. You can still generate a link, or
                fill those in above first.
              </span>
            </div>
          )}
          <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={linkClientLabel}
              onChange={(e) => setLinkClientLabel(e.target.value)}
              placeholder={clientName || "Recipient / Client name"}
              maxLength={140}
              className="flex-1 border border-line-200 bg-paper-0 px-3 py-2 text-sm text-ink-950 placeholder:text-ink-500 focus:border-ink-950 focus:outline-none"
            />
            {useCustomExpiry && (
              <input
                type="datetime-local"
                value={customExpiryLocal}
                onChange={(e) => setCustomExpiryLocal(e.target.value)}
                className="border border-line-200 bg-paper-0 px-3 py-2 text-sm text-ink-950 focus:border-ink-950 focus:outline-none"
              />
            )}
            <button
              type="submit"
              disabled={createMut.isPending}
              className="btn-primary whitespace-nowrap"
            >
              {createMut.isPending
                ? "Generating…"
                : useCustomExpiry
                  ? "Generate link"
                  : `Generate ${formatTtlLabel(ttlHours)} link`}
            </button>
          </form>

          {freshLink && freshLink.proposal_slot === selectedSlot && (
            <div className="border border-gold-500/40 bg-paper-50 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">
                  Proposal {freshLink.proposal_slot} · Ready for {freshLink.client_label} ·{" "}
                  {formatRemainingTime(freshLink.expires_at)}
                </span>
                <span className="text-xs text-ink-600">
                  Copy now — the full link is shown only once.
                </span>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <code className="flex-1 overflow-x-auto border border-line-200 bg-paper-0 px-3 py-2 font-mono text-xs text-ink-950">
                  {buildShareUrl(freshLink.token)}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopy(buildShareUrl(freshLink.token))}
                  className="btn-secondary inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy link"}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Issued Links for Selected Proposal */}
        <section className="border border-line-200 bg-paper-0">
          <div className="border-b border-line-200 px-5 py-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-950">
              Proposal {selectedSlot} issued links
            </h2>
            <span className="font-mono text-[11px] text-ink-500">{slotLinks.length} total</span>
          </div>

          {linksLoading ? (
            <div className="p-6 text-sm text-ink-600">Loading links…</div>
          ) : slotLinks.length === 0 ? (
            <div className="p-6 text-sm text-ink-600">
              No links generated for Proposal {selectedSlot} yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line-200 bg-paper-50 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-600">
                  <tr>
                    <th className="px-4 py-2.5">Client</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Expires</th>
                    <th className="px-4 py-2.5 text-right">Opens</th>
                    <th className="px-4 py-2.5">Last opened</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-100">
                  {slotLinks.map((row) => {
                    const status = getBriefingLinkStatus(row);
                    return (
                      <tr key={row.id} className="hover:bg-paper-50/60">
                        <td className="px-4 py-3 font-medium text-ink-950">
                          <div>{row.client_label}</div>
                          {row.created_by_email && (
                            <div className="text-xs font-normal text-ink-500">
                              by {row.created_by_email}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={
                              status === "active"
                                ? "inline-flex items-center border border-gold-500/40 bg-paper-50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-950"
                                : "inline-flex items-center border border-line-200 bg-paper-50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500"
                            }
                          >
                            {status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-ink-700">
                          <div>{status === "active" ? formatRemainingTime(row.expires_at) : "—"}</div>
                          <div className="text-ink-500">{formatDateTime(row.expires_at)}</div>
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-ink-950">
                          {row.open_count}
                        </td>
                        <td className="px-4 py-3 text-xs text-ink-600">
                          {formatDateTime(row.last_opened_at)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {status === "active" ? (
                            <button
                              type="button"
                              disabled={revokeMut.isPending}
                              onClick={() => revokeMut.mutate(row.id)}
                              className="btn-ghost inline-flex items-center gap-1 text-xs"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Revoke now
                            </button>
                          ) : (
                            <span className="text-xs text-ink-500">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </SuperAdminShell>
  );
}