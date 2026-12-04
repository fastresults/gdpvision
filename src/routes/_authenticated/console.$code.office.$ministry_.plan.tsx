import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";

import { MinisterPlanPaper } from "@/components/office/plan/MinisterPlanPaper";
import { getMinisterOffice } from "@/lib/office/office.functions";

const officeQuery = (code: string, ministry: string) =>
  queryOptions({
    queryKey: ["minister-office", code, ministry],
    queryFn: () => getMinisterOffice({ data: { country_code: code, ministry_slug: ministry } }),
    staleTime: 30_000,
  });

export const Route = createFileRoute("/_authenticated/console/$code/office/$ministry_/plan")({
  validateSearch: z.object({ kpi: z.string().min(1).optional() }),
  head: ({ params }) => ({
    meta: [
      { title: `${params.ministry} · Growth & Progress Plan (${params.code}) — GDPVision` },
      { name: "description", content: `Executive growth and measurable progress plan for ${params.ministry} (${params.code}).` },
      { property: "og:title", content: `${params.ministry} · Growth & Progress Plan (${params.code}) — GDPVision` },
      { property: "og:description", content: `Executive growth and measurable progress plan for ${params.ministry} (${params.code}).` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async ({ params, context }) => {
    await context.queryClient.ensureQueryData(officeQuery(params.code, params.ministry));
  },
  errorComponent: ({ error }) => (
    <div className="border border-line-200 bg-paper-0 p-6 text-sm text-signal-negative">
      {error instanceof Error ? error.message : String(error)}
    </div>
  ),
  notFoundComponent: () => (
    <div className="border border-line-200 bg-paper-0 p-6 text-sm">This Growth Plan could not be found.</div>
  ),
  component: MinisterPlanPage,
});

function MinisterPlanPage() {
  const { code, ministry } = Route.useParams();
  const { kpi } = Route.useSearch();
  const { data: office } = useSuspenseQuery(officeQuery(code, ministry));

  return (
    <div className="min-h-screen bg-paper-50 px-4 py-6 md:px-8 print:bg-paper-0 print:p-0">
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="print:hidden">
          <Link
            to="/console/$code/office/$ministry"
            params={{ code, ministry }}
            className="btn-ghost inline-flex items-center gap-1.5 text-xs"
          >
            <ArrowLeft size={13} /> Back to Minister&apos;s Desk
          </Link>
        </div>
        <MinisterPlanPaper office={office} {...(kpi ? { focusKpiId: kpi } : {})} mode="full" />
      </div>
    </div>
  );
}