import { Link, useLocation, useNavigate, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ChevronDown, Menu, X } from "lucide-react";

import { Wordmark } from "@/components/marketing/Wordmark";
import { NavControls } from "@/components/nav/NavControls";
import { CountryNav } from "@/components/country/CountryNav";
import { supabase } from "@/integrations/supabase/client";
import { getMyCountryStatus } from "@/lib/country-admin.functions";
import { cn, scrollToTop } from "@/lib/utils";

type Props = {
  eyebrow?: string;
  crumbs?: Array<{ label: string; to?: string; params?: Record<string, string> }>;
  /** When true, uses a wider content container for canvas-heavy chambers. */
  wide?: boolean;
  children: ReactNode;
};

type AdminCluster = {
  id: string;
  cluster: string;
  links: Array<{ to: string; label: string; exact?: boolean }>;
};

const ADMIN_CLUSTERS: AdminCluster[] = [
  {
    id: "work",
    cluster: "Work",
    links: [
      { to: "/admin/countries", label: "Countries" },
      { to: "/admin/pr", label: "PR & Media" },
      { to: "/admin/media-scan", label: "Media scan" },
      { to: "/events-admin", label: "Events Admin" },
    ],
  },
  {
    id: "content",
    cluster: "Content & Data",
    links: [
      { to: "/admin/brain", label: "Second Brain" },
      { to: "/admin/indices", label: "Caribbean Indices" },
      { to: "/admin/tours", label: "Tours" },
      { to: "/admin/proforma", label: "Pro forma" },
    ],
  },
  {
    id: "people",
    cluster: "People & Access",
    links: [
      { to: "/admin", label: "Users", exact: true },
      { to: "/admin/invitations", label: "Invitations" },
      { to: "/admin/briefing-links", label: "Briefing links" },
      { to: "/admin/partner-keys", label: "Partner API keys" },
    ],
  },
  {
    id: "system",
    cluster: "System",
    links: [
      { to: "/config", label: "Configuration" },
      { to: "/admin/audits/log", label: "Audit log" },
      { to: "/admin/activity", label: "Activity" },
      { to: "/admin/github", label: "GitHub" },
    ],
  },
];

