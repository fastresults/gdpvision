import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Sparkles } from "lucide-react";
import { useState } from "react";

import { ChamberDock } from "@/components/office/ChamberDock";
import { ChiefOfStaffPanel } from "@/components/office/ChiefOfStaffPanel";
import { MinisterWorkbench, type WorkbenchTab } from "@/components/office/MinisterWorkbench";
import { OfficeThemeToggle } from "@/components/office/OfficeThemeToggle";
import { WorkBoardPanel } from "@/components/office/WorkBoardPanel";
import { BriefAndPledges } from "@/components/office/sections/BriefAndPledges";
import { HeroBand } from "@/components/office/sections/HeroBand";
import { KpiTiles } from "@/components/office/sections/KpiTiles";
import { KpiTrendChart } from "@/components/office/sections/KpiTrendChart";
import { PipelineFunnel } from "@/components/office/sections/PipelineFunnel";
import { PressPulse } from "@/components/office/sections/PressPulse";
import { ProblemsAndCabinet } from "@/components/office/sections/ProblemsAndCabinet";
import { WeeklyDecisionsStrip } from "@/components/office/sections/WeeklyDecisionsStrip";
import { WhatIfGauge } from "@/components/office/sections/WhatIfGauge";
import "@/lib/explain/office-entries";
import { computeMinistryHealth, pickMinistryAccent } from "@/lib/office/health-score";
import type { MinisterOfficePayload } from "@/lib/office/office.functions";
import { computeWeeklyDecisions } from "@/lib/office/priorities";
import {
  approveOfficeTask,
  cancelOfficeTask,
  listOfficeTasks,
} from "@/lib/office/tasks.functions";
import type { OfficeTheme } from "@/lib/office/theme.functions";

const JUMP_LINKS = [
  { href: "#agent", label: "Chief of Staff" },
  { href: "#evidence", label: "Evidence" },
  { href: "#kpis", label: "KPIs" },
  { href: "#pledges", label: "Pledges" },
  { href: "#investment", label: "Investment" },
  { href: "#press", label: "Press" },
] as const;

