// Country Console layout — country-user chrome. Minimal: header + content +
// a persistent 4-rail bottom tab bar. No hamburger, no drawer.

import { createFileRoute, Link, Outlet, useParams, useRouterState } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { FileText, Home, MessageCircle, Radar, Send } from "lucide-react";

import { getMyCountryStatus } from "@/lib/country-admin.functions";
import { CARICOM_OECS_REGISTRY } from "@/lib/caricom-registry";
import { Wordmark } from "@/components/marketing/Wordmark";
import { NavControls } from "@/components/nav/NavControls";
import { CountrySwitcher } from "@/components/console/CountrySwitcher";
import { WorkspaceRail } from "@/components/workspace";
import { useImpersonation } from "@/lib/impersonation";
import { scrollToTop } from "@/lib/utils";

const statusQuery = queryOptions({
  queryKey: ["my-country-status"],
  queryFn: () => getMyCountryStatus(),
});

export const Route = createFileRoute("/_authenticated/console")({
  head: () => ({
    meta: [{ title: "Your console — GDPVision" }, { name: "robots", content: "noindex" }],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(statusQuery);
    return null;
  },
  component: ConsoleLayout,
});

function countryLabel(code: string): string | null {
  return CARICOM_OECS_REGISTRY.find((n) => n.code === code.toUpperCase())?.name ?? null;
}

function ConsoleLayout() {
  const { data: status } = useSuspenseQuery(statusQuery);
  const params = useParams({ strict: false }) as { code?: string };
  const { state: viewAs } = useImpersonation();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const code =
    params.code ??
    viewAs?.country_code ??
    status.bindings.find((b) => b.is_default)?.country_code ??
    status.bindings[0]?.country_code ??
    null;

  const countryName =
    status.bindings.find((b) => b.country_code === code)?.name ??
    (code ? countryLabel(code) : null);
  const isAgency = status.isGlobalAdmin && !viewAs;

  type Tab = {
    to:
      | "/console/$code"
      | "/console/$code/study"
      | "/console/$code/ask"
      | "/console/$code/request/new";
    label: string;
    icon: typeof Home;
    isActive: boolean;
    primary?: boolean;
  };
  const tabs: Tab[] = code
    ? [
        {
          to: "/console/$code",
          label: "Brief",
          icon: Home,
          isActive: pathname === `/console/${code}`,
        },
        {
          to: "/console/$code/study",
          label: "Study",
          icon: FileText,
          isActive:
            pathname.startsWith(`/console/${code}/study`) ||
            pathname.startsWith(`/console/${code}/requests`),
        },
        {
          to: "/console/$code/ask",
          label: "Ask",
          icon: MessageCircle,
          isActive: pathname.startsWith(`/console/${code}/ask`),
        },
        {
          to: "/console/$code/request/new",
          label: "Send",
          icon: Send,
          isActive: pathname.startsWith(`/console/${code}/request/`),
          primary: true,
        },
      ]
    : [];

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink-950">
      <header className="sticky top-0 z-20 border-b border-line-200 bg-canvas/85 backdrop-blur">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              to="/console/$code"
              params={{ code: code ?? "" }}
              className="shrink-0"
              onClick={() => scrollToTop()}
            >
              <Wordmark className="text-ink-950" />
            </Link>
            <NavControls />
            {code && (
              <CountrySwitcher
                code={code}
                name={countryName}
                isGlobalAdmin={status.isGlobalAdmin}
                bindings={status.bindings.map((b) => ({
                  code: b.country_code,
                  name: b.name ?? countryLabel(b.country_code),
                }))}
              />
            )}
          </div>
          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            {code && (
              <Link
                to="/admin/countries/$code/godseye"
                params={{ code }}
                aria-label="Sovereign Eye"
                className="shrink-0 text-ink-500 transition-colors hover:text-ink-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-500"
                onClick={() => scrollToTop()}
              >
                <Radar size={20} strokeWidth={1.5} />
              </Link>
            )}
            {isAgency && (
              <Link
                to="/home"
                className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500 hover:text-ink-950"
              >
                ← All countries
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {code && <WorkspaceRail code={code} pathname={pathname} />}
        <main className="min-w-0 flex-1 px-4 py-4 pb-24 sm:px-6 sm:py-5 lg:pb-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile bottom tab bar — hidden on desktop where WorkspaceRail is persistent */}
      {code && (
        <nav
          aria-label="Primary"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line-200 bg-canvas/90 backdrop-blur lg:hidden"
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <div className="mx-auto grid max-w-6xl grid-cols-4">
            {tabs.map((t) => {
              const Icon = t.icon;
              const base =
                "flex min-h-[64px] flex-col items-center justify-center gap-1 px-2 py-2 text-[10px] font-mono uppercase tracking-[0.18em] transition-colors";
              if (t.primary) {
                return (
                  <Link
                    key={t.to}
                    to={t.to}
                    params={{ code }}
                    className={`${base} btn-primary rounded-none border-0`}
                  >
                    <Icon size={18} strokeWidth={2} />
                    <span>{t.label}</span>
                  </Link>
                );
              }
              return (
                <Link
                  key={t.to}
                  to={t.to}
                  params={{ code }}
                  className={`${base} ${
                    t.isActive
                      ? "text-ink-950 border-t-2 border-ink-950 -mt-px"
                      : "text-ink-500 hover:text-ink-950"
                  }`}
                >
                  <Icon size={18} strokeWidth={1.75} />
                  <span>{t.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
