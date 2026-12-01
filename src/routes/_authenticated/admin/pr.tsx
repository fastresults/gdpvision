import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Newspaper, PenLine } from "lucide-react";

import { SuperAdminShell } from "@/components/admin/SuperAdminShell";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import { listInstanceBindings } from "@/lib/ledger.functions";

// PR desk front door: the two surfaces a communications team actually works in
// — the press scan that feeds the Second Brain, and the comms library where
// releases are drafted, reviewed and released. Comms is country-scoped, so the
// link follows the default bound country the same way the narrative routes do.

const bindingsQuery = queryOptions({
  queryKey: ["instance-bindings"],
  queryFn: () => listInstanceBindings(),
});

export const Route = createFileRoute("/_authenticated/admin/pr")({
  head: () => ({
    meta: [
      { title: "PR Desk — GDPVision" },
      {
        name: "description",
        content: "Media scan and comms library in one place for the public relations desk.",
      },
      { property: "og:title", content: "PR Desk — GDPVision" },
      {
        property: "og:description",
        content: "Media scan and comms library in one place for the public relations desk.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(bindingsQuery),
  component: PrDeskPage,
});

function PrDeskPage() {
  const { data: bindings } = useSuspenseQuery(bindingsQuery);
  const code =
    bindings.find((b) => b.is_default)?.country_code ?? bindings[0]?.country_code ?? null;

  return (
    <SuperAdminShell eyebrow="Public relations">
      <SectionHeader
        eyebrow="PR Desk"
        title="Media scan and comms, in one place"
        lede="Start from what the press is actually saying, then draft, review and release the response. Both surfaces below draw on the same sovereign corpus."
      />

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <article className="card-choice flex flex-col gap-5 p-7">
          <div className="flex items-center gap-3">
            <Newspaper className="h-5 w-5 text-ink-500" aria-hidden />
            <h2 className="font-serif text-2xl text-ink-950">Media Scan</h2>
          </div>
          <p className="text-sm leading-relaxed text-ink-700">
            Run and monitor the Caribbean press scan: which outlets are being read, what came in
            since the last pass, and which countries still need a headline GDP or political story.
            Everything promoted here is saved to the Second Brain with its source attached.
          </p>
          <div className="mt-auto">
            <Link to="/admin/media-scan" className="btn-primary">
              Open media scan
            </Link>
          </div>
        </article>

        <article className="card-choice flex flex-col gap-5 p-7">
          <div className="flex items-center gap-3">
            <PenLine className="h-5 w-5 text-ink-500" aria-hidden />
            <h2 className="font-serif text-2xl text-ink-950">Comms Library</h2>
          </div>
          <p className="text-sm leading-relaxed text-ink-700">
            Draft releases, statements and talking points, then move them through review, approval
            and release. Every figure re-verifies against the live Ledger at approval time.
          </p>
          <div className="mt-auto">
            {code ? (
              <Link
                to="/admin/countries/$code/narrative/library"
                params={{ code }}
                className="btn-secondary"
              >
                Open comms library · {code}
              </Link>
            ) : (
              <Link to="/admin/countries" className="btn-secondary">
                Choose a country first
              </Link>
            )}
          </div>
        </article>
      </div>
    </SuperAdminShell>
  );
}