export function MinisterOfficeView({
  office,
  initialTheme = "light",
}: {
  office: MinisterOfficePayload;
  initialTheme?: OfficeTheme;
}) {
  const queryClient = useQueryClient();
  const fetchTasks = useServerFn(listOfficeTasks);
  const approveTask = useServerFn(approveOfficeTask);
  const cancelTask = useServerFn(cancelOfficeTask);

  const [wbOpen, setWbOpen] = useState(false);
  const [wbTab, setWbTab] = useState<WorkbenchTab>("ask");
  const [shockPct, setShockPct] = useState(5);
  const [theme, setTheme] = useState<OfficeTheme>(initialTheme);
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);

  const tasksQueryKey = ["office-tasks", office.countryCode, office.ministry.id] as const;
  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: tasksQueryKey,
    queryFn: () =>
      fetchTasks({ data: { countryCode: office.countryCode, ministryId: office.ministry.id } }),
  });

  const refreshTasks = () => {
    void queryClient.invalidateQueries({ queryKey: tasksQueryKey });
  };

  const handleApproveTask = async (taskId: string) => {
    setBusyTaskId(taskId);
    try {
      await approveTask({ data: { taskId } });
      refreshTasks();
    } finally {
      setBusyTaskId(null);
    }
  };

  const handleCancelTask = async (taskId: string) => {
    setBusyTaskId(taskId);
    try {
      await cancelTask({ data: { taskId } });
      refreshTasks();
    } finally {
      setBusyTaskId(null);
    }
  };

  const openWorkbench = (tab: WorkbenchTab) => {
    setWbTab(tab);
    setWbOpen(true);
  };

  const onTrack = office.deliverables.filter((d) => d.status === "on_track").length;
  const atRisk = office.deliverables.filter((d) => d.status === "at_risk").length;
  const offTrack = office.deliverables.filter((d) => d.status === "off_track").length;
  const onTrackPct = office.deliverables.length
    ? Math.round((onTrack / office.deliverables.length) * 100)
    : 0;

  const pipelineUsd = office.investments.reduce((sum, i) => sum + (i.capexUsd ?? 0), 0);
  const lenderReadyCount = office.investments.filter((i) => i.lenderReady).length;
  const accent = pickMinistryAccent(office.ministry.slug, office.ministry.sectorCodes);
  const health = computeMinistryHealth(office);
  const weeklyDecisions = computeWeeklyDecisions(office, 3);

  return (
    <div
      className={
        theme === "dark"
          ? "theme-office-dark -mx-4 -my-4 min-h-[calc(100vh-4rem)] space-y-6 p-4 transition-colors sm:-mx-6 sm:p-6"
          : "space-y-6 transition-colors"
      }
    >
      {/* TOP BAR + STICKY JUMP STRIP */}
      <div className="sticky top-14 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-line-200 bg-paper-0/95 py-2.5 backdrop-blur">
        <Link
          to="/console/$code/office"
          params={{ code: office.countryCode }}
          className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500 hover:text-ink-950"
        >
          <ArrowLeft size={13} /> All Ministers · {office.countryCode}
        </Link>

        <nav aria-label="Dashboard sections" className="flex flex-wrap items-center gap-1">
          {JUMP_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-600 transition-colors hover:bg-paper-100 hover:text-ink-950"
            >
              {item.label}
            </a>
          ))}
          <OfficeThemeToggle theme={theme} onChange={setTheme} />
          <button
            type="button"
            onClick={() => openWorkbench("ask")}
            className="btn-accent ml-1 gap-1 px-2.5 py-1 text-[10px]"
          >
            <Sparkles size={12} /> Workbench
          </button>
        </nav>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 space-y-6">
          {/* AI-FIRST CHIEF OF STAFF + WORK BOARD + CHAMBER DOCK */}
          <section id="agent" className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="xl:col-span-6">
              <ChiefOfStaffPanel
                office={office}
                urgentCount={
                  weeklyDecisions.length +
                  tasks.filter((t) => t.status === "awaiting_approval").length
                }
                onTasksChanged={refreshTasks}
              />
            </div>
            <div className="space-y-4 xl:col-span-6">
              <WorkBoardPanel
                tasks={tasks}
                loading={tasksLoading}
                busyTaskId={busyTaskId}
                onApprove={(id) => void handleApproveTask(id)}
                onCancel={(id) => void handleCancelTask(id)}
              />
              <ChamberDock countryCode={office.countryCode} ministrySlug={office.ministry.slug} />
            </div>
          </section>

          <div id="evidence">
            <WeeklyDecisionsStrip items={weeklyDecisions} onOpenWorkbench={openWorkbench} />
          </div>

          <HeroBand
            office={office}
            accent={accent}
            health={health}
            onTrackPct={onTrackPct}
            pipelineUsd={pipelineUsd}
            onOpenWorkbench={openWorkbench}
          />

          <KpiTiles
            countryCode={office.countryCode}
            kpis={office.kpis}
            benchmarks={office.benchmarks}
            accent={accent}
            onOpenAsk={() => openWorkbench("ask")}
          />

          <BriefAndPledges
            office={office}
            onTrack={onTrack}
            atRisk={atRisk}
            offTrack={offTrack}
            onTrackPct={onTrackPct}
            onDraftReport={() => openWorkbench("generate")}
          />

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <KpiTrendChart kpis={office.kpis} accent={accent} />
            <PipelineFunnel
              investments={office.investments}
              pipelineUsd={pipelineUsd}
              lenderReadyCount={lenderReadyCount}
              accent={accent}
              onGenerateOnePager={() => openWorkbench("generate")}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <PressPulse
              signals={office.signals}
              commsDrafts={office.commsDrafts}
              onDraftMessage={() => openWorkbench("generate")}
            />
            <WhatIfGauge
              sectorSharePct={office.ministry.sectorSharePct}
              shockPct={shockPct}
              onShockChange={setShockPct}
              accent={accent}
            />
          </div>

          <ProblemsAndCabinet
            problems={office.problems}
            cabinetItems={office.cabinetItems}
            accent={accent}
            onDraftSectorBrief={() => openWorkbench("generate")}
          />
        </div>

        <MinisterWorkbench
          office={office}
          open={wbOpen}
          activeTab={wbTab}
          onTabChange={setWbTab}
          onClose={() => setWbOpen(false)}
          shockPct={shockPct}
          onShockChange={setShockPct}
        />
      </div>

      {!wbOpen && (
        <button
          type="button"
          onClick={() => openWorkbench("ask")}
          className="btn-accent fixed bottom-20 right-5 z-40 gap-2 rounded-full px-4 py-2.5 text-xs shadow-lg lg:bottom-6"
        >
          <Sparkles size={14} /> Ask · Generate · Analyse
        </button>
      )}
    </div>
  );
}