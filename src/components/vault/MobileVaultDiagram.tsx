import { useEffect, useState } from "react";
import { ArrowDown, ChevronDown, ShieldCheck } from "lucide-react";
import { CHAMBERS } from "@/lib/chambers";
import { PRIVATE_FEEDS, PUBLIC_SOURCES } from "@/components/present/second-brain-tooltips";
import type { VaultTourStepId } from "./SovereignVaultDiagram";

/** Phone schematic shares the narration stages and source catalogues with the full diagram. */
export function MobileVaultDiagram({ activeStep, steps }: {
  activeStep: VaultTourStepId | null;
  steps: readonly { id: VaultTourStepId; title: string; caption: string }[];
}) {
  const [open, setOpen] = useState<VaultTourStepId | null>("promise");
  useEffect(() => { if (activeStep) setOpen(activeStep); }, [activeStep]);
  return (
    <div className="mt-5 lg:hidden" data-mobile-vault>
      <div className="mb-4 flex items-center gap-3 border-y border-gold-500/50 py-4 text-ink-950">
        <ShieldCheck className="h-7 w-7 shrink-0 text-gold-500" />
        <span className="font-serif text-xl">Government-held sovereign perimeter</span>
      </div>
      <ol className="space-y-3">
        {steps.map((step, index) => <li key={step.id}>
          {index > 0 && <ArrowDown className="mx-auto mb-3 h-5 w-5 text-gold-500" aria-hidden />}
          <section className={`rounded-lg border bg-paper-0 ${activeStep === step.id ? "border-gold-500" : "border-line-200"}`}>
            <button type="button" className="btn-ghost grid w-full grid-cols-[28px_minmax(0,1fr)_20px] items-start gap-3 p-4 text-left" aria-expanded={open === step.id} onClick={() => setOpen(open === step.id ? null : step.id)}>
              <span className="font-mono text-gold-500">0{index + 1}</span>
              <span className="font-serif text-xl leading-snug text-ink-950">{step.title}</span>
              <ChevronDown className={`mt-1 h-5 w-5 ${open === step.id ? "rotate-180" : ""}`} />
            </button>
            <p className="px-4 pb-4 text-base leading-relaxed text-ink-700">{step.caption}</p>
            {open === step.id && <div className="border-t border-line-200 px-4 py-4">
              {step.id === "sources" && <ul className="divide-y divide-line-200">{PUBLIC_SOURCES.map((source) => <li key={source.label} className="py-3">
                <details><summary className="min-h-11 cursor-pointer font-medium">{source.fullName}</summary>
                  <p className="mt-2">{source.area}</p><ul className="mt-2 list-disc space-y-2 pl-5">{source.datasets.map((dataset) => <li key={dataset}>{dataset}</li>)}</ul>
                </details>
              </li>)}</ul>}
              {step.id === "private" && <ul className="divide-y divide-line-200">{PRIVATE_FEEDS.map((feed) => <li key={feed.label} className="py-3">
                <details><summary className="min-h-11 cursor-pointer font-medium">{feed.label}</summary><p className="mt-2">{feed.summary}</p><p className="mt-2 text-ink-500">{feed.custody}</p></details>
              </li>)}</ul>}
              {step.id === "chambers" && <ul className="space-y-3">{CHAMBERS.map((chamber) => <li key={chamber.index}><span className="mr-2 font-mono text-gold-500">{chamber.index}</span>{chamber.title}</li>)}</ul>}
              {step.id === "gate" && <ul className="space-y-3"><li>Cleared public reports · aggregated national indicators</li><li>Investor-ready summaries · verified briefs and bankable evidence</li><li>Raw records, models and methods remain inside the perimeter.</li></ul>}
              {["promise", "firewall", "brain"].includes(step.id) && <div className="flex flex-wrap items-center gap-2 text-sm text-ink-600">
                <span className="rounded border border-line-200 px-3 py-2">Public sources</span><span aria-hidden>→</span>
                <span className="rounded border border-gold-500 px-3 py-2">Second Brain & local AI</span><span aria-hidden>→</span>
                <span className="rounded border border-line-200 px-3 py-2">Ten Chambers</span>
              </div>}
            </div>}
          </section>
        </li>)}
      </ol>
    </div>
  );
}