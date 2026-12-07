import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, ChevronRight, Clock, Search } from "lucide-react";
import {
  ADMIN_NAV_GROUPS,
  ADMIN_OVERVIEW_LINK,
  CHAMBER_NAV_ITEMS,
  COUNTRY_WORKSPACE_PRIMARY,
  findAdminNavMatch,
  readRecentAdminPages,
  recordRecentAdminPage,
  resolveCountryPath,
  type RecentAdminPage,
} from "@/lib/admin/nav";
import { cn } from "@/lib/utils";

type CountryOption = { code: string; name: string };

type Props = {
  pathname: string;
  countryCode: string;
  countries: CountryOption[];
  onCountryChange: (code: string) => void;
  onOpenSearch: () => void;
  onNavigate?: () => void;
};

export function AdminSideNav({
  pathname,
  countryCode,
  countries,
  onCountryChange,
  onOpenSearch,
  onNavigate,
}: Props) {
  const match = findAdminNavMatch(pathname);
  const activeGroupId = match?.groupId ?? "sell";

  const [openGroups, setOpenGroups] = useState<Set<string>>(() => new Set(["country", activeGroupId]));
  const [chambersOpen, setChambersOpen] = useState<boolean>(() =>
    CHAMBER_NAV_ITEMS.some((c) => {
      const resolved = resolveCountryPath(c.to, countryCode);
      return pathname === resolved || pathname.startsWith(`${resolved}/`);
    }),
  );
  const [recent, setRecent] = useState<RecentAdminPage[]>([]);

  useEffect(() => {
    setOpenGroups((prev) => {
      if (prev.has(activeGroupId)) return prev;
      const next = new Set(prev);
      next.add(activeGroupId);
      return next;
    });
  }, [activeGroupId]);

  useEffect(() => {
    if (match && match.groupId !== "overview") {
      setRecent(
        recordRecentAdminPage({
          path: pathname,
          label: match.countryCode ? `${match.itemLabel} (${match.countryCode})` : match.itemLabel,
          group: match.groupLabel,
        }),
      );
    } else {
      setRecent(readRecentAdminPages());
    }
  }, [pathname, match?.itemLabel, match?.groupLabel, match?.groupId, match?.countryCode]);

  function toggleGroup(id: string) {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <nav aria-label="Super admin" className="space-y-3">
      <button
        type="button"
        onClick={onOpenSearch}
        className="flex w-full items-center justify-between rounded-md border border-line-200 bg-paper-0 px-2.5 py-1.5 text-left text-[12px] text-ink-500 transition-colors hover:border-ink-400 hover:text-ink-950"
      >
        <span className="flex items-center gap-2">
          <Search size={13} />
          <span>Search admin…</span>
        </span>
        <kbd className="rounded border border-line-200 bg-paper-50 px-1.5 py-0.5 font-mono text-[10px] text-ink-500">
          ⌘K
        </kbd>
      </button>

      <div className="space-y-1">
        <label
          htmlFor="admin-country-switcher"
          className="block px-1 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500"
        >
          Country
        </label>
        <select
          id="admin-country-switcher"
          value={countryCode}
          onChange={(e) => onCountryChange(e.target.value)}
          className="w-full rounded-md border border-line-200 bg-paper-0 px-2.5 py-1.5 text-[13px] font-medium text-ink-950 focus:border-ink-950 focus:outline-none"
        >
          {countries.length === 0 ? (
            <option value={countryCode}>{countryCode}</option>
          ) : (
            countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name} ({c.code})
              </option>
            ))
          )}
        </select>
      </div>

      <div className="border-b border-line-100 pb-2">
        <Link
          to={ADMIN_OVERVIEW_LINK.to as never}
          activeOptions={{ exact: true }}
          activeProps={{ className: "bg-paper-100 font-medium text-ink-950" }}
          onClick={onNavigate}
          className="block rounded px-2.5 py-1.5 text-[13px] text-ink-700 transition-colors hover:bg-paper-50 hover:text-ink-950"
        >
          {ADMIN_OVERVIEW_LINK.label}
        </Link>
      </div>

      <div className="border-b border-line-100 pb-2">
        <button
          type="button"
          aria-expanded={openGroups.has("country")}
          onClick={() => toggleGroup("country")}
          className="flex w-full items-center justify-between rounded px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500 hover:text-ink-950"
        >
          <span>Country · {countryCode}</span>
          <ChevronDown size={13} className={cn("transition-transform", openGroups.has("country") && "rotate-180")} />
        </button>
        {openGroups.has("country") && (
          <ul className="mt-1 space-y-0.5">
            <li>
              <Link
                to="/admin/countries"
                activeOptions={{ exact: true }}
                activeProps={{ className: "bg-paper-100 font-medium text-ink-950" }}
                onClick={onNavigate}
                className="block rounded px-2.5 py-1.5 text-[13px] text-ink-700 transition-colors hover:bg-paper-50 hover:text-ink-950"
              >
                All Countries
              </Link>
            </li>
            {COUNTRY_WORKSPACE_PRIMARY.map((item) => {
              const resolved = resolveCountryPath(item.to, countryCode);
              const active = pathname === resolved;
              return (
                <li key={item.id}>
                  <Link
                    to={item.to as never}
                    params={{ code: countryCode } as never}
                    onClick={onNavigate}
                    className={cn(
                      "block rounded px-2.5 py-1.5 text-[13px] transition-colors",
                      active ? "bg-paper-100 font-medium text-ink-950" : "text-ink-700 hover:bg-paper-50 hover:text-ink-950",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                aria-expanded={chambersOpen}
                onClick={() => setChambersOpen((v) => !v)}
                className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-[13px] text-ink-700 hover:bg-paper-50 hover:text-ink-950"
              >
                <span>Chambers 01–10</span>
                <ChevronRight size={13} className={cn("transition-transform", chambersOpen && "rotate-90")} />
              </button>
              {chambersOpen && (
                <ul className="ml-2 mt-0.5 space-y-0.5 border-l border-line-200 pl-2">
                  {CHAMBER_NAV_ITEMS.map((ch) => {
                    const resolved = resolveCountryPath(ch.to, countryCode);
                    const active = pathname === resolved || pathname.startsWith(`${resolved}/`);
                    return (
                      <li key={ch.id}>
                        <Link
                          to={ch.to as never}
                          params={{ code: countryCode } as never}
                          onClick={onNavigate}
                          className={cn(
                            "block rounded px-2 py-1 text-[12px] transition-colors",
                            active ? "bg-paper-100 font-medium text-ink-950" : "text-ink-600 hover:bg-paper-50 hover:text-ink-950",
                          )}
                        >
                          {ch.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          </ul>
        )}
      </div>

      {ADMIN_NAV_GROUPS.map((group) => {
        const isOpen = openGroups.has(group.id);
        return (
          <div key={group.id} className="border-b border-line-100 pb-2 last:border-b-0">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggleGroup(group.id)}
              className="flex w-full items-center justify-between rounded px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500 hover:text-ink-950"
            >
              <span>{group.label}</span>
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

      {recent.length > 0 && (
        <div className="border-t border-line-200 pt-3">
          <div className="mb-1 flex items-center gap-1.5 px-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-400">
            <Clock size={11} />
            <span>Recent</span>
          </div>
          <ul className="space-y-0.5">
            {recent.map((r) => (
              <li key={r.path}>
                <Link
                  to={r.path as never}
                  onClick={onNavigate}
                  className="block truncate rounded px-2.5 py-1 text-[12px] text-ink-600 transition-colors hover:bg-paper-50 hover:text-ink-950"
                  title={`${r.group} · ${r.label}`}
                >
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}