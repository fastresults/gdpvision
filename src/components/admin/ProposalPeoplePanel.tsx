import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Copy, ExternalLink, Users } from "lucide-react";
import { toast } from "sonner";
import { PersonalMessageSlotCard } from "@/components/present/PersonalMessageSlotCard";
import {
  copyBriefingPresenter,
  getBriefingMessages,
  type BriefingMessageSlot,
  type BriefingMessagesPayload,
  type ProposalPeopleSummary,
} from "@/lib/briefing-messages/messages.functions";
import type { ProposalSlot } from "@/lib/briefing-links/rules";

type Props = {
  proposalSlot: ProposalSlot;
  clientName: string;
  summaries: ProposalPeopleSummary[];
};

export function ProposalPeoplePanel({ proposalSlot, clientName, summaries }: Props) {
  const queryClient = useQueryClient();
  const fetchMessages = useServerFn(getBriefingMessages);
  const copyPresenterFn = useServerFn(copyBriefingPresenter);
  const queryKey = ["briefing-messages", proposalSlot] as const;

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () => fetchMessages({ data: { proposalSlot } }),
    staleTime: 60_000,
  });

  const copyMut = useMutation({
    mutationFn: (fromSlot: ProposalSlot) =>
      copyPresenterFn({ data: { fromSlot, toSlot: proposalSlot } }),
    onSuccess: (updated) => {
      handleUpdated(updated);
      toast.success("Presenter profile copied (message kept separate)");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not copy presenter"),
  });

  function handleUpdated(next: BriefingMessageSlot) {
    queryClient.setQueryData<BriefingMessagesPayload>(queryKey, (prev) => {
      if (!prev) return prev;
      return { ...prev, slots: { ...prev.slots, [next.slot]: next } };
    });
    queryClient.invalidateQueries({ queryKey: ["briefing-people-summary"] });
  }

  // Find a sensible source slot to copy presenter from (prefer Proposal 1, else first other slot with a presenter)
  const copySource =
    summaries.find(
      (s) =>
        s.proposalSlot !== proposalSlot &&
        s.proposalSlot === 1 &&
        (s.admin.displayName || s.admin.hasPhoto),
    ) ??
    summaries.find(
      (s) => s.proposalSlot !== proposalSlot && (s.admin.displayName || s.admin.hasPhoto),
    );

  return (
    <section className="border border-line-200 bg-paper-0">
      {/* Banner showing which proposal is being edited */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-200 bg-paper-50 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <Users className="h-4 w-4 text-gold-500" />
          <div>
            <div className="text-sm font-semibold text-ink-950">
              Editing Proposal {proposalSlot} ·{" "}
              {clientName.trim() ? `Client: ${clientName.trim()}` : "No client assigned yet"}
            </div>
            <p className="text-xs text-ink-600">
              Each proposal has its own target and presenter. Changes here apply only to Proposal{" "}
              {proposalSlot}.
            </p>
          </div>
        </div>
        <Link
          to="/present/$slot"
          params={{ slot: String(proposalSlot) }}
          className="btn-secondary inline-flex items-center gap-1.5 text-xs"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Preview as client
        </Link>
      </div>

      {isLoading || !data?.authorized ? (
        <div className="p-6 text-sm text-ink-600">Loading people for Proposal {proposalSlot}…</div>
      ) : (
        <div className="grid grid-cols-1 gap-6 p-5 xl:grid-cols-2">
          {/* Left: Proposal Target */}
          <div className="space-y-3 border border-line-200 bg-paper-50/50 p-4">
            <div className="flex items-center justify-between gap-2 border-b border-line-200 pb-2.5">
              <div>
                <h3 className="text-sm font-semibold text-ink-950">Proposal target</h3>
                <p className="text-xs text-ink-600">
                  The person this proposal is addressed to (never copied between proposals).
                </p>
              </div>
              <span className="border border-line-200 bg-paper-0 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-600">
                For
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[170px_1fr]">
              <PersonalMessageSlotCard
                proposalSlot={proposalSlot}
                slot={data.slots.recipient}
                heading="Proposal target"
                placeholderName="Target's name"
                placeholderRole="Title / Ministry"
                isAdmin={true}
                onUpdated={handleUpdated}
              />
            </div>
          </div>

          {/* Right: Presenter */}
          <div className="space-y-3 border border-line-200 bg-paper-50/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-200 pb-2.5">
              <div>
                <h3 className="text-sm font-semibold text-ink-950">Presenter</h3>
                <p className="text-xs text-ink-600">
                  Who is presenting this briefing. Photo and name can be reused across proposals.
                </p>
              </div>
              {copySource && (
                <button
                  type="button"
                  disabled={copyMut.isPending}
                  onClick={() => copyMut.mutate(copySource.proposalSlot)}
                  className="btn-secondary inline-flex items-center gap-1.5 text-xs"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copyMut.isPending
                    ? "Copying…"
                    : `Copy presenter from Proposal ${copySource.proposalSlot}`}
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[170px_1fr]">
              <PersonalMessageSlotCard
                proposalSlot={proposalSlot}
                slot={data.slots.admin}
                heading="Presenter"
                placeholderName="Presenter's name"
                placeholderRole="Title / Organisation"
                isAdmin={true}
                onUpdated={handleUpdated}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}