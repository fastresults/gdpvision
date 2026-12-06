import { flagUrl } from "@/lib/caricom-registry";
import type { ExecutiveMasthead } from "@/lib/executive/types";
import { StatStrip, WorkspaceHeader, type StatItem } from "@/components/workspace";
import { useExecutiveDetail } from "./DetailModal";
import { relTime } from "./tone";

function gdpLabel(v: number | null): string {
  if (v == null) return "—";
  if (v >= 1e12) return `${(v / 1e12).toFixed(2)}tn`;
  if (v >= 1e9) return `${(v / 1e9).toFixed(2)}bn`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(1)}m`;
  return v.toLocaleString("en-US");
}

function salutation(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

/** Compact operational header + 4-stat KPI strip for the Country Brief workspace. */
export function PrincipalMasthead({
  masthead,
  principal = "Prime Minister",
  actions,
  onOpenBriefing,
}: {
  masthead: ExecutiveMasthead;
  principal?: string;
  actions?: React.ReactNode;
  onOpenBriefing?: () => void;
}) {
  const { open } = useExecutiveDetail();
  const flag = flagUrl(masthead.code, "w320");
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const stats: StatItem[] = [
    {
      label: masthead.gdp_year ? `GDP ${masthead.gdp_year}` : "GDP",
      value: gdpLabel(masthead.gdp_usd),
      onClick: () =>
        open({
          kind: "kpi",
          label: masthead.gdp_year ? `GDP ${masthead.gdp_year}` : "GDP",
          value: gdpLabel(masthead.gdp_usd),
          note: "Nominal GDP in current US dollars, as recorded on the country record.",
        }),
    },
    {
      label: "Currency",
      value: masthead.currency ?? "—",
      onClick: () =>
        open({
          kind: "kpi",
          label: "Currency",
          value: masthead.currency ?? "—",
          note: "Reporting currency of the national ledger.",
        }),
    },
    {
      label: "Grade A/B",
      value: masthead.grade_ab == null ? "—" : `${Math.round(masthead.grade_ab * 100)}%`,
      tone: masthead.grade_ab != null && masthead.grade_ab >= 0.7 ? "positive" : "caution",
      onClick: () =>
        open({
          kind: "kpi",
          label: "Grade A/B",
          value: masthead.grade_ab == null ? "—" : `${Math.round(masthead.grade_ab * 100)}%`,
          note: "Share of KPIs with a value on record graded A or B for source confidence.",
        }),
    },
    {
      label: "Corpus",
      value: masthead.corpus_fresh_at ? relTime(masthead.corpus_fresh_at) : "—",
      onClick: () =>
        open({
          kind: "kpi",
          label: "Corpus",
          value: masthead.corpus_fresh_at ? relTime(masthead.corpus_fresh_at) : "—",
          note: "Age of the most recent document ingested into the country corpus.",
        }),
    },
  ];

  return (
    <div className="space-y-3">
      <WorkspaceHeader
        title={masthead.name ?? masthead.code}
        eyebrow={`${salutation()}, ${principal}`}
        meta={today}
        leading={
          flag ? (
            <img
              src={flag}
              alt=""
              className="h-7 w-10 shrink-0 border border-line-200 object-cover"
              loading="lazy"
            />
          ) : undefined
        }
        actions={actions}
        onOpenBriefing={onOpenBriefing}
      />
      <StatStrip items={stats} />
    </div>
  );
}
