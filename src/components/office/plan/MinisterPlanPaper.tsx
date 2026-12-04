import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowDownRight,
  ArrowUpRight,
  BookMarked,
  CheckCircle2,
  FileDown,
  Loader2,
  Maximize2,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Explain } from "@/components/explain/Explain";
import { Illustration } from "@/components/marketing/Illustration";
import "@/lib/explain/office-entries";
import type { MinisterOfficePayload } from "@/lib/office/office.functions";
import { getPlanCompletionIssue, pickIllustrationKey, PLAN_ILLUSTRATIONS } from "@/lib/office/plan";
import {
  approveMinisterPlan,
  generateMinisterPlan,
  getLatestMinisterPlan,
  savePlanToLibrary,
  submitPlanForApproval,
} from "@/lib/office/plan.functions";

import { MinisterPlanSectionCard } from "./MinisterPlanSectionCard";

function fmt(v: number | null): string {
  if (v === null) return "—";
  return v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function MinisterPlanPaper({
  office,
  focusKpiId,
  mode = "drawer",
}: {
  office: MinisterOfficePayload;
  focusKpiId?: string;
  mode?: "drawer" | "full";
}) {
  const focusedKpi = focusKpiId ? office.kpis.find((k) => k.id === focusKpiId) ?? null : null;
  const queryClient = useQueryClient();
  const getPlanFn = useServerFn(getLatestMinisterPlan);
  const generateFn = useServerFn(generateMinisterPlan);
  const submitFn = useServerFn(submitPlanForApproval);
  const approveFn = useServerFn(approveMinisterPlan);
  const saveLibraryFn = useServerFn(savePlanToLibrary);

  const [selectedVersion, setSelectedVersion] = useState<number | undefined>(undefined);
  const [building, setBuilding] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const queryKey = ["minister-plan", office.countryCode, office.ministry.id, focusKpiId ?? "rollup", selectedVersion ?? "latest"] as const;
  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () =>
      getPlanFn({
        data: {
          countryCode: office.countryCode,
          ministryId: office.ministry.id,
          ...(focusKpiId ? { kpiId: focusKpiId } : {}),
          ...(selectedVersion ? { version: selectedVersion } : {}),
        },
      }),
    refetchInterval: building ? 3000 : false,
  });

  const plan = data?.plan ?? null;
  const versions = data?.versions ?? [];
  const completionIssue = plan ? getPlanCompletionIssue(plan) : null;
  const planNeedsRepair = completionIssue !== null;
  const primarySection = focusedKpi
    ? plan?.sections.find((s) => s.kpiId === focusedKpi.id) ?? plan?.sections[0] ?? null
    : null;
  const coverArt = focusedKpi ? PLAN_ILLUSTRATIONS[pickIllustrationKey(focusedKpi.label, focusedKpi.unit)] : PLAN_ILLUSTRATIONS.cover;
  const reportTitle = focusedKpi ? `${focusedKpi.label}` : `${office.ministry.name}`;

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["minister-plan", office.countryCode, office.ministry.id] });
    void queryClient.invalidateQueries({ queryKey: ["kpi-brief-summaries", office.countryCode, office.ministry.id] });
  };

  const runGenerate = async () => {
    setBuilding(true);
    const sourceKpis = focusedKpi ? [focusedKpi] : office.kpis.slice(0, 6);
    const kpis = sourceKpis.map((k) => ({
      id: k.id,
      label: k.label,
      unit: k.unit,
      latestValue: k.latestValue,
      target: k.target,
    }));
    if (kpis.length === 0) {
      setBuilding(false);
      return;
    }
    const resuming = plan !== null && (plan.generationStatus !== "completed" || completionIssue !== null);
    let activePlanId = resuming ? plan.id : undefined;
    if (!resuming) setSelectedVersion(undefined);
    try {
      let completed = false;
      for (let step = 0; step < kpis.length + 2; step += 1) {
        const result = await generateFn({
          data: {
            countryCode: office.countryCode,
            countryName: office.countryCode,
            ministryId: office.ministry.id,
            ministrySlug: office.ministry.slug,
            ministryName: office.ministry.name,
            kpis,
            ...(focusKpiId ? { kpiId: focusKpiId } : {}),
            ...(activePlanId ? { planId: activePlanId } : {}),
          },
        });
        activePlanId = result.id;
        invalidate();
        if (result.generationStatus === "completed") {
          completed = true;
          break;
        }
      }
      if (!completed) throw new Error("The plan paused with work remaining. Select Resume plan to continue.");
      toast.success(focusedKpi ? `Growth Brief for ${focusedKpi.label} completed.` : "Executive Growth & Progress Plan completed.");
      invalidate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not generate plan. Completed sections are saved.");
      invalidate();
    } finally {
      setBuilding(false);
    }
  };

  const onSaveLibrary = async () => {
    if (!plan) return;
    setBusyAction("library");
    try {
      const res = await saveLibraryFn({
        data: {
          planId: plan.id,
          countryCode: office.countryCode,
          ministryId: office.ministry.id,
          ministrySlug: office.ministry.slug,
          ministryName: office.ministry.name,
        },
      });
      toast.success(`Saved to Ministry Vault (${res.fileName}).`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save to Library.");
    } finally {
      setBusyAction(null);
    }
  };

  const onSubmitApproval = async () => {
    if (!plan) return;
    setBusyAction("submit");
    try {
      await submitFn({ data: { planId: plan.id } });
      toast.success("Sent for second-official approval.");
      invalidate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit for approval.");
    } finally {
      setBusyAction(null);
    }
  };

  const onApprove = async () => {
    if (!plan) return;
    setBusyAction("approve");
    try {
      await approveFn({ data: { planId: plan.id } });
      toast.success("Plan approved for release.");
      invalidate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Approval failed.");
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-6 bg-paper-50 text-ink-950">
      {/* Action toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-200 bg-paper-0 px-5 py-3 print:hidden">
        <div className="flex items-center gap-2">
          {versions.length > 1 && (
            <select
              aria-label="Plan version"
              value={plan?.version ?? ""}
              onChange={(e) => setSelectedVersion(Number(e.target.value))}
              className="rounded border border-line-200 bg-paper-0 px-2 py-1 text-xs text-ink-900"
            >
              {versions.map((v) => (
                <option key={v.id} value={v.version}>
                  v{v.version} ({v.status})
                </option>
              ))}
            </select>
          )}
          {plan && (
            <span className="rounded-full border border-line-200 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-ink-600">
              {plan.status.replace("_", " ")}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {mode === "drawer" && (
            <Link
              to="/console/$code/office/$ministry/plan"
              params={{ code: office.countryCode, ministry: office.ministry.slug }}
              search={{ ...(focusKpiId ? { kpi: focusKpiId } : {}) }}
              className="btn-secondary text-xs"
            >
              <Maximize2 size={12} /> Full paper
            </Link>
          )}
          {plan && !planNeedsRepair && (
            <>
              <button type="button" onClick={() => window.print()} className="btn-ghost text-xs">
                <FileDown size={12} /> Download PDF
              </button>
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={onSaveLibrary}
                className="btn-ghost text-xs"
              >
                <BookMarked size={12} /> Save to Library
              </button>
              {plan.status === "draft" && (
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={onSubmitApproval}
                  className="btn-secondary text-xs"
                >
                  <Send size={12} /> Send for approval
                </button>
              )}
              {plan.status === "in_review" && (
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={onApprove}
                  className="btn-accent text-xs"
                >
                  <CheckCircle2 size={12} /> Approve
                </button>
              )}
            </>
          )}
          <button
            type="button"
            disabled={building}
            onClick={runGenerate}
            className="btn-primary text-xs"
          >
            {building ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
            {building
              ? "Building…"
              : planNeedsRepair
                ? "Repair plan"
                : plan
                  ? focusedKpi
                    ? "Rebuild KPI brief"
                    : "Rebuild growth plan"
                  : focusedKpi
                    ? "Build KPI Brief"
                    : "Build Growth Plan"}
          </button>
        </div>
      </div>

      {/* Resumable progress: completed research and KPI sections remain saved after an interruption. */}
      {(building || planNeedsRepair) && (
        <div className="flex items-center gap-3 border border-gold-500/40 bg-paper-0 px-4 py-3 text-xs text-ink-800 print:hidden">
          {building ? (
            <Loader2 size={14} className="shrink-0 animate-spin text-gold-500" />
          ) : (
            <RefreshCw size={14} className="shrink-0 text-gold-500" />
          )}
          <span>
            {building
              ? (plan?.generationStep ?? "Gathering Second Brain, Ministry Library, and independent research…")
              : `${completionIssue} Select Repair plan to fill the gaps without repeating complete sections.`}
          </span>
        </div>
      )}

      {isLoading ? (
        <div className="py-16 text-center text-sm text-ink-500">Loading Growth Plan…</div>
      ) : !plan ? (
        <div className="mx-auto max-w-2xl border border-line-200 bg-paper-0 p-8 text-center">
          <div className="mx-auto flex justify-center">
            <Illustration src={coverArt.url} variant="spot" />
          </div>
          <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-gold-500">
            {focusedKpi ? `KPI Growth Brief · ${office.countryCode}` : `Executive Growth Paper · ${office.countryCode}`}
          </p>
          <h2 className="mt-1 font-serif text-2xl text-ink-950">{reportTitle}</h2>
          {focusedKpi && (
            <div className="mx-auto mt-4 grid max-w-lg gap-2 border-y border-line-100 py-3 text-left text-xs sm:grid-cols-2">
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-ink-400">Focus</span>
                <span className="font-medium text-ink-900">
                  {focusedKpi.label} (current: <span className="office-num">{fmt(focusedKpi.latestValue)}</span>
                  {focusedKpi.unit ? ` ${focusedKpi.unit}` : ""})
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-ink-400">Goal</span>
                <span className="font-medium text-ink-900">
                  {focusedKpi.target !== null
                    ? `Reach ${fmt(focusedKpi.target)}${focusedKpi.unit ? ` ${focusedKpi.unit}` : ""}`
                    : "Establish a measurable growth target & 90-day to 3-year delivery plan"}
                </span>
              </div>
            </div>
          )}
          <p className="mx-auto mt-3 max-w-lg text-sm text-ink-600">
            {focusedKpi
              ? `Build a standalone McKinsey-style growth brief aligned specifically to ${focusedKpi.label}—grounded in your Second Brain, Ministry Library, and independent deep research.`
              : "Build a McKinsey-style executive plan for economic growth and measurable national progress, grounded in your Second Brain, Ministry Library documents, and independent deep research."}
          </p>
          <button type="button" disabled={building} onClick={runGenerate} className="btn-primary mt-5">
            <Sparkles size={14} /> {building ? "Building…" : focusedKpi ? "Build KPI Brief" : "Build Growth Plan"}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Title Page: Title, Focus, and Goal */}
          <section className="border border-line-200 bg-paper-0 p-6 md:p-8 print:break-after-page print:border-0 print:p-0">
            <div className="grid gap-6 md:grid-cols-[minmax(0,1.6fr)_auto] md:items-start">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-500">
                  {focusedKpi ? "KPI Growth & Progress Brief" : "Minister's Growth & Progress Plan"} · {office.countryCode} · Version {plan.version}
                </p>
                <h1 className="mt-2 font-serif text-2xl leading-tight text-ink-950 md:text-3xl">
                  {reportTitle}
                </h1>
                <p className="mt-1 text-xs text-ink-500">
                  {office.ministry.name}
                  {office.ministry.ministerName ? ` · ${office.ministry.ministerName}` : ""}
                </p>

                {/* Clear Title Page triad: Title · Focus · Goal */}
                <dl className="mt-5 grid gap-3 border-y border-line-200 py-4 sm:grid-cols-3">
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-500">Title</dt>
                    <dd className="mt-1 text-xs font-medium leading-snug text-ink-950">
                      {focusedKpi ? `${focusedKpi.label} Growth Brief` : `${office.ministry.name} Growth Plan`}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-500">Focus</dt>
                    <dd className="mt-1 text-xs leading-snug text-ink-800">
                      {focusedKpi
                        ? `${focusedKpi.label} · Current baseline ${fmt(primarySection?.currentValue ?? focusedKpi.latestValue)}${focusedKpi.unit ? ` ${focusedKpi.unit}` : ""}`
                        : `${plan.sections.length} priority ministry KPIs across ${office.ministry.name}`}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-500">Goal</dt>
                    <dd className="mt-1 text-xs leading-snug text-ink-800">
                      {focusedKpi
                        ? primarySection?.proposedTarget !== null && primarySection?.proposedTarget !== undefined
                          ? `Reach ${fmt(primarySection.proposedTarget)}${focusedKpi.unit ? ` ${focusedKpi.unit}` : ""}${primarySection.content.growthOutcome ? ` — ${primarySection.content.growthOutcome}` : ""}`
                          : primarySection?.content.growthOutcome || plan.summary.growthThesis || "Measurable improvement with quarterly progress reviews"
                        : plan.summary.growthThesis || "Measurable economic growth and delivery across priority KPIs"}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 border-l-2 border-ink-950 pl-4 font-serif text-base leading-relaxed text-ink-900 md:text-lg">
                  {plan.governingMessage || "Executive summary is being drafted."}
                </p>
              </div>
              <Illustration src={coverArt.url} variant={mode === "full" ? "spot" : "mark"} />
            </div>

            {plan.summary.growthThesis && (
              <div className="mt-6 border-t border-line-100 pt-5">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-500">
                  Growth &amp; progress mandate
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-800">{plan.summary.growthThesis}</p>
              </div>
            )}

            {/* Headline Recommendations */}
            {plan.summary.headlineRecommendations.length > 0 && (
              <div className="mt-6 border-t border-line-100 pt-5">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500">
                  Growth priorities
                </h2>
                <ol className="mt-3 grid gap-2.5 md:grid-cols-2">
                  {plan.summary.headlineRecommendations.map((rec, idx) => (
                    <li key={idx} className="flex gap-2.5 text-sm text-ink-800">
                      <span className="office-num shrink-0 text-gold-500">0{idx + 1}</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Compact KPI Overview Table */}
            <div className="mt-6 border-t border-line-100 pt-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500">
                  Growth &amp; progress scorecard
                </h2>
                <Explain id="office.plan_proposed_target">How proposed targets work</Explain>
              </div>
              <div className="mt-2 overflow-x-auto border border-line-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-paper-50 text-[10px] uppercase tracking-wider text-ink-500">
                    <tr>
                      <th className="border-b border-line-200 px-3 py-2">Indicator</th>
                      <th className="border-b border-line-200 px-3 py-2 text-right">Today</th>
                      <th className="border-b border-line-200 px-3 py-2 text-right">Target</th>
                      <th className="border-b border-line-200 px-3 py-2">Direction</th>
                      <th className="border-b border-line-200 px-3 py-2">Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {plan.sections.map((s) => {
                      const target = s.targetValue ?? s.proposedTarget;
                      const isProposed = s.targetValue === null && s.proposedTarget !== null;
                      return (
                        <tr key={s.id} className="border-b border-line-100 last:border-b-0">
                          <td className="px-3 py-2 font-medium text-ink-950">{s.kpiLabel}</td>
                          <td className="office-num px-3 py-2 text-right text-ink-950">{fmt(s.currentValue)}</td>
                          <td className="office-num px-3 py-2 text-right text-gold-500">
                            {fmt(target)}
                            {isProposed && <span className="ml-1 text-[10px] font-normal text-ink-400">(rec)</span>}
                          </td>
                          <td className="px-3 py-2 text-ink-700">
                            <span className="inline-flex items-center gap-1">
                              {s.direction === "down" ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
                              {s.direction === "down" ? "Reduce" : "Grow"}
                            </span>
                          </td>
                          <td className="px-3 py-2 capitalize text-ink-700">{s.confidence}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Expandable per-KPI sections */}
          <section className="border border-line-200 bg-paper-0 print:border-0">
            <div className="border-b border-line-200 bg-paper-50 px-5 py-2.5 print:bg-transparent print:px-0">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-600">
                Detailed growth &amp; progress plans ({plan.sections.length})
              </h2>
            </div>
            {plan.sections.map((section, idx) => (
              <MinisterPlanSectionCard
                key={section.id}
                section={section}
                exhibitNumber={idx + 1}
                defaultExpanded={mode === "full" || section.kpiId === focusKpiId}
                onSaved={invalidate}
              />
            ))}
          </section>
        </div>
      )}
    </div>
  );
}