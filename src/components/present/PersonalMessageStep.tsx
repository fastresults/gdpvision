import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  getBriefingMessages,
  type BriefingMessageSlot,
  type BriefingMessagesPayload,
} from "@/lib/briefing-messages/messages.functions";
import { PersonalMessageSlotCard } from "./PersonalMessageSlotCard";

function hasContent(slot: BriefingMessageSlot): boolean {
  return Boolean(slot.photoUrl || slot.audioUrl || slot.transcriptFinal.trim());
}

export function PersonalMessageStep() {
  const fetchMessages = useServerFn(getBriefingMessages);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["briefing-messages"],
    queryFn: () => fetchMessages(),
    staleTime: 60_000,
  });

  if (isLoading || !data?.authorized) return null;

  const { isAdmin, slots } = data;
  const showRecipient = isAdmin || hasContent(slots.recipient);
  const showAdmin = isAdmin || hasContent(slots.admin);

  if (!showRecipient && !showAdmin) return null;

  function handleUpdated(next: BriefingMessageSlot) {
    queryClient.setQueryData<BriefingMessagesPayload>(["briefing-messages"], (prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        slots: { ...prev.slots, [next.slot]: next },
      };
    });
  }

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.26em] text-ink-500">
            Personal briefing note
          </div>
          <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.5rem)] leading-tight text-ink-950">
            A direct word before we begin.
          </h2>
        </div>
        {isAdmin && (
          <span className="border border-line-200 bg-paper-0 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-600">
            Admin editing enabled
          </span>
        )}
      </div>

      <div
        className={
          showRecipient && showAdmin
            ? "grid grid-cols-1 gap-6 md:grid-cols-[190px_1fr] xl:grid-cols-[190px_1fr_190px_1fr]"
            : "grid grid-cols-1 gap-6 md:grid-cols-[220px_1fr]"
        }
      >
        {showRecipient && (
          <PersonalMessageSlotCard
            slot={slots.recipient}
            heading="Message to you"
            placeholderName="Recipient name"
            placeholderRole="Title / Office"
            isAdmin={isAdmin}
            onUpdated={handleUpdated}
          />
        )}
        {showAdmin && (
          <PersonalMessageSlotCard
            slot={slots.admin}
            heading="From the presenter"
            placeholderName="Presenter name"
            placeholderRole="Title / Organisation"
            isAdmin={isAdmin}
            onUpdated={handleUpdated}
          />
        )}
      </div>
    </div>
  );
}