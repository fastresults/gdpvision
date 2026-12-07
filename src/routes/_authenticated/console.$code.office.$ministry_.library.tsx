import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { MinistryLibraryView } from "@/components/office/library/MinistryLibraryView";
import { getMinisterOffice } from "@/lib/office/office.functions";
import { officeThemeQuery } from "@/lib/office/theme.functions";

const officeQuery = (code: string, ministry: string) =>
  queryOptions({
    queryKey: ["minister-office", code, ministry],
    queryFn: () => getMinisterOffice({ data: { country_code: code, ministry_slug: ministry } }),
    staleTime: 30_000,
  });

export const Route = createFileRoute("/_authenticated/console/$code/office/$ministry_/library")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.ministry} · Ministry Vault (${params.code}) — GDPVision` },
      { name: "description", content: `Private document and digital asset library for ${params.ministry} (${params.code}).` },
      { property: "og:title", content: `${params.ministry} · Ministry Vault (${params.code}) — GDPVision` },
      { property: "og:description", content: `Private document and digital asset library for ${params.ministry} (${params.code}).` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { asset?: string } =>
    typeof search["asset"] === "string" && /^[0-9a-f-]{36}$/i.test(search["asset"]) ? { asset: search["asset"] } : {},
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
    <div className="border border-line-200 bg-paper-0 p-6 text-sm">This Ministry Vault could not be found.</div>
  ),
  component: MinistryLibraryPage,
});

function MinistryLibraryPage() {
  const { code, ministry } = Route.useParams();
  const { data: initialTheme } = useSuspenseQuery(officeThemeQuery());
  const { data } = useSuspenseQuery(officeQuery(code, ministry));
  const { asset } = Route.useSearch();
  return <MinistryLibraryView office={data} initialTheme={initialTheme} {...(asset ? { initialAssetId: asset } : {})} />;
}