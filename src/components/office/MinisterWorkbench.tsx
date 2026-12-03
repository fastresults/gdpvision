import { useServerFn } from "@tanstack/react-start";
import { FileText, MessageCircle, Printer, Send, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Explain } from "@/components/explain/Explain";
import { askMinisterBrain, generateMinisterArtifact } from "@/lib/office/office-ai.functions";
import type { MinisterOfficePayload } from "@/lib/office/office.functions";

export type WorkbenchTab = "ask" | "generate" | "analyse";

interface Props {
  office: MinisterOfficePayload;
  open: boolean;
  activeTab: WorkbenchTab;
  onTabChange: (tab: WorkbenchTab) => void;
  onClose: () => void;
  shockPct: number;
  onShockChange: (v: number) => void;
}

const TEMPLATES = [
  { id: "cabinet_note", label: "Cabinet note" },
  { id: "quarterly_report", label: "Quarterly report" },
  { id: "investor_one_pager", label: "Investor one-pager" },
  { id: "press_statement", label: "Press statement" },
  { id: "sector_briefing", label: "Sector briefing" },
] as const;

export function MinisterWorkbench({
  office,
  open,
  activeTab,
  onTabChange,
  onClose,
  shockPct,
  onShockChange,
}: Props) {
  const askFn = useServerFn(askMinisterBrain);
  const genFn = useServerFn(generateMinisterArtifact);

  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [answers, setAnswers] = useState<
    Array<{ q: string; answer: string; chamber: string; citations: Array<{ index: number; title: string }> }>
  >([]);

  const [template, setTemplate] = useState<(typeof TEMPLATES)[number]["id"]>("cabinet_note");
  const [focus, setFocus] = useState("");
  const [saveToComms, setSaveToComms] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [draft, setDraft] = useState<{ title: string; body: string; chamber: string; savedId: string | null } | null>(
    null,
  );

  if (!open) return null;

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (q.length < 2) return;
    setAsking(true);
    try {
      const res = await askFn({
        data: { country_code: office.countryCode, ministry_slug: office.ministry.slug, question: q },
      });
      setAnswers((prev) => [{ q, answer: res.answer, chamber: res.chamber, citations: res.citations }, ...prev]);
      setQuestion("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not reach Second Brain.");
    } finally {
      setAsking(false);
    }
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    const f = focus.trim();
    if (f.length < 2) return;
    setGenerating(true);
    try {
      const res = await genFn({
        data: {
          country_code: office.countryCode,
          ministry_slug: office.ministry.slug,
          template,
          focus: f,
          save_to_comms: saveToComms,
        },
      });
      setDraft({ title: res.title, body: res.body, chamber: res.chamber, savedId: res.savedId });
      toast.success(res.savedId ? "Draft generated and saved to Comms Library for review." : "Draft generated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not generate draft.");
    } finally {
      setGenerating(false);
    }
  }

  const gdpDelta = ((office.ministry.sectorSharePct / 100) * shockPct * 1.15).toFixed(2);

  return (
    <aside
      aria-label="Ministry Workbench"
      className="fixed inset-x-0 bottom-16 z-40 flex max-h-[80dvh] flex-col border-t border-line-200 bg-paper-0 shadow-xl lg:sticky lg:top-20 lg:inset-auto lg:h-[calc(100dvh-6rem)] lg:max-h-none lg:w-[380px] lg:shrink-0 lg:border lg:shadow-none"
    >
      <div className="flex items-center justify-between border-b border-line-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles size={15} className="text-gold-500" />
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-950">
            Ministry Workbench
          </span>
        </div>
        <button type="button" onClick={onClose} aria-label="Close workbench" className="btn-ghost p-1">
          <X size={16} />
        </button>
      </div>

      <div className="grid grid-cols-3 border-b border-line-200 bg-paper-50">
        {[
          { id: "ask" as const, label: "Ask", icon: MessageCircle },
          { id: "generate" as const, label: "Generate", icon: FileText },
          { id: "analyse" as const, label: "Analyse", icon: SlidersHorizontal },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              className={`flex items-center justify-center gap-1.5 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                active ? "border-b-2 border-ink-950 bg-paper-0 text-ink-950" : "text-ink-500 hover:text-ink-950"
              }`}
            >
              <Icon size={13} />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "ask" && (
          <div className="space-y-4">
            <form onSubmit={handleAsk} className="space-y-2">
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
                Ask {office.ministry.name} Second Brain
              </label>
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                rows={3}
                placeholder="What is slowing down our flagship deliverables this quarter?"
                className="w-full border border-line-200 bg-paper-50 p-2.5 text-sm text-ink-950 focus:border-ink-950 focus:outline-none"
              />
              <button type="submit" disabled={asking} className="btn-primary w-full justify-center gap-2 text-xs">
                <Send size={13} />
                {asking ? "Consulting Second Brain…" : "Ask with citations"}
              </button>
            </form>

            {answers.length === 0 ? (
              <p className="text-xs leading-relaxed text-ink-500">
                Questions are scoped to {office.ministry.name} in {office.countryCode} and cite verified corpus records.
              </p>
            ) : (
              <div className="space-y-3">
                {answers.map((a, idx) => (
                  <div key={idx} className="space-y-2 border border-line-200 bg-paper-50 p-3">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold-500">{a.chamber}</p>
                    <p className="text-xs font-medium text-ink-950">{a.q}</p>
                    <p className="whitespace-pre-wrap text-xs leading-relaxed text-ink-800">{a.answer}</p>
                    {a.citations.length > 0 && (
                      <div className="border-t border-line-100 pt-2">
                        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-500">Sources</p>
                        <ul className="mt-1 space-y-0.5 text-[11px] text-ink-600">
                          {a.citations.map((c) => (
                            <li key={c.index}>
                              [{c.index}] {c.title}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "generate" && (
          <div className="space-y-4">
            <form onSubmit={handleGenerate} className="space-y-3">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
                  Template
                </label>
                <select
                  value={template}
                  onChange={(e) => setTemplate(e.target.value as (typeof TEMPLATES)[number]["id"])}
                  className="mt-1 w-full border border-line-200 bg-paper-50 px-2.5 py-2 text-sm text-ink-950"
                >
                  {TEMPLATES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
                  Focus or decision needed
                </label>
                <textarea
                  value={focus}
                  onChange={(e) => setFocus(e.target.value)}
                  rows={3}
                  placeholder="Summarise Q4 sector delivery and request Cabinet sign-off on Phase 2 funding."
                  className="mt-1 w-full border border-line-200 bg-paper-50 p-2.5 text-sm text-ink-950 focus:border-ink-950 focus:outline-none"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-ink-700">
                <input
                  type="checkbox"
                  checked={saveToComms}
                  onChange={(e) => setSaveToComms(e.target.checked)}
                />
                Save draft to Comms Library (two-person approval required before release)
              </label>
              <button type="submit" disabled={generating} className="btn-primary w-full justify-center text-xs">
                {generating ? "Drafting…" : "Generate draft"}
              </button>
            </form>

            {draft && (
              <div className="space-y-2 border border-line-200 bg-paper-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold-500">
                    {draft.chamber}
                  </span>
                  <button type="button" onClick={() => window.print()} className="btn-ghost gap-1 px-2 py-1 text-[11px]">
                    <Printer size={12} /> Print / PDF
                  </button>
                </div>
                <p className="font-serif text-sm text-ink-950">{draft.title}</p>
                <div className="max-h-72 overflow-y-auto whitespace-pre-wrap text-xs leading-relaxed text-ink-800">
                  {draft.body}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "analyse" && (
          <div className="space-y-4">
            <div className="border border-line-200 bg-paper-50 p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
                  What-if sector shift (Ch03)
                </span>
                <Explain id="office.whatif_gdp">
                  <span className="font-mono text-xs tabular-nums text-ink-950">{gdpDelta} pp GDP</span>
                </Explain>
              </div>
              <input
                type="range"
                min={-25}
                max={25}
                step={1}
                value={shockPct}
                onChange={(e) => onShockChange(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--gold-500)]"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums text-ink-500">
                <span>-25%</span>
                <span>Shift: {shockPct > 0 ? `+${shockPct}%` : `${shockPct}%`}</span>
                <span>+25%</span>
              </div>
              <p className="mt-2 text-[11px] text-ink-500">
                Illustrative estimate based on {office.ministry.sectorSharePct.toFixed(2)}% sector share of GDP.
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
                Caribbean peer benchmarks
              </p>
              {office.benchmarks.length === 0 ? (
                <p className="mt-2 text-xs text-ink-500">No peer benchmarks recorded for this country yet.</p>
              ) : (
                <div className="mt-2 space-y-2">
                  {office.benchmarks.map((b) => (
                    <div key={b.id} className="flex items-center justify-between border border-line-200 bg-paper-50 px-3 py-2 text-xs">
                      <div>
                        <p className="font-medium text-ink-950">{b.kpiCode}</p>
                        <p className="text-[11px] text-ink-500">vs {b.peerCountry}</p>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <p className="text-ink-950">
                          {b.countryValue !== null ? b.countryValue.toFixed(2) : "—"} /{" "}
                          {b.peerValue !== null ? b.peerValue.toFixed(2) : "—"}
                        </p>
                        {b.gap !== null && (
                          <p className={b.gap >= 0 ? "text-[var(--signal-positive)]" : "text-[var(--signal-negative)]"}>
                            {b.gap >= 0 ? `+${b.gap.toFixed(2)}` : b.gap.toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}