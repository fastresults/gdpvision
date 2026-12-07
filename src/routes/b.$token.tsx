import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, ShieldAlert } from "lucide-react";

import { PresentDeck } from "@/components/present/PresentDeck";
import { Wordmark } from "@/components/marketing/Wordmark";
import { redeemBriefingLink } from "@/lib/briefing-links/links.functions";

const TITLE = "GDPVision — Private Briefing";
const DESCRIPTION =
  "Private time-limited briefing link for GDPVision, the Economic Growth & Development Engine.";

export const Route = createFileRoute("/b/$token")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ params }) => redeemBriefingLink({ data: { token: params.token } }),
  component: BriefingLinkPage,
});

function BriefingLinkPage() {
  const result = Route.useLoaderData();
  const { token } = Route.useParams();

  if (result.ok) {
    return <PresentDeck proposalSlot={result.proposalSlot} shareToken={token} />;
  }

  const isExpired = result.reason === "expired";
  const isRevoked = result.reason === "revoked";

  return (
    <div className="min-h-screen bg-paper-50 text-ink-950 flex flex-col">
      <header className="border-b border-line-200 bg-paper-0 px-6 py-4">
        <div className="mx-auto max-w-4xl flex items-center justify-between">
          <Wordmark />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
            Private Briefing
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-lg border border-line-200 bg-paper-0 p-8 sm:p-10 space-y-5">
          <div className="flex items-center gap-3 text-gold-500">
            {isExpired ? <Clock className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
            <span className="font-mono text-[11px] uppercase tracking-[0.2em]">
              {isExpired
                ? "Link Expired"
                : isRevoked
                  ? "Link Revoked"
                  : "Link Unavailable"}
            </span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl leading-tight text-ink-950">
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