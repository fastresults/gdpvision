import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { LayoutGrid, Rows3, Printer } from "lucide-react";

import { getExecutiveDashboard } from "@/lib/executive/dashboard.functions";
import { rankAttention } from "@/lib/executive/attention";
import type { ExecutiveSurface } from "@/lib/executive/chambers";
import { BriefingDrawer, PanelTabs } from "@/components/workspace";

import { PrincipalMasthead } from "./PrincipalMasthead";
import { AttentionRail } from "./AttentionRail";
import { ChamberCard } from "./ChamberCard";
import { ChamberLedgerTable } from "./ChamberLedgerTable";
import { DueLedger } from "./DueLedger";
import { ExecutiveDetailProvider } from "./DetailModal";

export function executiveQuery(code: string) {
  return queryOptions({
    queryKey: ["executive", "dashboard", code],
    queryFn: () => getExecutiveDashboard({ data: { country_code: code } }),
    staleTime: 60_000,
  });
}

export function ExecutiveSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden>
      <div className="h-24 border-b border-line-200" />
      <div className="h-40 border-y border-line-200" />
      <div className="grid grid-cols-1 border-t border-line-200 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-[228px] border-b border-r border-line-200 bg-paper-100/40" />
        ))}
      </div>
    </div>
  );
}

export function ExecutiveDashboard({
  code,
  principal = "Prime Minister",
  surface = "console",
}: {
  code: string;
  principal?: string;
  surface?: ExecutiveSurface;
}) {
  const { data } = useSuspenseQuery(executiveQuery(code));
  const [view, setView] = useState<"grid" | "ledger">("grid");
  const [tab, setTab] = useState<"overview" | "decisions" | "chambers">("overview");
  const [briefingOpen, setBriefingOpen] = useState(false);
  const attention = useMemo(() => rankAttention(data.chambers), [data.chambers]);
  const dueCount = useMemo(
    () => data.chambers.filter((c) => Boolean(c.next_due?.at)).length,
    [data.chambers],
  );

  return (
    <ExecutiveDetailProvider code={code} surface={surface} chambers={data.chambers}>
    <div className="executive-brief space-y-4">
      <PrincipalMasthead
        masthead={data.masthead}
        principal={principal}
        onOpenBriefing={() => setBriefingOpen(true)}
        actions={
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-secondary gap-1.5 px-2.5 py-1.5 text-xs"
          >
            <Printer size={13} strokeWidth={1.75} />
            <span>Print brief</span>
          </button>
        }
      />

      <PanelTabs
        active={tab}
        onChange={setTab}
        ariaLabel="Country brief views"
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "decisions", label: "Decisions & Due", count: attention.length + dueCount },
          { id: "chambers", label: "Ten Chambers", count: data.chambers.length },
        ]}
      />

      {(tab === "overview" || tab === "decisions") && (
        <AttentionRail code={code} items={attention} surface={surface} />
      )}

      {(tab === "overview" || tab === "chambers") && (
        <section>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 pb-2.5">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-950">The ten chambers</h2>
            <div className="flex shrink-0 items-center gap-1 print:hidden">
              <ViewToggle active={view === "grid"} onClick={() => setView("grid")} label="Grid">
                <LayoutGrid size={12} strokeWidth={1.5} />
              </ViewToggle>
              <ViewToggle active={view === "ledger"} onClick={() => setView("ledger")} label="Ledger">
                <Rows3 size={12} strokeWidth={1.5} />
              </ViewToggle>
            </div>
          </div>

          {view === "grid" ? (
            <div className="grid grid-cols-1 border-l border-t border-line-200 sm:grid-cols-2 lg:grid-cols-4">
              {data.chambers.map((c, i) => (
                <ChamberCard key={c.index} code={code} chamber={c} index={i} surface={surface} />
              ))}
            </div>
          ) : (
            <ChamberLedgerTable code={code} chambers={data.chambers} surface={surface} />
          )}
        </section>
      )}

      {(tab === "overview" || tab === "decisions") && (
        <DueLedger code={code} chambers={data.chambers} />
      )}

      <p className="pt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-ink-400">
        Assembled {new Date(data.generated_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} ·
        live from the corpus
      </p>

      <BriefingDrawer
        open={briefingOpen}
        onClose={() => setBriefingOpen(false)}
        title={`${data.masthead.name ?? data.masthead.code} — Executive Briefing`}
        subtitle={`Prepared for ${principal}`}
      >
        <p className="mb-3">
          {attention.length > 0
            ? `${attention.length} chamber item${attention.length === 1 ? "" : "s"} currently require attention across the ten chambers.`
            : "No urgent chamber flags are open right now."}
        </p>
        <p className="mb-3">
          {dueCount > 0
            ? `${dueCount} scheduled item${dueCount === 1 ? "" : "s"} are tracked on the due ledger.`
            : "No upcoming due items are currently logged."}
        </p>
        <p className="text-xs text-ink-500">
          Use the Overview, Decisions &amp; Due, and Ten Chambers tabs to manage day-to-day actions, or open any chamber from the left rail.
        </p>
      </BriefingDrawer>
    </div>
    </ExecutiveDetailProvider>
  );
}

function ViewToggle({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] transition-colors ${
        active ? "border-ink-950 text-ink-950" : "border-line-200 text-ink-500 hover:text-ink-950"
      }`}
    >
      {children}
      {label}
    </button>
  );
}
