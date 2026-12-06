import { createFileRoute, redirect } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { LedgerShowcase } from "@/components/ledger/LedgerShowcase";
import { isValidProposalSlot } from "@/lib/briefing-links/rules";
import { getInstanceOverview } from "@/lib/ledger.functions";

export const Route = createFileRoute("/_authenticated/present/$slot_/ledger")({
  beforeLoad: ({ params }) => {
    if (!isValidProposalSlot(params.slot)) {
      throw redirect({ to: "/present/$slot/ledger", params: { slot: "1" } });
    }
  },
  head: ({ params }) => {
    const slotNum = isValidProposalSlot(params.slot) ? Number(params.slot) : 1;
    const title = `Antigua & Barbuda National Ledger — Proposal ${slotNum}`;
    const description = `Live Antigua & Barbuda National Ledger for Proposal ${slotNum}.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "robots", content: "noindex, nofollow" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(
      queryOptions({
        queryKey: ["ledger", "overview", "ATG"],
        queryFn: () => getInstanceOverview({ data: { countryCode: "ATG" } }),
      }),
    );
  },
  component: PresentSlotLedgerPage,
});

function PresentSlotLedgerPage() {
  const { slot } = Route.useParams();
  const fetchOverview = useServerFn(getInstanceOverview);
  const { data: overview } = useSuspenseQuery(
    queryOptions({
      queryKey: ["ledger", "overview", "ATG"],
      queryFn: () => fetchOverview({ data: { countryCode: "ATG" } }),
    }),
  );

  return (
    <LedgerShowcase
      overview={overview}
      code="ATG"
      mode="admin"
      backTo={{
        to: "/present/$slot",
        params: { slot },
        label: `Back to Proposal ${slot}`,
      }}
    />
  );
}