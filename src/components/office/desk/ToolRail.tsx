import { Link } from "@tanstack/react-router";
import { BarChart3, Briefcase, FileText, FolderOpen, Landmark, Layers, Mic2, ScrollText } from "lucide-react";
import type { ReactNode } from "react";

import { OFFICE_CHAMBERS } from "@/lib/office/tasks";

export interface DeskTool {
  id: string;
  label: string;
  icon: ReactNode;
  prompt?: string;
  workbench?: boolean;
}

export function ToolRail({
  countryCode,
  ministrySlug,
  ministryName,
  onAsk,
  onReport,
  onDeepDive,
}: {
  countryCode: string;
  ministrySlug: string;
  ministryName: string;
  onAsk: (prompt: string) => void;
  onReport: () => void;
  onDeepDive: () => void;
}) {
  const tools: DeskTool[] = [
    { id: "brief", label: "Brief me", icon: <ScrollText size={14} />, prompt: `Give me a one-page brief on where ${ministryName} stands this week.` },
    { id: "report", label: "Report", icon: <FileText size={14} />, workbench: true },
    { id: "statement", label: "Statement", icon: <Mic2 size={14} />, prompt: "Draft a press statement on our latest KPIs." },
    { id: "scenario", label: "Scenario", icon: <BarChart3 size={14} />, prompt: "Run a scenario: what happens to our sector if tourism arrivals fall 10%?" },
    { id: "cabinet", label: "Cabinet note", icon: <Landmark size={14} />, prompt: "Draft a Cabinet note on our top off-track pledge." },
    { id: "investor", label: "Investor pack", icon: <Briefcase size={14} />, prompt: "Prepare an investor brief on our strongest pipeline project." },
  ];

  return (
    <section aria-label="Tools" className="office-panel rounded-xl border border-line-200 bg-paper-0 p-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-1.5">
          {tools.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => (t.workbench ? onReport() : t.prompt ? onAsk(t.prompt) : undefined)}
              className="btn-secondary gap-1.5 px-3 py-1.5 text-xs"
            >
              {t.icon}
              {t.label}
            </button>
          ))}
          <Link
            to={`/console/${countryCode}/office/${ministrySlug}/library` as never}
            className="btn-secondary gap-1.5 px-3 py-1.5 text-xs"
          >
            <FolderOpen size={14} /> Library
          </Link>
          <button type="button" onClick={onDeepDive} className="btn-ghost gap-1.5 px-3 py-1.5 text-xs">
            <Layers size={14} /> Deep dive
          </button>
        </div>
        <nav aria-label="Chambers" className="flex flex-wrap gap-1 lg:ml-auto">
          {OFFICE_CHAMBERS.map((ch) => (
            <Link
              key={ch.code}
              to={`/console/${countryCode}/chamber/${ch.slug}` as never}
              search={{ ministry: ministrySlug } as never}
              title={`Chamber ${ch.code} · ${ch.label}`}
              className="flex items-center gap-1 rounded-md border border-line-100 px-1.5 py-1 text-[11px] text-ink-700 transition-colors hover:border-gold-500 hover:text-ink-950"
            >
              <span className="font-mono text-[10px] font-semibold text-gold-500">{ch.code}</span>
              {ch.shortLabel}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