function AdminSideNav({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const activeCluster =
    ADMIN_CLUSTERS.find((c) =>
      c.links.some((l) => (l.exact ? pathname === l.to : pathname === l.to || pathname.startsWith(`${l.to}/`))),
    )?.id ?? "work";

  const [open, setOpen] = useState<Set<string>>(() => new Set([activeCluster]));

  function toggle(id: string) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <nav aria-label="Super admin" className="space-y-3">
      {ADMIN_CLUSTERS.map((group) => {
        const isOpen = open.has(group.id);
        return (
          <div key={group.id} className="border-b border-line-100 pb-2 last:border-b-0">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggle(group.id)}
              className="flex w-full items-center justify-between rounded px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500 hover:text-ink-950"
            >
              <span>{group.cluster}</span>
              <ChevronDown size={13} className={cn("transition-transform", isOpen && "rotate-180")} />
            </button>
            {isOpen && (
              <ul className="mt-1 space-y-0.5">
                {group.links.map((n) => (
                  <li key={n.to}>
                    <Link
                      to={n.to as never}
                      activeOptions={{ exact: Boolean(n.exact) }}
                      activeProps={{ className: "bg-paper-100 font-medium text-ink-950" }}
                      onClick={onNavigate}
                      className="block rounded px-2.5 py-1.5 text-[13px] text-ink-700 transition-colors hover:bg-paper-50 hover:text-ink-950"
                    >
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function SuperAdminShell({ eyebrow, crumbs, wide, children }: Props) {
  const navigate = useNavigate();
  const params = useParams({ strict: false }) as { code?: string };
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const presentMode =
    typeof location.searchStr === "string" &&
    new URLSearchParams(location.searchStr).get("present") === "1";

  // Country users now enter the chambers through these same routes. They must
  // never see agency navigation — they get a back-to-brief rail instead.
  const { data: status } = useQuery({
    queryKey: ["my-country-status"],
    queryFn: () => getMyCountryStatus(),
    staleTime: 5 * 60_000,
  });
  const audience = status ? (status.isGlobalAdmin ? "agency" : "country") : "unknown";
  const homeTo = audience === "country" && params.code ? "/console/$code" : "/home";
  const homeParams = audience === "country" && params.code ? { code: params.code } : undefined;
  const showSideRail = !presentMode && (audience === "agency" || Boolean(params.code));

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-dvh bg-canvas text-ink-950">
      {presentMode ? (
        <header className="flex items-center justify-between border-b border-line-100 px-10 py-3.5">
          <div className="flex items-center gap-4">
            <Wordmark />
            <span className="h-3.5 w-px bg-line-200" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500">
              Antigua &amp; Barbuda · Economic Growth &amp; Development Engine
            </span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-400">
            Sovereign Briefing View
          </span>
        </header>
      ) : (
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line-200 bg-canvas/85 px-4 py-3.5 backdrop-blur md:px-6">
          <div className="flex items-center gap-4">
            {showSideRail && (
              <button
                type="button"
                aria-label={drawerOpen ? "Close navigation" : "Open navigation"}
                onClick={() => setDrawerOpen((v) => !v)}
                className="rounded p-1.5 text-ink-700 hover:bg-paper-100 hover:text-ink-950 lg:hidden"
              >
                {drawerOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            )}
            <Link to={homeTo} params={homeParams as never} onClick={() => scrollToTop()}>
              <Wordmark />
            </Link>
            <NavControls />
            {audience === "agency" && (
              <span className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500 sm:inline">
                Super admin
              </span>
            )}
            {audience === "country" && params.code && (
              <span className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500 sm:inline">
                {params.code}
              </span>
            )}
          </div>
          <div className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500">
            {audience === "country" && params.code && (
              <Link to="/console/$code" params={{ code: params.code }} className="hover:text-ink-950">
                ← Your brief
              </Link>
            )}
            <button type="button" onClick={signOut} className="hover:text-ink-950">
              Sign out
            </button>
          </div>
        </header>
      )}

      <div className={showSideRail ? "flex min-h-[calc(100dvh-57px)]" : undefined}>
        {showSideRail && (
          <aside className="hidden w-56 shrink-0 border-r border-line-200 bg-canvas px-3 py-5 lg:block">
            <div className="sticky top-[73px] max-h-[calc(100dvh-90px)] space-y-6 overflow-y-auto pr-1">
              {params.code && <CountryNav code={params.code} />}
              {audience === "agency" && (
                <div className={params.code ? "border-t border-line-200 pt-4" : undefined}>
                  <AdminSideNav pathname={location.pathname} />
                </div>
              )}
            </div>
          </aside>
        )}

        {showSideRail && drawerOpen && (
          <div className="fixed inset-0 top-[57px] z-40 flex lg:hidden">
            <div className="w-64 max-w-[82vw] overflow-y-auto border-r border-line-200 bg-canvas px-4 py-5 shadow-xl space-y-6">
              {params.code && <CountryNav code={params.code} onNavigate={() => setDrawerOpen(false)} />}
              {audience === "agency" && (
                <div className={params.code ? "border-t border-line-200 pt-4" : undefined}>
                  <AdminSideNav pathname={location.pathname} onNavigate={() => setDrawerOpen(false)} />
                </div>
              )}
            </div>
            <button
              type="button"
              aria-label="Close navigation backdrop"
              onClick={() => setDrawerOpen(false)}
              className="flex-1 bg-ink-950/30"
            />
          </div>
        )}

        <main
          className={`min-w-0 flex-1 mx-auto ${presentMode ? "max-w-[1520px] px-10 py-6" : `${wide ? "max-w-[1440px]" : "max-w-6xl"} px-4 py-8 sm:px-8 sm:py-10`}`}
        >
          {!presentMode && (eyebrow || crumbs?.length) && (
            <div className="mb-6 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500">
              {crumbs?.map((c, i) => (
                <span key={i} className="flex items-center gap-3">
                  {c.to ? (
                    <Link to={c.to} params={c.params as never} className="hover:text-ink-950">
                      {c.label}
                    </Link>
                  ) : (
                    <span className="text-ink-950">{c.label}</span>
                  )}
                  {i < crumbs.length - 1 && <span>/</span>}
                </span>
              ))}
              {eyebrow && !crumbs?.length && <span>{eyebrow}</span>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
