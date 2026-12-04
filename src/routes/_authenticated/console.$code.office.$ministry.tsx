import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { MinisterOfficeView } from "@/components/office/MinisterOfficeView";
import { getMinisterOffice } from "@/lib/office/office.functions";
import { officeThemeQuery } from "@/lib/office/theme.functions";

const officeQuery = (code: string, ministry: string) =>
  queryOptions({
    queryKey: ["minister-office", code, ministry],
    queryFn: () => getMinisterOffice({ data: { country_code: code, ministry_slug: ministry } }),
    staleTime: 30_000,
  });

export const Route = createFileRoute("/_authenticated/console/$code/office/$ministry")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.ministry} · Minister's Office (${params.code}) — GDPVision` },
      { name: "description", content: `Minister's Desk: incoming, outgoing, diary, numbers, comms and Chamber tools for ${params.code}.` },
      { property: "og:title", content: `${params.ministry} · Minister's Office (${params.code}) — GDPVision` },
      { property: "og:description", content: `Minister's Desk: incoming, outgoing, diary, numbers, comms and Chamber tools for ${params.code}.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async ({ params, context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(officeQuery(params.code, params.ministry)),
      context.queryClient.ensureQueryData(officeThemeQuery()),
    ]);
  },
  errorComponent: ({ error }) => (
    <div className="border border-line-200 bg-paper-0 p-6 text-sm text-[var(--signal-negative)]">
      {error instanceof Error ? error.message : String(error)}
    </div>
  ),
  notFoundComponent: () => (
    <div className="border border-line-200 bg-paper-0 p-6 text-sm">This Minister&apos;s Office could not be found.</div>
  ),
  component: MinisterOfficePage,
});

function MinisterOfficePage() {
  const { code, ministry } = Route.useParams();
  const { data: initialTheme } = useSuspenseQuery(officeThemeQuery());
  const { data } = useSuspenseQuery(officeQuery(code, ministry));
  return <MinisterOfficeView office={data} initialTheme={initialTheme} />;
}