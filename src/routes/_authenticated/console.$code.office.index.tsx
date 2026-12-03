import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";

import { OfficeThemeToggle } from "@/components/office/OfficeThemeToggle";
import { listMinisterOffices } from "@/lib/office/office.functions";
import { getOfficeTheme, type OfficeTheme } from "@/lib/office/theme.functions";

const officesQuery = (code: string) =>
  queryOptions({
    queryKey: ["minister-offices", code],
    queryFn: () => listMinisterOffices({ data: { country_code: code } }),
    staleTime: 30_000,
  });

const officeThemeQuery = () =>
  queryOptions({
    queryKey: ["office-theme"],
    queryFn: () => getOfficeTheme(),
    staleTime: 0,
  });

export const Route = createFileRoute("/_authenticated/console/$code/office/")({
  head: ({ params }) => ({
    meta: [
      { title: `Minister's Office · ${params.code} — GDPVision` },
      { name: "description", content: `Cabinet directory and individual ministerial offices for ${params.code}.` },
      { property: "og:title", content: `Minister's Office · ${params.code} — GDPVision` },
      { property: "og:description", content: `Cabinet directory and individual ministerial offices for ${params.code}.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async ({ params, context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(officesQuery(params.code)),
      context.queryClient.ensureQueryData(officeThemeQuery()),
    ]);
  },
  errorComponent: ({ error }) => (
    <div className="border border-line-200 bg-paper-0 p-6 text-sm text-[var(--signal-negative)]">
      {error instanceof Error ? error.message : String(error)}
    </div>
  ),
  notFoundComponent: () => <div className="border border-line-200 bg-paper-0 p-6 text-sm">No ministries found.</div>,
  component: CabinetOfficeIndex,
});

function CabinetOfficeIndex() {
  const { code } = Route.useParams();
  const { data: initialTheme } = useSuspenseQuery(officeThemeQuery());
  const [theme, setTheme] = useState<OfficeTheme>(initialTheme);
  const { data: ministries } = useSuspenseQuery(officesQuery(code));

  return (
    <div
      className={
        theme === "dark"
          ? "theme-office-dark -mx-4 -my-4 min-h-[calc(100vh-4rem)] space-y-6 p-4 transition-colors sm:-mx-6 sm:p-6"
          : "space-y-6 transition-colors"
      }
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-ink-500">
            Cabinet · {code.toUpperCase()}
          </p>
          <h1 className="mt-1 font-serif text-3xl text-ink-950">Minister&apos;s Office</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-600">
            One workspace per minister — numbers, problems, pledges, investment, signals, and Second Brain drafting in one place.
          </p>
        </div>
        <OfficeThemeToggle theme={theme} onChange={setTheme} />
      </div>

      {ministries.length === 0 ? (
        <div className="border border-line-200 bg-paper-0 p-6 text-sm text-ink-600">
          No ministries are configured for {code.toUpperCase()} yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ministries.map((m) => {
            const initials = (m.ministerName ?? m.name)
              .split(/\s+/)
              .slice(0, 2)
              .map((w) => w[0]?.toUpperCase() ?? "")
              .join("");
            return (
              <Link
                key={m.id}
                to="/console/$code/office/$ministry"
                params={{ code, ministry: m.slug }}
                className="group flex flex-col justify-between border border-line-200 bg-paper-0 p-5 transition hover:border-ink-950 hover:bg-paper-100"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    {m.portraitUrl ? (
                      <img
                        src={m.portraitUrl}
                        alt={m.ministerName ?? m.name}
                        className="h-12 w-12 shrink-0 border border-line-200 object-cover"
                      />
                    ) : (
                      <div className="grid h-12 w-12 shrink-0 place-items-center border border-line-200 bg-paper-100 font-serif text-base text-ink-800">
                        {initials}
                      </div>
                    )}
                    <ArrowUpRight
                      size={16}
                      className="shrink-0 text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-ink-950"
                    />
                  </div>
                  <h2 className="mt-3 font-serif text-lg leading-snug text-ink-950">
                    {m.ministerName ?? "Minister on file"}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-ink-700">{m.name}</p>
                  {m.mandate && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-500">{m.mandate}</p>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-line-100 pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
                  <span>GDP {m.sectorSharePct.toFixed(2)}%</span>
                  <span>{m.deliverableCount} deliverables</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}