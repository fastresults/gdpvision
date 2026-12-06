import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { VideoPlayIcon } from "@/components/media/VideoPlayIcon";
import { CHAMBERS } from "@/lib/chambers";
import { getEnabledPresentTours } from "@/lib/present-tours/tours.functions";
import type { PresentTourRecord } from "@/lib/present-tours";
import { cn } from "@/lib/utils";

interface FeaturedTourTarget {
  key: string;
  label: string;
  targetId: string;
  registryKey?: string;
}

const FEATURED_TOUR_TARGETS: readonly FeaturedTourTarget[] = [
  { key: "platform-wiring", label: "Full Enterprise Map", targetId: "platform-wiring", registryKey: "present:platform-wiring" },
  { key: "vault", label: "Sovereign Vault Tour", targetId: "vault-tour", registryKey: "present:vault" },
  { key: "brain", label: "Second Brain 2.0 Tour", targetId: "antigua-brain", registryKey: "present:antigua-brain" },
  { key: "master", label: "Antigua Master Walkthrough", targetId: "master-walkthrough", registryKey: "present-antigua:master" },
  { key: "engine", label: "Data & Decision Flow", targetId: "engine" },
  { key: "journeys", label: "By Chamber", targetId: "journeys" },
  { key: "minister-desk", label: "Minister's Desk", targetId: "minister-desk", registryKey: "present:minister-desk" },
];

function formatDuration(sec: number | null | undefined): string {
  if (!sec || sec <= 0) return "";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

function isTourReady(record: PresentTourRecord | undefined): record is PresentTourRecord {
  return Boolean(record && record.production_status === "ready" && record.video_url);
}

function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reducedMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  if (typeof window !== "undefined") {
    window.history.replaceState(null, "", `#${id}`);
  }
  if (!reducedMotion) {
    el.removeAttribute("data-jump-flash");
    void el.offsetWidth;
    el.setAttribute("data-jump-flash", "true");
    window.setTimeout(() => {
      el.removeAttribute("data-jump-flash");
    }, 1200);
  }
}

export function PresentToursIndex() {
  const [selectedKeys, setSelectedKeys] = useState<Record<string, boolean>>({});
  const markSelected = (key: string) =>
    setSelectedKeys((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  const fetchTours = useServerFn(getEnabledPresentTours);
  const { data: toursMap } = useQuery({
    queryKey: ["present", "enabled-tours"],
    queryFn: () => fetchTours(),
    staleTime: 60_000,
  });

  const readyChamberCount = CHAMBERS.filter((c) =>
    isTourReady(toursMap?.[`present:chamber-${c.index}`]),
  ).length;

  const featuredTours = FEATURED_TOUR_TARGETS.flatMap((item) => {
    if (!item.registryKey) {
      return [{ ...item, durationSec: null as number | null }];
    }
    const record = toursMap?.[item.registryKey];
    if (!isTourReady(record)) return [];
    return [{ ...item, durationSec: record.duration_sec ?? null }];
  });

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
            {featuredTours.map((item) => (
              <a
                key={item.key}
                href={`#${item.targetId}`}
                onClick={(e) => {
                  e.preventDefault();
                  markSelected(item.key);
                  jumpTo(item.targetId);
                }}
                className="btn-tour inline-flex items-center gap-2 px-4 py-2 text-[12.5px]"
              >
                <VideoPlayIcon className="h-3.5 w-3.5" pulsing={!selectedKeys[item.key]} />
                <span>{item.label}</span>
                {item.durationSec ? (
                  <span className="font-mono text-[11px] text-ink-500 tabular-nums">
                    {formatDuration(item.durationSec)}
                  </span>
                ) : null}
              </a>
            ))}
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
                      markSelected(targetId);
                      jumpTo(targetId);
                    }}
                    className="group flex h-full flex-col justify-between rounded-md border border-ink-950/20 bg-paper-0 px-4 py-4 transition-colors hover:border-ink-950"
                  >
                    <div>
                      <div
                        className="h-[3px] w-10 rounded-full"
                        style={{ backgroundColor: `var(${chamber.accentVar})` }}
                        aria-hidden
                      />
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span
                          className="font-mono text-xs font-semibold tabular-nums"
                          style={{ color: `var(${chamber.accentVar})` }}
                        >
                          {chamber.index}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-950">
                          <VideoPlayIcon className="h-2.5 w-2.5" pulsing={!selectedKeys[targetId]} />
                          Ready
                        </span>
                      </div>
                      <div className="mt-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-600 group-hover:text-ink-950">
                        {shortTitle}
                      </div>
                      <p className="mt-2 text-[15px] font-semibold leading-snug text-ink-950">
                        {chamber.promise}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-line-100 pt-3">
                      <span className="font-mono text-[10px] text-ink-500 tabular-nums">
                        {[duration, chapters > 0 ? `${chapters} ch` : ""].filter(Boolean).join(" · ")}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper-0">
                        <VideoPlayIcon className="h-2.5 w-2.5" pulsing={!selectedKeys[targetId]} />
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
                    "flex h-full flex-col justify-between rounded-md border border-line-200 bg-paper-0/40 px-4 py-4 text-ink-500",
                  )}
                >
                  <div>
                    <div
                      className="h-[3px] w-10 rounded-full opacity-40"
                      style={{ backgroundColor: `var(${chamber.accentVar})` }}
                      aria-hidden
                    />
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs tabular-nums text-ink-500">
                        {chamber.index}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
                        {inProgress ? "In progress" : "Upcoming"}
                      </span>
                    </div>
                    <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-500">
                      {shortTitle}
                    </div>
                    <p className="mt-2 text-[15px] font-semibold leading-snug text-ink-600">
                      {chamber.promise}
                    </p>
                  </div>
                  <div className="mt-4 border-t border-line-100 pt-3 font-mono text-[10px] text-ink-500/70">
                    Not yet produced
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}