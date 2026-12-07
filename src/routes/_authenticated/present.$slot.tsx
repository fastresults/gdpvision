import { createFileRoute, redirect } from "@tanstack/react-router";

import { PresentDeck } from "@/components/present/PresentDeck";
import { isValidProposalSlot, type ProposalSlot } from "@/lib/briefing-links/rules";

export const Route = createFileRoute("/_authenticated/present/$slot")({
  beforeLoad: ({ params }) => {
    if (!isValidProposalSlot(params.slot)) {
      throw redirect({ to: "/present/$slot", params: { slot: "1" } });
    }
  },
  head: ({ params }) => {
    const slotNum = isValidProposalSlot(params.slot) ? Number(params.slot) : 1;
    const title = `GDPVision — Proposal ${slotNum} Briefing`;
    const description = `Private executive briefing deck for Proposal ${slotNum}.`;
    return {
      meta: [
        { title },
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { name: "description", content: description },
        { name: "robots", content: "noindex, nofollow" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: PresentSlotPage,
});

function PresentSlotPage() {
  const { slot } = Route.useParams();
  const proposalSlot = (isValidProposalSlot(slot) ? Number(slot) : 1) as ProposalSlot;
  return <PresentDeck proposalSlot={proposalSlot} />;
}