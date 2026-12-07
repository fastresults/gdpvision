import { Link, useLocation, useNavigate, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, Search, X } from "lucide-react";

import { Wordmark } from "@/components/marketing/Wordmark";
import { NavControls } from "@/components/nav/NavControls";
import { CountryNav } from "@/components/country/CountryNav";
import { AdminSideNav } from "@/components/admin/AdminSideNav";
import { AdminQuickSearch } from "@/components/admin/AdminQuickSearch";
import { supabase } from "@/integrations/supabase/client";
import { getMyCountryStatus } from "@/lib/country-admin.functions";
import { listCountries } from "@/lib/admin.functions";
import {
  findAdminNavMatch,
  readSelectedAdminCountry,
  saveSelectedAdminCountry,
} from "@/lib/admin/nav";
import { cn, scrollToTop } from "@/lib/utils";

type Props = {
  eyebrow?: string;
  crumbs?: Array<{ label: string; to?: string; params?: Record<string, string> }>;
  /** When true, uses a wider content container for canvas-heavy chambers. */
  wide?: boolean;
  children: ReactNode;
};

export function SuperAdminShell({ eyebrow, crumbs, wide, children }: Props) {
  const navigate = useNavigate();
  const params = useParams({ strict: false }) as { code?: string };
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<string>("ATG");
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

  const { data: countries = [] } = useQuery({
    queryKey: ["admin-nav-countries"],
    queryFn: () => listCountries(),
    enabled: audience === "agency",
    staleTime: 5 * 60_000,
  });

  useEffect(() => {
    if (params.code) {
      const upper = params.code.toUpperCase();
      setSelectedCountry(upper);
      saveSelectedAdminCountry(upper);
    } else {
      setSelectedCountry(readSelectedAdminCountry("ATG"));
    }
  }, [params.code]);

  function handleCountryChange(code: string) {
    setSelectedCountry(code);
    saveSelectedAdminCountry(code);
    if (params.code) {
      const nextPath = location.pathname.replace(new RegExp(`/${params.code}(?=/|$)`, "i"), `/${code}`);
      if (nextPath !== location.pathname) {
        navigate({ to: nextPath as never });
      }
    }
  }

  const autoMatch = audience === "agency" ? findAdminNavMatch(location.pathname) : null;
  const resolvedCrumbs =
    crumbs && crumbs.length > 0
      ? crumbs
      : autoMatch && autoMatch.groupId !== "overview"
        ? [
            { label: "Admin", to: "/admin" },
            { label: autoMatch.groupLabel },
            { label: autoMatch.itemLabel },
          ]
        : undefined;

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
            {audience === "agency" && (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="hidden items-center gap-1.5 rounded border border-line-200 bg-paper-0 px-2.5 py-1 text-[10px] text-ink-600 hover:border-ink-400 hover:text-ink-950 sm:inline-flex"
              >
                <Search size={12} />
                <span>Search</span>
                <span className="text-ink-400">⌘K</span>
              </button>
            )}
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
          <aside className="hidden w-60 shrink-0 border-r border-line-200 bg-canvas px-3 py-5 lg:block">
            <div className="sticky top-[73px] max-h-[calc(100dvh-90px)] space-y-6 overflow-y-auto pr-1">
              {params.code && audience !== "agency" && <CountryNav code={params.code} />}
              {audience === "agency" && (
                <AdminSideNav
                  pathname={location.pathname}
                  countryCode={selectedCountry}
                  countries={countries}
                  onCountryChange={handleCountryChange}
                  onOpenSearch={() => setSearchOpen(true)}
                />
              )}
            </div>
          </aside>
        )}

        {showSideRail && drawerOpen && (
          <div className="fixed inset-0 top-[57px] z-40 flex lg:hidden">
            <div className="w-64 max-w-[82vw] overflow-y-auto border-r border-line-200 bg-canvas px-4 py-5 shadow-xl space-y-6">
              {params.code && audience !== "agency" && (
                <CountryNav code={params.code} onNavigate={() => setDrawerOpen(false)} />
              )}
              {audience === "agency" && (
                <AdminSideNav
                  pathname={location.pathname}
                  countryCode={selectedCountry}
                  countries={countries}
                  onCountryChange={handleCountryChange}
                  onOpenSearch={() => {
                    setDrawerOpen(false);
                    setSearchOpen(true);
                  }}
                  onNavigate={() => setDrawerOpen(false)}
                />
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
          {!presentMode && (eyebrow || resolvedCrumbs?.length) && (
            <div className="mb-6 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500">
              {resolvedCrumbs?.map((c, i) => (
                <span key={i} className="flex items-center gap-3">
                  {c.to ? (
                    <Link to={c.to} params={c.params as never} className="hover:text-ink-950">
                      {c.label}
                    </Link>
                  ) : (
                    <span className="text-ink-950">{c.label}</span>
                  )}
                  {i < resolvedCrumbs.length - 1 && <span>/</span>}
                </span>
              ))}
              {eyebrow && !resolvedCrumbs?.length && <span>{eyebrow}</span>}
            </div>
          )}
          {children}
        </main>
      </div>
      {audience === "agency" && (
        <AdminQuickSearch
          open={searchOpen}
          onOpenChange={setSearchOpen}
          countryCode={selectedCountry}
        />
      )}
    </div>
  );
}
