import { useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { COUNTRY_WORKSPACE_NAV } from "@/lib/country/workspace-nav";
import { cn } from "@/lib/utils";

interface CountryNavProps {
  code: string;
  onNavigate?: () => void;
}

function resolvePath(template: string, code: string) {
  return template.replace("$code", code);
}

export function CountryNav({ code, onNavigate }: CountryNavProps) {
  const { pathname } = useLocation();

  const initialOpen = () => {
    const match = COUNTRY_WORKSPACE_NAV.find((g) =>
      g.items.some((item) => {
        const resolved = resolvePath(item.to, code);
        return pathname === resolved || pathname.startsWith(`${resolved}/`);
      }),
    );
    return new Set<string>(["overview", match?.id ?? "know"]);
  };

  const [openGroups, setOpenGroups] = useState<Set<string>>(initialOpen);

  function toggle(id: string) {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <nav aria-label={`${code} workspace`} className="space-y-3">
      <div className="px-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-500">
        Country · {code}
      </div>
      {COUNTRY_WORKSPACE_NAV.map((group) => {
        const isOpen = openGroups.has(group.id);
        return (
          <div key={group.id} className="border-b border-line-100 pb-2 last:border-b-0">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggle(group.id)}
              className="flex w-full items-center justify-between rounded px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500 hover:text-ink-950"
            >
              <span>{group.label}</span>
              <ChevronDown
                size={13}
                className={cn("transition-transform", isOpen && "rotate-180")}
              />
            </button>
            {isOpen && (
              <ul className="mt-1 space-y-0.5">
                {group.items.map((item) => {
                  const resolved = resolvePath(item.to, code);
                  const active =
                    pathname === resolved ||
                    (item.to !== "/console/$code" &&
                      item.to !== "/admin/countries/$code/narrative" &&
                      pathname.startsWith(`${resolved}/`));
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to as never}
                        params={{ code } as never}
                        onClick={onNavigate}
                        className={cn(
                          "block rounded px-2.5 py-1.5 text-[13px] transition-colors",
                          active
                            ? "bg-paper-100 font-medium text-ink-950"
                            : "text-ink-700 hover:bg-paper-50 hover:text-ink-950",
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}