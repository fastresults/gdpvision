import { Link } from "@tanstack/react-router";
import { FileText, Home, Landmark, MessageCircle, Plus, Radar } from "lucide-react";

import { CHAMBER_SLUGS } from "@/lib/executive/chambers";
import { OwnershipNotice } from "@/components/legal/OwnershipNotice";

const CHAMBER_LABELS: Record<string, string> = {
  "01": "Ledger",
  "02": "Portfolio",
  "03": "Scenarios",
  "04": "FDI Studio",
  "05": "Narrative",
  "06": "Cabinet",
  "07": "Personas",
  "08": "Mandate",
  "09": "E-Gov Studio",
  "10": "Sector Studio",
};

/** Persistent desktop left navigation rail for signed-in Console workspaces. */
export function WorkspaceRail({ code, pathname }: { code: string; pathname: string }) {
  const primary = [
    {
      to: "/console/$code" as const,
      label: "Country Brief",
      icon: Home,
      active: pathname === `/console/${code}`,
    },
    {
      to: "/console/$code/office" as const,
      label: "Minister's Desk",
      icon: Landmark,
      active: pathname.startsWith(`/console/${code}/office`),
    },
    {
      to: "/console/$code/study" as const,
      label: "Requests & Study",
      icon: FileText,
      active:
        pathname.startsWith(`/console/${code}/study`) ||
        pathname.startsWith(`/console/${code}/requests`),
    },
    {
      to: "/console/$code/ask" as const,
      label: "Ask Corpus",
      icon: MessageCircle,
      active: pathname.startsWith(`/console/${code}/ask`),
    },
  ];

  return (
    <aside
      aria-label="Workspace navigation"
      className="hidden w-56 shrink-0 border-r border-line-200 bg-surface lg:flex lg:flex-col print:hidden"
    >
      <div className="p-3">
        <Link
          to="/console/$code/request/new"
          params={{ code }}
          className="btn-primary flex w-full items-center justify-center gap-1.5 py-2 text-xs"
        >
          <Plus size={14} strokeWidth={2} />
          <span>New request</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-2 pb-4">
        <div className="space-y-0.5">
          <p className="px-2 pb-1 font-mono text-[9px] uppercase tracking-[0.2em] text-ink-400">
            Workspace
          </p>
          {primary.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                params={{ code }}
                className={`flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  item.active
                    ? "bg-ink-950 text-paper-0"
                    : "text-ink-700 hover:bg-paper-100 hover:text-ink-950"
                }`}
              >
                <Icon size={14} strokeWidth={1.75} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
          <Link
            to="/admin/countries/$code/godseye"
            params={{ code }}
            className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:bg-paper-100 hover:text-ink-950"
          >
            <Radar size={14} strokeWidth={1.75} />
            <span className="truncate">Sovereign Eye</span>
          </Link>
        </div>

        <div className="space-y-0.5 border-t border-line-100 pt-3">
          <p className="px-2 pb-1 font-mono text-[9px] uppercase tracking-[0.2em] text-ink-400">
            Ten Chambers
          </p>
          {CHAMBER_SLUGS.map((ch) => {
            const active = pathname === `/console/${code}/chamber/${ch.slug}`;
            return (
              <Link
                key={ch.slug}
                to="/console/$code/chamber/$chamber"
                params={{ code, chamber: ch.slug }}
                className={`flex items-center gap-2 px-2.5 py-1.5 text-xs transition-colors ${
                  active
                    ? "bg-paper-100 font-semibold text-ink-950"
                    : "text-ink-600 hover:bg-paper-50 hover:text-ink-950"
                }`}
              >
                <span className="font-mono text-[10px] text-ink-400" data-numeric>
                  {ch.index}
                </span>
                <span className="truncate">{CHAMBER_LABELS[ch.index] ?? ch.slug}</span>
              </Link>
            );
          })}
        </div>
      </nav>
      <OwnershipNotice variant="compact" />
    </aside>
  );
}