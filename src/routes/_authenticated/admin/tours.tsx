import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { SuperAdminShell } from "@/components/admin/SuperAdminShell";
import {
  PRESENT_TOUR_CATALOG,
  TOUR_VOICE_PRESETS,
  getCatalogEntry,
  type PresentTourRecord,
  type TourScript,
  type TourVoicePreset,
} from "@/lib/present-tours";
import {
  listAdminPresentTours,
  queuePresentTour,
  savePresentTourScript,
  togglePresentTourEnabled,
} from "@/lib/present-tours/tours.functions";

export const Route = createFileRoute("/_authenticated/admin/tours")({
  head: () => ({
    meta: [
      { title: "Briefing Tours — GDPVision Admin" },
      { name: "description", content: "Configure, voice, queue, and publish chaptered Chamber tours for /present." },
      { property: "og:title", content: "Briefing Tours — GDPVision Admin" },
      { property: "og:description", content: "Manage chaptered Chamber tours shown on /present." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminToursPage,
});

function AdminToursPage() {
  const qc = useQueryClient();
  const listFn = useServerFn(listAdminPresentTours);
  const saveScriptFn = useServerFn(savePresentTourScript);
  const queueFn = useServerFn(queuePresentTour);
  const toggleFn = useServerFn(togglePresentTourEnabled);

  const tours = useQuery({
    queryKey: ["admin", "present-tours"],
    queryFn: () => listFn(),
  });

  const [selectedKey, setSelectedKey] = useState<string>(PRESENT_TOUR_CATALOG[0]?.cardKey ?? "");
  const [draftScript, setDraftScript] = useState<TourScript | null>(null);

  const activeRecord: PresentTourRecord | undefined = tours.data?.find(
    (t) => t.card_key === selectedKey,
  );
  const activeCatalog = getCatalogEntry(selectedKey);
  const script: TourScript = draftScript ?? activeRecord?.script ?? activeCatalog?.defaultScript ?? {
    hook: "",
    steps: [],
    outcome: "",
  };

  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ["admin", "present-tours"] });
    void qc.invalidateQueries({ queryKey: ["present", "enabled-tours"] });
  };

  const saveMutation = useMutation({
    mutationFn: () => saveScriptFn({ data: { cardKey: selectedKey, script } }),
    onSuccess: () => {
      toast.success("Tour script saved.");
      setDraftScript(null);
      invalidate();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not save script."),
  });

  const queueMutation = useMutation({
    mutationFn: (vars: { cardKey: string; queue: boolean }) =>
      queueFn({ data: { cardKey: vars.cardKey, queue: vars.queue, publishWhenReady: true, script } }),
    onSuccess: (_, vars) => {
      toast.success(vars.queue ? "Tour queued for production." : "Removed from queue.");
      invalidate();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not update queue."),
  });

  const toggleMutation = useMutation({
    mutationFn: (vars: { cardKey: string; enabled: boolean }) =>
      toggleFn({ data: vars }),
    onSuccess: (_, vars) => {
      toast.success(vars.enabled ? "Tour enabled on /present." : "Tour hidden from /present.");
      invalidate();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not update visibility."),
  });

  function selectTour(key: string) {
    setSelectedKey(key);
    setDraftScript(null);
  }

  function setVoice(preset: TourVoicePreset) {
    setDraftScript({
      ...script,
      voiceover: {
        presetId: preset.id,
        model: preset.model,
        voice: preset.voice,
        direction: preset.direction,
      },
    });
  }

  const queuedCount = (tours.data ?? []).filter((t) => t.production_status === "queued").length;
  const readyCount = (tours.data ?? []).filter((t) => t.production_status === "ready").length;
  const liveCount = (tours.data ?? []).filter((t) => t.enabled).length;

  return (
    <SuperAdminShell crumbs={[{ label: "Admin", to: "/admin/countries" }, { label: "Briefing Tours" }]} wide>
      <div className="space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-medium text-ink-950">Briefing Tours</h1>
            <p className="mt-1 max-w-2xl text-sm text-ink-500">
              Edit scripts, choose a voice, queue tours for recording, and switch them live on /present.
            </p>
          </div>
          <div className="flex gap-4 font-mono text-xs text-ink-700">
            <span>{liveCount} live</span>
            <span>{readyCount} ready</span>
            <span>{queuedCount} queued</span>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div className="space-y-1.5 rounded-sm border border-line-200 bg-paper-0 p-3">
            {(tours.data ?? []).map((t) => {
              const cat = getCatalogEntry(t.card_key);
              const active = t.card_key === selectedKey;
              return (
                <button
                  key={t.card_key}
                  type="button"
                  onClick={() => selectTour(t.card_key)}
                  className={`w-full rounded-sm border px-3 py-2 text-left text-sm transition-colors ${
                    active
                      ? "border-ink-950 bg-paper-100 text-ink-950"
                      : "border-transparent hover:bg-paper-50 text-ink-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{cat?.label ?? t.card_key}</span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ink-500">
                      {t.enabled ? "live" : t.production_status}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {activeRecord && (
            <div className="space-y-6 rounded-sm border border-line-200 bg-paper-0 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-200 pb-4">
                <div>
                  <h2 className="text-lg font-medium text-ink-950">
                    {activeCatalog?.label ?? activeRecord.card_key}
                  </h2>
                  <p className="font-mono text-xs text-ink-500">{activeCatalog?.routePattern}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      queueMutation.mutate({
                        cardKey: activeRecord.card_key,
                        queue: activeRecord.production_status !== "queued",
                      })
                    }
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    {activeRecord.production_status === "queued" ? "Cancel queue" : "Queue tour"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      toggleMutation.mutate({
                        cardKey: activeRecord.card_key,
                        enabled: !activeRecord.enabled,
                      })
                    }
                    className="btn-primary px-3 py-1.5 text-xs"
                  >
                    {activeRecord.enabled ? "Hide from /present" : "Show on /present"}
                  </button>
                </div>
              </div>

              {activeRecord.production_error && (
                <div className="rounded-sm border border-signal-negative bg-paper-50 p-3 text-xs text-signal-negative">
                  {activeRecord.production_error}
                </div>
              )}

              <div className="space-y-3">
                <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-500">Voice</div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {TOUR_VOICE_PRESETS.map((preset) => {
                    const chosen = (script.voiceover?.presetId ?? "warm-ministerial") === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setVoice(preset)}
                        className={`rounded-sm border p-3 text-left text-xs ${
                          chosen ? "border-ink-950 bg-paper-100" : "border-line-200 bg-paper-0"
                        }`}
                      >
                        <div className="font-medium text-ink-950">{preset.label}</div>
                        <div className="mt-0.5 text-ink-500">{preset.voice}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <label className="block">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-500">
                    Opening hook
                  </span>
                  <textarea
                    value={script.hook}
                    onChange={(e) => setDraftScript({ ...script, hook: e.target.value })}
                    rows={2}
                    className="mt-1 w-full rounded-sm border border-line-200 bg-paper-0 p-2.5 text-sm text-ink-950"
                  />
                </label>

                <div className="space-y-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-500">
                    Steps ({script.steps.length})
                  </span>
                  {script.steps.map((step, i) => (
                    <div key={i} className="space-y-2 rounded-sm border border-line-200 bg-paper-50 p-3">
                      <input
                        value={step.title}
                        onChange={(e) => {
                          const next = [...script.steps];
                          next[i] = { ...step, title: e.target.value };
                          setDraftScript({ ...script, steps: next });
                        }}
                        placeholder="Step title"
                        className="w-full rounded-sm border border-line-200 bg-paper-0 px-2.5 py-1.5 text-sm font-medium"
                      />
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          value={step.press}
                          onChange={(e) => {
                            const next = [...script.steps];
                            next[i] = { ...step, press: e.target.value };
                            setDraftScript({ ...script, steps: next });
                          }}
                          placeholder="You'll press"
                          className="rounded-sm border border-line-200 bg-paper-0 px-2.5 py-1.5 text-xs"
                        />
                        <input
                          value={step.result}
                          onChange={(e) => {
                            const next = [...script.steps];
                            next[i] = { ...step, result: e.target.value };
                            setDraftScript({ ...script, steps: next });
                          }}
                          placeholder="You'll get"
                          className="rounded-sm border border-line-200 bg-paper-0 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <textarea
                        value={step.narration}
                        onChange={(e) => {
                          const next = [...script.steps];
                          next[i] = { ...step, narration: e.target.value };
                          setDraftScript({ ...script, steps: next });
                        }}
                        rows={2}
                        placeholder="Narration"
                        className="w-full rounded-sm border border-line-200 bg-paper-0 p-2 text-xs"
                      />
                    </div>
                  ))}
                </div>

                <label className="block">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-500">
                    Closing outcome
                  </span>
                  <textarea
                    value={script.outcome}
                    onChange={(e) => setDraftScript({ ...script, outcome: e.target.value })}
                    rows={2}
                    className="mt-1 w-full rounded-sm border border-line-200 bg-paper-0 p-2.5 text-sm text-ink-950"
                  />
                </label>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => saveMutation.mutate()}
                    disabled={saveMutation.isPending}
                    className="btn-primary px-4 py-2 text-xs"
                  >
                    {saveMutation.isPending ? "Saving..." : "Save script"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </SuperAdminShell>
  );
}