import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, ShieldAlert } from "lucide-react";

import { LedgerShowcase } from "@/components/ledger/LedgerShowcase";
import { Wordmark } from "@/components/marketing/Wordmark";
import { redeemBriefingLink } from "@/lib/briefing-links/links.functions";
import { getBriefingLedgerOverview } from "@/lib/present/ledger-public.functions";

const TITLE = "Antigua & Barbuda National Ledger — GDPVision Briefing";
const DESCRIPTION =
  "Live Antigua & Barbuda National Ledger inside a private GDPVision briefing link.";

export const Route = createFileRoute("/b/$token_/ledger")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ params }) => {
    const verification = await redeemBriefingLink({ data: { token: params.token } });
    if (!verification.ok) {
      return { ok: false as const, reason: verification.reason };
    }
    const overview = await getBriefingLedgerOverview({ data: { token: params.token } });
    return { ok: true as const, overview, token: params.token };
  },
  component: BriefingLedgerPage,
});

function BriefingLedgerPage() {
  const result = Route.useLoaderData();

  if (result.ok) {
    return (
      <LedgerShowcase
        overview={result.overview}
        code="ATG"
        mode="briefing"
        shareToken={result.token}
        backTo={{
          to: "/b/$token",
          params: { token: result.token },
          label: "Back to Proposal",
        }}
      />
    );
  }

  const isExpired = result.reason === "expired";
  const isRevoked = result.reason === "revoked";

  return (
    <div className="flex min-h-screen flex-col bg-paper-50 text-ink-950">
      <header className="border-b border-line-200 bg-paper-0 px-6 py-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Wordmark />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
            Private Briefing
          </span>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <div className="w-full max-w-lg space-y-5 border border-line-200 bg-paper-0 p-8 sm:p-10">
          <div className="flex items-center gap-3 text-gold-500">
            {isExpired ? <Clock className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
            <span className="font-mono text-[11px] uppercase tracking-[0.2em]">
              {isExpired ? "Link Expired" : isRevoked ? "Link Revoked" : "Link Unavailable"}
            </span>
          </div>

          <h1 className="font-serif text-2xl leading-tight text-ink-950 sm:text-3xl">
            {isExpired
              ? "This briefing link has expired."
              : isRevoked
                ? "This briefing link is no longer active."
                : "This briefing link could not be verified."}
          </h1>

          <p className="text-sm leading-relaxed text-ink-700">
            {isExpired
              ? "This private briefing link has reached its expiry time. Ask your GDPVision contact for a new link."
              : "Ask your GDPVision contact to generate a fresh briefing link."}
          </p>

          <div className="pt-2">
            <Link to="/" className="btn-secondary inline-flex items-center">
              Return to GDPVision
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}