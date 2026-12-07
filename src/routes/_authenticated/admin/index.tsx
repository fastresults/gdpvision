import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";

import { SuperAdminShell } from "@/components/admin/SuperAdminShell";
import { getAdminOverviewCounts, listCountries } from "@/lib/admin.functions";
import {
  ADMIN_NAV_GROUPS,
  COUNTRY_WORKSPACE_PRIMARY,
  readSelectedAdminCountry,
} from "@/lib/admin/nav";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Overview — GDPVision" },
      { name: "robots", content: "noindex" },
      {
        name: "description",
        content: "GDPVision super-admin overview with task-based navigation and live counts.",
      },
    ],
  }),
  component: AdminOverviewPage,
});

function AdminOverviewPage() {
  const { data: counts } = useQuery({
    queryKey: ["admin-overview-counts"],
    queryFn: () => getAdminOverviewCounts(),
    staleTime: 60_000,
  });

  const { data: countries = [] } = useQuery({
    queryKey: ["admin-nav-countries"],
    queryFn: () => listCountries(),
    staleTime: 5 * 60_000,
  });

  const activeCountry = readSelectedAdminCountry("ATG");
  const activeCountryName =
    countries.find((c) => c.code === activeCountry)?.name ?? activeCountry;

  const stats = [
    { label: "Countries", value: counts?.countries ?? "—", to: "/admin/countries" },
    { label: "Pending invitations", value: counts?.pendingInvitations ?? "—", to: "/admin/invitations" },
    { label: "Active proposal links", value: counts?.activeProposalLinks ?? "—", to: "/admin/proposals" },
    { label: "Published events", value: counts?.publishedEvents ?? "—", to: "/events-admin" },
  ];

  return (
    <SuperAdminShell eyebrow="Admin · Overview">
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-950">Admin Overview</h1>
          <p className="mt-1 text-sm text-ink-600">
            Jump straight to any country workspace, Chamber, proposal or system tool. Press{" "}
            <kbd className="rounded border border-line-200 bg-paper-0 px-1.5 py-0.5 font-mono text-[11px] text-ink-700">
              ⌘K
            </kbd>{" "}
            anywhere to search.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => (
            <Link
              key={s.label}
              to={s.to as never}
              className="rounded-lg border border-line-200 bg-paper-0 p-4 transition-colors hover:border-ink-400"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
                {s.label}
              </div>
              <div className="mt-1.5 text-2xl font-semibold tabular-nums text-ink-950">
                {s.value}
              </div>
            </Link>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <section className="rounded-lg border border-line-200 bg-paper-0 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500">
                Country Workspace · {activeCountry}
              </h2>
              <Link
                to="/admin/countries"
                className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold-500 hover:underline"
              >
                All countries
              </Link>
            </div>
            <p className="mt-1.5 text-[13px] text-ink-600">
              Direct access to {activeCountryName}&apos;s brief, ledger, onboarding and Chambers 01–10.
            </p>
            <ul className="mt-4 space-y-1.5 border-t border-line-100 pt-3">
              {COUNTRY_WORKSPACE_PRIMARY.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.to as never}
                    params={{ code: activeCountry } as never}
                    className="group flex items-center justify-between rounded px-2 py-1 text-[13px] text-ink-800 hover:bg-paper-50 hover:text-ink-950"
                  >
                    <span>{item.label}</span>
                    <ArrowRight size={13} className="text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-950" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {ADMIN_NAV_GROUPS.map((group) => (
            <section key={group.id} className="rounded-lg border border-line-200 bg-paper-0 p-5">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500">
                {group.label}
              </h2>
              <p className="mt-1.5 text-[13px] text-ink-600">{group.description}</p>
              <ul className="mt-4 space-y-1.5 border-t border-line-100 pt-3">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to as never}
                      className="group flex items-center justify-between rounded px-2 py-1 text-[13px] text-ink-800 hover:bg-paper-50 hover:text-ink-950"
                    >
                      <span>{link.label}</span>
                      <ArrowRight size={13} className="text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-950" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </SuperAdminShell>
  );
}