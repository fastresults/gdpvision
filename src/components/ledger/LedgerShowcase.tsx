import { Link } from "@tanstack/react-router";
import { Suspense, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { BookOpen, Clock } from "lucide-react";

import { Illustration } from "@/components/marketing/Illustration";
import chamber_01Art from "@/assets/chambers/chamber-01.jpg.asset.json";
import { GdpVizStudio } from "@/components/viz/GdpVizStudio";
import { AskTheLedger } from "@/components/ledger/AskTheLedger";
import { LedgerBriefingPanel } from "@/components/briefing/BriefingVisuals";
import { OwnershipNotice } from "@/components/legal/OwnershipNotice";
import { usePresentMode } from "@/lib/present-mode";
import type { InstanceOverview } from "@/lib/ledger.functions";
import {
  getBriefingVizOverview,
  getBriefingSectorEvidence,
  getBriefingCapitalFlows,
  askBriefingLedger,
  expandBriefingLedgerAnswer,
  transcribeBriefingAudio,
} from "@/lib/present/ledger-public.functions";

export type LedgerBackLink = {
  to: string;
  params?: Record<string, string>;
  label: string;
};

export function LedgerShowcase({
  overview,
  code,
  mode,
  shareToken,
  backTo,
  extraFooter,
}: {
  overview: InstanceOverview;
  code: string;
  mode: "admin" | "briefing";
  shareToken?: string;
  backTo: LedgerBackLink;
  extraFooter?: React.ReactNode;
}) {
  const presentMode = usePresentMode();
  const isBriefing = mode === "briefing";

  const briefingViz = useServerFn(getBriefingVizOverview);
  const briefingEvidence = useServerFn(getBriefingSectorEvidence);
  const briefingFlows = useServerFn(getBriefingCapitalFlows);
  const briefingAsk = useServerFn(askBriefingLedger);
  const briefingTranscribe = useServerFn(transcribeBriefingAudio);
  const briefingExpand = useServerFn(expandBriefingLedgerAnswer);

  return (
    <div className="min-h-dvh bg-paper-0 text-ink-950">
      <CeremonialHeader overview={overview} backTo={backTo} />

      <main className="mx-auto max-w-7xl space-y-14 px-6 py-10 md:px-10">
        <section className="space-y-4" data-tour-anchor="ledger-studio">
          <SectionHeading
            eyebrow="Hero visualization"
            title="Composition, trend, and trust"
            blurb="Sector treemap, macro strip, ministry×sector heatmap, KPI series, and the fiscal horizon — every chart backed by the same evidence rail."
          />
          {presentMode && <LedgerBriefingPanel />}
          <Suspense fallback={<Skeleton height={520} />}>
            <GdpVizStudio
              code={code}
              allowDossier={!isBriefing}
              fetchOverviewOverride={
                isBriefing ? () => briefingViz({ data: { token: shareToken } }) : undefined
              }
              fetchEvidenceOverride={
                isBriefing
                  ? ({ data }) =>
                      briefingEvidence({
                        data: { sectorCode: data.sectorCode, token: shareToken },
                      })
                  : undefined
              }
              fetchFlowsOverride={
                isBriefing ? () => briefingFlows({ data: { token: shareToken } }) : undefined
              }
            />
          </Suspense>
        </section>

        <section className="space-y-4" data-tour-anchor="ledger-ask">
          <SectionHeading
            eyebrow="Ask the Ledger"
            title="Retrieval-only Q&A, grounded in this country's second brain"
            blurb={
              isBriefing
                ? "Every answer cites the source and flags confidence when evidence is thin."
                : "Every answer cites the source, refuses ungrounded claims, and can be pinned as a figure snapshot."
            }
          />
          <AskTheLedger
            countryCode={code}
            countryName={overview.country.name}
            allowPin={!isBriefing}
            askOverride={
              isBriefing
                ? ({ data }) =>
                    briefingAsk({
                      data: {
                        question: data.question,
                        sectorCode: data.sectorCode,
                        token: shareToken,
                      },
                    })
                : undefined
            }
expandOverride={
              isBriefing
                ? ({ data }) =>
                    briefingExpand({
                      data: {
                        artifact: data.artifact,
                        sourceQuestion: data.sourceQuestion,
                        sourceAnswer: data.sourceAnswer,
                        citations: data.citations,
                        ...(data.refinement ? { refinement: data.refinement } : {}),
                        ...(shareToken ? { token: shareToken } : {}),
                      },
                    })
                : undefined
            }
                        transcribeOverride={
              isBriefing
                ? ({ data }) =>
                    briefingTranscribe({
                      data: { base64: data.base64, mime: data.mime, token: shareToken },
                    })
                : undefined
            }
          />
        </section>

        {extraFooter}

        <div className="border-t border-line-200 pt-6">
          <OwnershipNotice variant="footer" />
        </div>
      </main>
    </div>
  );
}

function CeremonialHeader({
  overview,
  backTo,
}: {
  overview: InstanceOverview;
  backTo: LedgerBackLink;
}) {
  const { country } = overview;

  return (
    <header
      data-tour-anchor="ledger-header"
      className="relative overflow-hidden border-b border-line-200 bg-gradient-to-br from-paper-0 via-paper-0 to-[color-mix(in_oklab,var(--color-gold-500)_6%,transparent)]"
    >
      <div
        className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[color-mix(in_oklab,var(--color-gold-500)_10%,transparent)] blur-3xl"
        aria-hidden
      />
      <div className="mx-auto max-w-7xl px-6 py-10 md:px-10">
        <div className="flex items-center justify-between gap-4">
          <Link
            to={backTo.to as never}
            params={backTo.params as never}
            className="font-mono text-[10px] uppercase tracking-[0.28em] text-ink-500 hover:text-ink-950"
          >
            ← {backTo.label}
          </Link>
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.28em] text-ink-500">
            <BookOpen size={12} strokeWidth={1.5} />
            Chamber 01 · The National Ledger
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-[auto,1fr,auto] md:items-end">
          <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full border border-ink-950 bg-paper-0 shadow-sm md:h-28 md:w-28">
            <span className="font-serif text-3xl tracking-tight md:text-4xl">
              {country.code.slice(0, 3)}
            </span>
          </div>

          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-ink-500">
              {country.code} · {country.currency} · fiscal year starts month{" "}
              {country.fiscalYearStartMonth}
              {country.isCbiState && " · CBI state"}
            </p>
            <h1 className="mt-2 font-serif text-4xl leading-tight md:text-6xl">{country.name}</h1>
            <p className="mt-3 max-w-2xl text-sm text-ink-500">
              An evidence-anchored view of what this economy is made of, how confident we are in the
              numbers, and where they are trending. Every figure below can be traced to a source.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 md:items-end">
            <Illustration
              src={chamber_01Art.url}
              alt="Engraving for the National Ledger"
              variant="mark"
              className="hidden md:block"
            />
            <div className="text-right">
              <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink-500">
                GDP
              </div>
              <div className="font-serif text-4xl tabular-nums md:text-5xl">
                {formatUsd(overview.country.countryPack?.gdp_current_usd as number | undefined)}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
                {`${overview.country.countryPack?.gdp_year ?? "—"}`}
              </div>
            </div>
            <LiveClock />
          </div>
        </div>

        <div
          data-tour-anchor="ledger-answer-strip"
          className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded border border-line-200 bg-line-200 md:grid-cols-3"
        >
          <AnswerCell
            label="Sectors ledgered"
            value={String(overview.composition.length)}
            hint="Committed shares"
            grade={topGrade(overview.composition.map((c) => c.confidence_grade))}
          />
          <AnswerCell
            label="Exposure index"
            value={overview.exposureIndex ? `${overview.exposureIndex.value.toFixed(1)}` : "—"}
            hint={overview.exposureIndex?.period ?? "not yet ledgered"}
            grade={overview.exposureIndex?.confidence_grade ?? null}
          />
          <AnswerCell
            label="Currency"
            value={country.currency}
            hint={country.isCbiState ? "CBI programme active" : "No CBI"}
            grade="A"
          />
        </div>
      </div>
    </header>
  );
}

function LiveClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500">
      <Clock size={12} strokeWidth={1.5} />
      as of {now ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}
    </div>
  );
}

function AnswerCell({
  label,
  value,
  hint,
  grade,
}: {
  label: string;
  value: string;
  hint?: string;
  grade: string | null;
}) {
  return (
    <div className="flex items-center justify-between gap-3 bg-paper-0 px-5 py-4">
      <div className="min-w-0">
        <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink-500">{label}</div>
        <div className="mt-1 font-serif text-2xl tabular-nums leading-tight">{value}</div>
        {hint && (
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">{hint}</div>
        )}
      </div>
      {grade && <GradeChip grade={grade} />}
    </div>
  );
}

function GradeChip({ grade }: { grade: string }) {
  const g = grade.toUpperCase();
  const styles: Record<string, string> = {
    A: "bg-ink-950 text-paper-0 border-ink-950",
    B: "bg-paper-0 text-ink-950 border-ink-950",
    C: "bg-paper-0 text-ink-500 border-line-200",
    D: "bg-paper-0 text-ink-500 border-dashed border-line-200",
  };
  return (
    <span
      title={`Confidence grade ${g}`}
      className={`grid h-7 w-7 shrink-0 place-items-center rounded-sm border font-mono text-[11px] font-semibold ${styles[g] ?? styles["C"]}`}
    >
      {g}
    </span>
  );
}

function topGrade(grades: string[]): string {
  const rank: Record<string, number> = { A: 4, B: 3, C: 2, D: 1 };
  return grades.reduce(
    (best, g) => ((rank[g.toUpperCase()] ?? 0) > (rank[best] ?? 0) ? g.toUpperCase() : best),
    "D",
  );
}

function formatUsd(v: number | undefined | null): string {
  if (!v || Number.isNaN(Number(v))) return "—";
  const n = Number(v);
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toLocaleString()}`;
}

function SectionHeading({
  eyebrow,
  title,
  blurb,
}: {
  eyebrow: string;
  title: string;
  blurb?: string;
}) {
  return (
    <div>
      <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-ink-500">{eyebrow}</div>
      <h2 className="mt-1 font-serif text-2xl md:text-3xl">{title}</h2>
      {blurb && <p className="mt-1 max-w-2xl text-sm text-ink-500">{blurb}</p>}
    </div>
  );
}

function Skeleton({ height }: { height: number }) {
  return (
    <div
      style={{ height }}
      className="animate-pulse rounded border border-line-200 bg-paper-50"
    />
  );
}