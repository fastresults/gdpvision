import { primeSound } from "@/lib/office/directives/cues";
import { useRouter } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, ExternalLink, Sparkles, X } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { ChiefOfStaffPanel } from "@/components/office/ChiefOfStaffPanel";
import { MinisterWorkbench, type WorkbenchTab } from "@/components/office/MinisterWorkbench";
import { AgendaColumn } from "@/components/office/desk/AgendaColumn";
import { CampaignDrawer } from "@/components/office/desk/CampaignDrawer";
import { CommsCentre } from "@/components/office/desk/CommsCentre";
import { DeskDrawer } from "@/components/office/desk/DeskDrawer";
import { AskBar, DeskTopBar } from "@/components/office/desk/DeskTopBar";
import { ReputationPanel } from "@/components/office/desk/ReputationPanel";
import { IncomingColumn } from "@/components/office/desk/IncomingColumn";
import { NumbersWall } from "@/components/office/desk/NumbersWall";
import { OutgoingColumn } from "@/components/office/desk/OutgoingColumn";
import { TodayStrip, type DeskFilter } from "@/components/office/desk/TodayStrip";
import { ToolRail } from "@/components/office/desk/ToolRail";
import { LibraryDeskStrip } from "@/components/office/library/LibraryDeskStrip";
import { MinisterPlanPaper } from "@/components/office/plan/MinisterPlanPaper";
import { BriefAndPledges } from "@/components/office/sections/BriefAndPledges";
import { KpiTrendChart } from "@/components/office/sections/KpiTrendChart";
import { PipelineFunnel } from "@/components/office/sections/PipelineFunnel";
import { PressPulse } from "@/components/office/sections/PressPulse";
import { getKpiBriefSummaries } from "@/lib/office/plan.functions";
import { ProblemsAndCabinet } from "@/components/office/sections/ProblemsAndCabinet";
import { WhatIfGauge } from "@/components/office/sections/WhatIfGauge";
import "@/lib/explain/office-entries";
import { listAgendaItems } from "@/lib/office/agenda.functions";
import {
  buildAgenda,
  buildIncoming,
  buildOutgoing,
  computeDeskCounts,
  groupOutgoing,
  type IncomingItem,
} from "@/lib/office/desk";
import { pickMinistryAccent } from "@/lib/office/health-score";
import type { MinisterOfficePayload, OfficeKpi } from "@/lib/office/office.functions";
import { approveOfficeTask, cancelOfficeTask, listOfficeTasks } from "@/lib/office/tasks.functions";
import type { OfficeTheme } from "@/lib/office/theme.functions";

type DrawerState =
  | { type: "assistant" }
  | { type: "incoming"; item: IncomingItem }
  | { type: "campaign"; key: string; focusVersionId?: string }
  | { type: "kpi"; kpi: OfficeKpi }
  | { type: "plan"; focusKpiId?: string }
  | { type: "deep" }
  | null;

type MobileTab = "in" | "today" | "out" | "numbers" | "comms";

const PROMPT_FOR: Record<IncomingItem["source"], (i: IncomingItem) => string> = {
  approval: (i) => `Summarise "${i.title}" and tell me what I am approving.`,
  cabinet: (i) => `Prepare my speaking points for the Cabinet item "${i.title}".`,
  press: (i) => `Draft a short press response to: "${i.title}"`,
  brief: (i) => `Give me the three key takeaways from "${i.title}".`,
  pledge: (i) => `Why is the pledge "${i.title}" behind, and what should I do this week?`,
};

const ACTION_FOR: Record<IncomingItem["source"], string> = {
  approval: "Explain this to me",
  cabinet: "Prepare speaking points",
  press: "Draft a response",
  brief: "Key takeaways",
  pledge: "Get a recovery plan",
};

