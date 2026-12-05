import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Play } from "lucide-react";
import { CHAMBERS } from "@/lib/chambers";
import { getEnabledPresentTours } from "@/lib/present-tours/tours.functions";
import type { PresentTourRecord } from "@/lib/present-tours";
import { cn } from "@/lib/utils";

function formatDuration(sec: number | null | undefined): string {
  if (!sec || sec <= 0) return "";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

function isTourReady(record: PresentTourRecord | undefined): record is PresentTourRecord {
  return Boolean(record && record.production_status === "ready" && record.video_url);
}

export function PresentToursIndex() {
  const fetchTours = useServerFn(getEnabledPresentTours);
  const { data: toursMap } = useQuery({
    queryKey: ["present", "enabled-tours"],
    queryFn: () => fetchTours(),
    staleTime: 60_000,
  });

  const readyChamberCount = CHAMBERS.filter((c) =>
    isTourReady(toursMap?.[`present:chamber-${c.index}`]),
  ).length;

  const masterTour = toursMap?.["present-antigua:master"];
  const masterReady = isTourReady(masterTour);
  const brainTour = toursMap?.["present:antigua-brain"];
  const brainReady = isTourReady(brainTour);
  const vaultTour = toursMap?.["present:vault"];
  const vaultReady = isTourReady(vaultTour);

  const scrollToChamber = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <nav
      id="tours-index"
      aria-label="Guided tours index"
      className="relative border-b border-line-200 bg-paper-100/60 px-6 py-10 md:px-16 lg:px-24"
    >
      <div
        className="pointer-events-none absolute left-6 top-8 bottom-8 w-[2px] bg-ink-950 md:left-10"
        aria-hidden
      />
      <div className="mx-auto w-full max-w-[1400px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500">
              Guided Tours Index
            </div>
            <p className="mt-1.5 text-sm text-ink-700">
              Jump directly to any completed Chamber walkthrough{" "}
              <span className="font-mono text-xs text-ink-500 tabular-nums">
                ({readyChamberCount} of {CHAMBERS.length} ready)
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {vaultReady ? (
              <Link
                to="/vault"
                className="btn-tour inline-flex items-center gap-2 px-4 py-2 text-[12.5px]"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
                <span>Sovereign Vault Tour</span>
                {vaultTour.duration_sec ? (
                  <span className="font-mono text-[11px] text-ink-500 tabular-nums">
                    {formatDuration(vaultTour.duration_sec)}
                  </span>
                ) : null}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ) : null}
            {brainReady ? (
              <a
                href="#antigua-brain"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToChamber("antigua-brain");
                }}
                className="btn-tour inline-flex items-center gap-2 px-4 py-2 text-[12.5px]"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
                <span>Second Brain 2.0 Tour</span>
                {brainTour.duration_sec ? (
                  <span className="font-mono text-[11px] text-ink-500 tabular-nums">
                    {formatDuration(brainTour.duration_sec)}
                  </span>
                ) : null}
              </a>
            ) : null}
            {masterReady ? (
              <Link
                to="/present-antigua"
                className="btn-tour inline-flex items-center gap-2 px-4 py-2 text-[12.5px]"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
                <span>Antigua Master Walkthrough</span>
                {masterTour.duration_sec ? (
                  <span className="font-mono text-[11px] text-ink-500 tabular-nums">
                    {formatDuration(masterTour.duration_sec)}
                  </span>
                ) : null}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ) : null}
          </div>
        </div>

        <ol className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {CHAMBERS.map((chamber) => {
            const record = toursMap?.[`present:chamber-${chamber.index}`];
            const ready = isTourReady(record);
            const inProgress =
              record?.production_status === "producing" || record?.production_status === "queued";
            const targetId = `chamber-${chamber.index}`;
            const shortTitle = chamber.title.replace(/^The /, "");
            const duration = formatDuration(record?.duration_sec);
            const chapters = record?.chapters?.length ?? 0;

            if (ready) {
              return (
                <li key={chamber.index}>
                  <a
                    href={`#${targetId}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToChamber(targetId);
                    }}
                    className="group flex h-full flex-col justify-between rounded-md border border-ink-950/20 bg-paper-0 px-3.5 py-3 transition-colors hover:border-ink-950"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono text-xs font-medium tabular-nums"
                        style={{ color: `var(${chamber.accentVar})` }}
                      >
                        {chamber.index}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-950">
                        <Play className="h-2.5 w-2.5 fill-current" aria-hidden />
                        Ready
                      </span>
                    </div>
                    <div className="mt-2 text-sm font-medium leading-snug text-ink-950 group-hover:underline">
                      {shortTitle}
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-ink-500 tabular-nums">
                        {[duration, chapters > 0 ? `${chapters} ch` : ""].filter(Boolean).join(" · ")}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper-0">
                        <Play className="h-2.5 w-2.5 fill-current" aria-hidden />
                        Play tour
                      </span>
                    </div>
                  </a>
                </li>
              );
            }

            return (
              <li key={chamber.index}>
                <div
                  aria-disabled="true"
                  className={cn(
                    "flex h-full flex-col justify-between rounded-md border border-line-200 bg-paper-0/40 px-3.5 py-3 text-ink-500",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs tabular-nums text-ink-500">
                      {chamber.index}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
                      {inProgress ? "In progress" : "Upcoming"}
                    </span>
                  </div>
                  <div className="mt-2 text-sm leading-snug text-ink-500">{shortTitle}</div>
                  <div className="mt-2 font-mono text-[10px] text-ink-500/70">Not yet produced</div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}