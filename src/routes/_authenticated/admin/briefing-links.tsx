import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { Ban, Check, Copy, ExternalLink, Link2 } from "lucide-react";
import { toast } from "sonner";

import { SuperAdminShell } from "@/components/admin/SuperAdminShell";
import { StatStrip, WorkspaceHeader } from "@/components/workspace";
import {
  createBriefingLink,
  listBriefingLinks,
  revokeBriefingLink,
  type CreatedBriefingLink,
} from "@/lib/briefing-links/links.functions";
import {
  BRIEFING_LINK_TTL_HOURS,
  formatRemainingTime,
  getBriefingLinkStatus,
} from "@/lib/briefing-links/rules";

export const Route = createFileRoute("/_authenticated/admin/briefing-links")({
  head: () => ({
    meta: [
      { title: "Briefing Links — GDPVision Admin" },
      { name: "description", content: "Generate and manage 72-hour private links for the /present briefing." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Briefing Links — GDPVision Admin" },
      { property: "og:description", content: "Generate and manage 72-hour private links for the /present briefing." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BriefingLinksAdminPage,
});

function buildShareUrl(token: string): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}/b/${token}`;
  }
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

function BriefingLinksAdminPage() {
  const qc = useQueryClient();
  const listFn = useServerFn(listBriefingLinks);
  const createFn = useServerFn(createBriefingLink);
  const revokeFn = useServerFn(revokeBriefingLink);

  const [clientLabel, setClientLabel] = useState("");
  const [freshLink, setFreshLink] = useState<CreatedBriefingLink | null>(null);
  const [copied, setCopied] = useState(false);

  const { data: links = [], isLoading } = useQuery({
    queryKey: ["briefing-links"],
    queryFn: () => listFn(),
  });

  const createMut = useMutation({
    mutationFn: (label: string) => createFn({ data: { clientLabel: label } }),
    onSuccess: (created) => {
      setFreshLink(created);
      setClientLabel("");
      setCopied(false);
      qc.invalidateQueries({ queryKey: ["briefing-links"] });
      toast.success(`72-hour link generated for ${created.client_label}`);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not generate link");
    },
  });

  const revokeMut = useMutation({
    mutationFn: (id: string) => revokeFn({ data: { id } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["briefing-links"] });
      toast.success("Briefing link revoked");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not revoke link");
    },
  });

  function handleGenerate(e: FormEvent) {
    e.preventDefault();
    const trimmed = clientLabel.trim();
    if (!trimmed) {
      toast.error("Enter a client name first");
      return;
    }
    createMut.mutate(trimmed);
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

  const activeCount = links.filter((l) => getBriefingLinkStatus(l) === "active").length;
  const expiredCount = links.filter((l) => getBriefingLinkStatus(l) === "expired").length;
  const totalOpens = links.reduce((sum, l) => sum + (l.open_count ?? 0), 0);

  return (
    <SuperAdminShell
      eyebrow="People & Access"
      crumbs={[{ label: "Admin", to: "/admin" }, { label: "Briefing links" }]}
    >
      <div className="space-y-6">
        <WorkspaceHeader
          title="Briefing links"
          meta={`Private ${BRIEFING_LINK_TTL_HOURS}-hour client links for /present`}
          actions={
            <Link to="/present" className="btn-secondary inline-flex items-center gap-1.5">
              <ExternalLink className="h-3.5 w-3.5" />
              Open /present
            </Link>
          }
        />

        <StatStrip
          items={[
            { label: "Active links", value: String(activeCount) },
            { label: "Expired", value: String(expiredCount) },
            { label: "Total links", value: String(links.length) },
            { label: "Total opens", value: String(totalOpens) },
          ]}
        />

        <section className="border border-line-200 bg-paper-0 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-gold-500" />
            <h2 className="text-sm font-semibold text-ink-950">Generate public link</h2>
          </div>

          <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={clientLabel}
              onChange={(e) => setClientLabel(e.target.value)}
              placeholder="Client name (e.g. Ministry of Finance, St Lucia)"
              maxLength={140}
              className="flex-1 border border-line-200 bg-paper-0 px-3 py-2 text-sm text-ink-950 placeholder:text-ink-500 focus:border-ink-950 focus:outline-none"
            />
            <button
              type="submit"
              disabled={createMut.isPending}
              className="btn-primary whitespace-nowrap"
            >
              {createMut.isPending ? "Generating…" : "Generate public link"}
            </button>
          </form>

          {freshLink && (
            <div className="border border-gold-500/40 bg-paper-50 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">
                  Ready for {freshLink.client_label} · Expires in {BRIEFING_LINK_TTL_HOURS} hours
                </span>
                <span className="text-xs text-ink-600">
                  Copy now — the full token is shown only once.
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

        <section className="border border-line-200 bg-paper-0">
          <div className="border-b border-line-200 px-5 py-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-950">Issued links</h2>
            <span className="font-mono text-[11px] text-ink-500">{links.length} total</span>
          </div>

          {isLoading ? (
            <div className="p-6 text-sm text-ink-600">Loading briefing links…</div>
          ) : links.length === 0 ? (
            <div className="p-6 text-sm text-ink-600">
              No briefing links generated yet. Enter a client name above to create a 72-hour link.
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
                    <th className="px-4 py-2.5">Created</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-100">
                  {links.map((row) => {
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
                        <td className="px-4 py-3 text-xs text-ink-600">
                          {formatDateTime(row.created_at)}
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