export function MinisterOfficeView({
  office,
  initialTheme = "light",
}: {
  office: MinisterOfficePayload;
  initialTheme?: OfficeTheme;
}) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const fetchTasks = useServerFn(listOfficeTasks);
  const fetchAgenda = useServerFn(listAgendaItems);
  const approveTask = useServerFn(approveOfficeTask);
  const cancelTask = useServerFn(cancelOfficeTask);

  const [theme, setTheme] = useState<OfficeTheme>(initialTheme);
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [assistantRequest, setAssistantRequest] = useState<{ id: number; prompt?: string; voice?: boolean } | null>(null);
  const [filter, setFilter] = useState<DeskFilter | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>("in");
  const [wbOpen, setWbOpen] = useState(false);
  const [wbTab, setWbTab] = useState<WorkbenchTab>("generate");
  const [shockPct, setShockPct] = useState(5);
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);

  const scope = { countryCode: office.countryCode, ministryId: office.ministry.id };
  const tasksQueryKey = ["office-tasks", office.countryCode, office.ministry.id] as const;
  const agendaQueryKey = ["office-agenda", office.countryCode, office.ministry.id] as const;
  const briefSummariesKey = ["kpi-brief-summaries", office.countryCode, office.ministry.id] as const;
  const fetchBriefSummaries = useServerFn(getKpiBriefSummaries);

  const { data: tasks = [] } = useQuery({ queryKey: tasksQueryKey, queryFn: () => fetchTasks({ data: scope }) });
  const { data: agenda = [] } = useQuery({ queryKey: agendaQueryKey, queryFn: () => fetchAgenda({ data: scope }) });
  const { data: briefSummaries = {} } = useQuery({
    queryKey: briefSummariesKey,
    queryFn: () => fetchBriefSummaries({ data: scope }),
  });

  const refreshTasks = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: tasksQueryKey });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryClient, office.countryCode, office.ministry.id]);

  const incoming = useMemo(() => buildIncoming(office, tasks), [office, tasks]);
  const outgoing = useMemo(() => buildOutgoing(office, tasks), [office, tasks]);
  const outgoingCampaigns = useMemo(() => groupOutgoing(outgoing), [outgoing]);
  const diary = useMemo(() => buildAgenda(office, agenda), [office, agenda]);
  const counts = computeDeskCounts(office, incoming, diary.days[0]?.entries ?? []);
  const accent = pickMinistryAccent(office.ministry.slug, office.ministry.sectorCodes);

  const ask = (prompt: string) => {
    primeSound();
    setAssistantRequest({ id: Date.now(), prompt });
    setDrawer({ type: "assistant" });
  };
  const talk = () => {
    primeSound();
    setAssistantRequest({ id: Date.now(), voice: true });
    setDrawer({ type: "assistant" });
  };
  const openWorkbench = (tab: WorkbenchTab) => {
    setDrawer(null);
    setWbTab(tab);
    setWbOpen(true);
  };

  const runTask = async (taskId: string, action: "approve" | "cancel") => {
    setBusyTaskId(taskId);
    try {
      if (action === "approve") await approveTask({ data: { taskId } });
      else await cancelTask({ data: { taskId } });
      refreshTasks();
      setDrawer(null);
    } finally {
      setBusyTaskId(null);
    }
  };

  const onFilter = (f: DeskFilter | null) => {
    setFilter(f);
    if (f === "kpis") setMobileTab("numbers");
    else if (f === "meetings") setMobileTab("today");
    else if (f) setMobileTab("in");
    if (f === "kpis") document.getElementById("desk-numbers")?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (f === "pledges") setDrawer({ type: "deep" });
  };
  const forcedIncomingTab = filter === "approval" ? "approval" : filter === "press" ? "press" : filter === "pledges" ? "pledge" : null;

  const onTrack = office.deliverables.filter((d) => d.status === "on_track").length;
  const atRisk = office.deliverables.filter((d) => d.status === "at_risk").length;
  const offTrack = office.deliverables.filter((d) => d.status === "off_track").length;
  const pipelineUsd = office.investments.reduce((s, i) => s + (i.capexUsd ?? 0), 0);

  const drawerTask =
    drawer?.type === "incoming" && drawer.item.taskId
      ? tasks.find((t) => t.id === drawer.item.taskId)
      : undefined;
  const drawerCampaign =
    drawer?.type === "campaign" ? outgoingCampaigns.find((c) => c.key === drawer.key) : undefined;

  const incomingCol = (
    <IncomingColumn items={incoming} forcedTab={forcedIncomingTab} onOpen={(item) => setDrawer({ type: "incoming", item })} />
  );
  const agendaCol = (
    <AgendaColumn
      countryCode={office.countryCode}
      ministryId={office.ministry.id}
      days={diary.days}
      openTodos={diary.openTodos}
      queryKey={agendaQueryKey}
    />
  );
  const outgoingCol = (
    <OutgoingColumn
      items={outgoing}
      onOpenCampaign={(campaign, version) =>
        setDrawer(version ? { type: "campaign", key: campaign.key, focusVersionId: version.id } : { type: "campaign", key: campaign.key })
      }
    />
  );
  const numbers = (
    <NumbersWall
      kpis={office.kpis}
      benchmarks={office.benchmarks}
      briefSummaries={briefSummaries}
      onOpen={(kpi) => setDrawer({ type: "kpi", kpi })}
      onOpenPlan={(kpiId) => setDrawer(kpiId ? { type: "plan", focusKpiId: kpiId } : { type: "plan" })}
    />
  );
  const comms = <CommsCentre signals={office.signals} commsDrafts={office.commsDrafts} onAsk={ask} />;
  const reputation = (
    <ReputationPanel
      countryCode={office.countryCode}
      ministryId={office.ministry.id}
      ministryName={office.ministry.name}
      ministerName={office.ministry.ministerName}
    />
  );

  return (
    <div
      className={
        theme === "dark"
          ? "theme-office-dark -mx-4 -my-4 min-h-[calc(100vh-4rem)] p-4 transition-colors sm:-mx-6 sm:p-6"
          : "bg-paper-50 transition-colors"
      }
    >
      <div className="flex gap-5 lg:items-start">
        <div className="min-w-0 flex-1 space-y-4 pb-24">
          <div data-tour-anchor="desk-topbar">
            <DeskTopBar office={office} theme={theme} onThemeChange={setTheme} onAsk={ask} onTalk={talk} />
          </div>

          <div className="pt-4" data-tour-anchor="desk-today-strip">
            <TodayStrip counts={counts} active={filter} onSelect={onFilter} />
          </div>

          {/* Desktop: three working columns */}
          <div className="hidden gap-4 lg:grid lg:h-[440px] lg:grid-cols-3">
            <div data-tour-anchor="desk-incoming" className="min-h-0 h-full">{incomingCol}</div>
            <div data-tour-anchor="desk-agenda" className="min-h-0 h-full">{agendaCol}</div>
            <div data-tour-anchor="desk-outgoing" className="min-h-0 h-full">{outgoingCol}</div>
          </div>
          <div className="hidden gap-4 lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <div id="desk-numbers" data-tour-anchor="desk-numbers" className="scroll-mt-24">{numbers}</div>
            <div data-tour-anchor="desk-comms" className="min-w-0">{comms}</div>
          </div>
          <div className="hidden lg:block" data-tour-anchor="desk-reputation">{reputation}</div>

          <LibraryDeskStrip
            countryCode={office.countryCode}
            ministryId={office.ministry.id}
            ministrySlug={office.ministry.slug}
          />

          {/* Phone & tablet: the same areas as tabs */}
          <div className="lg:hidden">
            <div role="tablist" aria-label="Desk areas" className="mb-3 grid grid-cols-5 gap-1 rounded-full border border-line-200 bg-paper-0 p-1">
              {(
                [
                  ["in", "In"],
                  ["today", "Today"],
                  ["out", "Out"],
                  ["numbers", "Numbers"],
                  ["comms", "Comms"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={mobileTab === id}
                  onClick={() => setMobileTab(id)}
                  className={`rounded-full py-1.5 text-xs transition-colors ${
                    mobileTab === id ? "bg-paper-100 font-semibold text-ink-950 ring-1 ring-gold-500" : "text-ink-600"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="h-[520px]">
              {mobileTab === "in" && incomingCol}
              {mobileTab === "today" && agendaCol}
              {mobileTab === "out" && outgoingCol}
              {mobileTab === "numbers" && numbers}
              {mobileTab === "comms" && comms}
            </div>
          </div>

          <div data-tour-anchor="desk-tools">
            <ToolRail
              countryCode={office.countryCode}
              ministrySlug={office.ministry.slug}
              ministryName={office.ministry.name}
              onAsk={ask}
              onReport={() => openWorkbench("generate")}
              onDeepDive={() => setDrawer({ type: "deep" })}
            />
          </div>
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

      {/* Phone: Ask bar fixed at the bottom */}
      <div className="fixed inset-x-3 bottom-3 z-40 lg:hidden">
        <AskBar onAsk={ask} onTalk={talk} className="shadow-lg" />
      </div>

      {/* Assistant: typed requests and voice calls from the Ask bar and tool buttons */}
      <DeskDrawer open={drawer?.type === "assistant"} title="Your assistant · Chief of Staff" onClose={() => setDrawer(null)}>
        <ChiefOfStaffPanel
          office={office}
          urgentCount={counts.needsSignature + counts.pressP1}
          onTasksChanged={refreshTasks}
          initialRequest={assistantRequest}
        />
        <p className="text-xs text-ink-500">
          Questions are answered straight away. Work starts on your word, and anything for publication still needs your
          sign-off in <strong>Incoming → To sign</strong>.
        </p>
      </DeskDrawer>

      <DeskDrawer
        open={drawer?.type === "incoming"}
        title={drawer?.type === "incoming" ? drawer.item.title : ""}
        onClose={() => setDrawer(null)}
      >
        {drawer?.type === "incoming" && (
          <div className="space-y-4">
            <p className="text-sm text-ink-700">{drawer.item.detail}</p>
            {drawerTask?.planSummary && (
              <div className="office-panel rounded-lg border border-line-200 bg-paper-0 p-3 text-sm text-ink-800">
                <span className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-ink-500">Plan</span>
                {drawerTask.planSummary}
              </div>
            )}
            {drawerTask?.resultPayload.draft_markdown && (
              <div className="office-panel whitespace-pre-wrap rounded-lg border border-line-200 bg-paper-0 p-4 text-sm leading-relaxed text-ink-900">
                {drawerTask.resultPayload.draft_markdown}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {drawerTask?.status === "awaiting_approval" && (
                <>
                  <button
                    type="button"
                    disabled={busyTaskId === drawerTask.id}
                    onClick={() => void runTask(drawerTask.id, "approve")}
                    className="btn-primary gap-1.5 px-3 py-1.5 text-xs"
                  >
                    <Check size={13} /> Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyTaskId === drawerTask.id}
                    onClick={() => void runTask(drawerTask.id, "cancel")}
                    className="btn-secondary gap-1.5 px-3 py-1.5 text-xs"
                  >
                    <X size={13} /> Cancel
                  </button>
                </>
              )}
              <button type="button" onClick={() => ask(PROMPT_FOR[drawer.item.source](drawer.item))} className="btn-accent gap-1.5 px-3 py-1.5 text-xs">
                <Sparkles size={13} /> {ACTION_FOR[drawer.item.source]}
              </button>
              {drawer.item.url && (
                <a href={drawer.item.url} target="_blank" rel="noreferrer" className="btn-ghost gap-1.5 px-3 py-1.5 text-xs">
                  Read source <ExternalLink size={12} />
                </a>
              )}
            </div>
          </div>
        )}
      </DeskDrawer>

      <DeskDrawer
        open={drawer?.type === "campaign" && Boolean(drawerCampaign)}
        title={drawerCampaign?.title ?? "Campaign"}
        onClose={() => setDrawer(null)}
      >
        {drawerCampaign && drawer?.type === "campaign" && (
          <CampaignDrawer
            countryCode={office.countryCode}
            campaign={drawerCampaign}
            focusVersionId={drawer.focusVersionId}
            onChanged={() => {
              void router.invalidate();
            }}
            onAsk={ask}
          />
        )}
      </DeskDrawer>

      <DeskDrawer open={drawer?.type === "kpi"} title={drawer?.type === "kpi" ? drawer.kpi.label : ""} onClose={() => setDrawer(null)}>
        {drawer?.type === "kpi" && (
          <>
            <KpiTrendChart kpis={[drawer.kpi]} accent={accent} benchmarks={office.benchmarks} />
            <button type="button" onClick={() => ask(`Why is ${drawer.kpi.label} moving the way it is, and what can I do about it?`)} className="btn-accent gap-1.5 px-3 py-1.5 text-xs">
              <Sparkles size={13} /> Ask why it is moving
            </button>
          </>
        )}
      </DeskDrawer>

      <DeskDrawer open={drawer?.type === "deep"} wide title="Deep dive · full ministry picture" onClose={() => setDrawer(null)}>
        <BriefAndPledges
          office={office}
          onTrack={onTrack}
          atRisk={atRisk}
          offTrack={offTrack}
          onTrackPct={counts.pledgesOnTrackPct ?? 0}
          onDraftReport={() => openWorkbench("generate")}
        />
        <KpiTrendChart kpis={office.kpis} accent={accent} />
        <PipelineFunnel
          investments={office.investments}
          pipelineUsd={pipelineUsd}
          lenderReadyCount={office.investments.filter((i) => i.lenderReady).length}
          accent={accent}
          onGenerateOnePager={() => openWorkbench("generate")}
        />
        <PressPulse signals={office.signals} commsDrafts={office.commsDrafts} onDraftMessage={() => openWorkbench("generate")} />
        <WhatIfGauge sectorSharePct={office.ministry.sectorSharePct} shockPct={shockPct} onShockChange={setShockPct} accent={accent} />
        <ProblemsAndCabinet
          problems={office.problems}
          cabinetItems={office.cabinetItems}
          accent={accent}
          onDraftSectorBrief={() => openWorkbench("generate")}
        />
      </DeskDrawer>

      <DeskDrawer
        open={drawer?.type === "plan"}
        wide
        title={
          drawer?.type === "plan" && drawer.focusKpiId
            ? `KPI Growth Brief · ${
                office.kpis.find((k) => k.id === drawer.focusKpiId)?.label ?? office.ministry.name
              }`
            : `${office.ministry.name} · Growth Plan`
        }
        onClose={() => setDrawer(null)}
      >
        {drawer?.type === "plan" && (
          <MinisterPlanPaper
            office={office}
            mode="drawer"
            {...(drawer.focusKpiId ? { focusKpiId: drawer.focusKpiId } : {})}
          />
        )}
      </DeskDrawer>
    </div>
  );
}
