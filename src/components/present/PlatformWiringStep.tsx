import { useEffect, useRef, useState } from "react";
import {
  Globe,
  Landmark,
  Route,
  Scale,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { CHAMBERS } from "@/lib/chambers";
import { supabase } from "@/integrations/supabase/client";
import { EcosystemMap } from "@/components/present/EcosystemMap";
import { TourPlayer, type TourPlayerHandle } from "@/components/present/TourPlayer";
import { cn } from "@/lib/utils";
import { usePresentationPhone } from "./usePresentationPhone";
import { PhoneSheet } from "./PhoneSheet";
import {
  GDP_GROWTH_PATH_BULLETS,
  GOVERNANCE_SHIFT_BULLETS,
  WIRING_STAGES,
  getWiringChildren,
  getWiringNodeById,
  getWiringNodes,
  type GrowthPathIcon,
  type WiringNode,
} from "@/lib/present/platform-wiring";

const GROWTH_PATH_ICONS: Record<GrowthPathIcon, typeof ShieldCheck> = {
  "shield-check": ShieldCheck,
  scale: Scale,
  landmark: Landmark,
  route: Route,
  globe: Globe,
  "trending-up": TrendingUp,
};

function GrowthPathSpine() {
  const listRef = useRef<HTMLOListElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      setRevealed(true);
      return;
    }
    const el = listRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const lastIdx = GDP_GROWTH_PATH_BULLETS.length - 1;

  return (
    <ol ref={listRef} className="mt-5">
      {GDP_GROWTH_PATH_BULLETS.map((item, idx) => {
        const Icon = GROWTH_PATH_ICONS[item.icon];
        const isLast = idx === lastIdx;
        const stepNumber = String(idx + 1).padStart(2, "0");

        if (isLast) {
          return (
            <li key={item.title} className="group pt-1">
              <div
                className={cn(
                  "flex items-start gap-3.5 rounded-xl border border-gold-500/70 bg-paper-0 p-4 ring-1 ring-gold-300/60 transition-all duration-500 motion-reduce:transition-none sm:gap-4",
                  revealed
                    ? "translate-y-0 opacity-100"
                    : "translate-y-1 opacity-75 motion-reduce:translate-y-0 motion-reduce:opacity-100",
                )}
                style={{ transitionDelay: `${idx * 90}ms` }}
              >
                <div
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-500 bg-gold-500 text-paper-0 transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-gold-500">
                    <span>{stepNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span>Outcome</span>
                  </div>
                  <div className="mt-0.5 font-serif text-[20px] leading-snug text-ink-950">
                    {item.title}
                  </div>
                  <p className="mt-1 text-[14px] leading-relaxed text-ink-700">
                    {item.body}
                  </p>
                </div>
              </div>
            </li>
          );
        }

        return (
          <li
            key={item.title}
            className="group flex items-stretch gap-3.5 sm:gap-4"
          >
            <div className="flex flex-col items-center">
              <div
                aria-hidden="true"
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-paper-0 text-gold-500 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-gold-500 group-hover:bg-paper-50 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0",
                  revealed ? "border-gold-500/70" : "border-gold-300",
                )}
                style={{ transitionDelay: `${idx * 90}ms` }}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.85} />
              </div>
              <div
                aria-hidden="true"
                className="relative my-1 w-[2px] flex-1 min-h-[24px] overflow-hidden rounded-full bg-line-200"
              >
                <div
                  className={cn(
                    "h-full w-full origin-top bg-gold-500 transition-transform duration-500 ease-out group-hover:bg-gold-hover motion-reduce:transition-none",
                    revealed
                      ? "scale-y-100"
                      : "scale-y-0 motion-reduce:scale-y-100",
                  )}
                  style={{ transitionDelay: `${idx * 110 + 80}ms` }}
                />
              </div>
            </div>

            <div className="min-w-0 flex-1 pb-5 pt-0.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-500">
                {stepNumber}
              </div>
              <div className="mt-0.5 font-serif text-[19px] leading-snug text-ink-950">
                {item.title}
              </div>
              <p className="mt-1 text-[14px] leading-relaxed text-ink-700">
                {item.body}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const MICRO = "font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500";
const H2 =
  "font-display text-[clamp(2rem,4vw,3.4rem)] leading-[1.06] tracking-[-0.01em] text-ink-950";
const LEDE = "text-[clamp(1.05rem,1.45vw,1.3rem)] leading-[1.5] text-ink-700";

function ArrowConnector({ active, delayMs }: { active: boolean; delayMs: number }) {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center py-1 lg:px-1 lg:py-0"
    >
      {/* Desktop horizontal arrow */}
      <svg
        viewBox="0 0 36 16"
        className="hidden h-4 w-7 shrink-0 lg:block"
        fill="none"
      >
        <path
          d="M1 8H31M25 2.5L31.5 8L25 13.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-line-200"
        />
        <path
          d="M1 8H31M25 2.5L31.5 8L25 13.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-gold-500 motion-reduce:hidden"
          style={{
            strokeDasharray: 48,
            strokeDashoffset: active ? 0 : 48,
            transition: `stroke-dashoffset 650ms ease ${delayMs}ms`,
          }}
        />
      </svg>
      {/* Mobile vertical arrow */}
      <svg
        viewBox="0 0 16 28"
        className="h-6 w-4 shrink-0 lg:hidden"
        fill="none"
      >
        <path
          d="M8 1V24M3 18.5L8 24.5L13 18.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-gold-500"
        />
      </svg>
    </div>
  );
}

function FlowColumnArrow() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center py-1 lg:px-1 lg:py-0">
      <svg viewBox="0 0 28 16" className="hidden h-4 w-6 shrink-0 lg:block" fill="none">
        <path
          d="M1 8H24M19 3L24.5 8L19 13"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-gold-500"
        />
      </svg>
      <svg viewBox="0 0 16 24" className="h-5 w-4 shrink-0 lg:hidden" fill="none">
        <path
          d="M8 1V20M3.5 15.5L8 20.5L12.5 15.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-gold-500"
        />
      </svg>
    </div>
  );
}

function NodeLinkChip({
  id,
  onJump,
}: {
  id: string;
  onJump: (node: WiringNode) => void;
}) {
  const target = getWiringNodeById(id);
  if (!target) return null;
  const parent = target.parentId ? getWiringNodeById(target.parentId) : undefined;
  return (
    <button
      type="button"
      onClick={() => onJump(target)}
      className="card-choice flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[12px]"
    >
      <span className="min-w-0">
        <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-gold-500">
          {parent ? `${parent.title} · ${target.step ?? ""}` : target.step}
        </span>
        <span className="block truncate font-serif text-[14px] text-ink-950">{target.title}</span>
      </span>
      <span aria-hidden="true" className="shrink-0 font-mono text-[11px] text-ink-500">
        →
      </span>
    </button>
  );
}

function Level3Schematic({
  node,
  techView,
  onJump,
}: {
  node: WiringNode;
  techView: boolean;
  onJump: (target: WiringNode) => void;
}) {
  return (
    <div data-tour-anchor={`wiring-${node.id}`} className="space-y-5">
      <div className="border-b border-line-200 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-gold-500">
            {node.step ? `${node.step} · Enterprise schematic` : "Enterprise schematic"}
          </span>
          {techView && node.techNames && node.techNames.length > 0 && (
            <span className="font-mono text-[10px] text-ink-500">
              {node.techNames.join(" · ")}
            </span>
          )}
        </div>
        <h3 className="mt-1.5 font-serif text-[24px] leading-snug text-ink-950">{node.title}</h3>
        {node.decision && (
          <p className="mt-1 text-[14px] italic text-ink-700">{node.decision}</p>
        )}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-stretch">
        {/* Column 1: Feeds in */}
        <div className="card-surface flex flex-col p-4 lg:w-[25%]">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
            Feeds in ({node.feedsFrom.length})
          </div>
          <div className="mt-3 space-y-2">
            {node.feedsFrom.map((id) => (
              <NodeLinkChip key={id} id={id} onJump={onJump} />
            ))}
          </div>
        </div>

        <FlowColumnArrow />

        {/* Column 2: Working parts */}
        <div className="card-surface flex flex-1 flex-col p-4 sm:p-5">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold-500">
            Working parts ({node.parts.length})
          </div>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {node.parts.map((part) => (
              <li
                key={part.label}
                className="rounded-sm border border-line-100 bg-paper-50 p-3"
              >
                <div className="font-serif text-[15px] leading-snug text-ink-950">
                  {part.label}
                </div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink-600">{part.detail}</p>
                {techView && part.techName && (
                  <div className="mt-2 font-mono text-[10px] text-ink-500">{part.techName}</div>
                )}
              </li>
            ))}
          </ul>
        </div>

        <FlowColumnArrow />

        {/* Column 3: Outputs & where results go */}
        <div className="card-surface flex flex-col p-4 lg:w-[27%]">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
            Outputs
          </div>
          <ul className="mt-2.5 space-y-1.5 text-[12.5px] leading-snug text-ink-800">
            {node.outputs.map((out) => (
              <li key={out} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500"
                />
                <span>{out}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-line-100 pt-3">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
              Where results go ({node.feedsTo.length})
            </div>
            <div className="mt-2 space-y-2">
              {node.feedsTo.map((id) => (
                <NodeLinkChip key={id} id={id} onJump={onJump} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PlatformWiringStep() {
  const ref = useRef<HTMLDivElement>(null);
  const tourRef = useRef<TourPlayerHandle>(null);
  const [pulseActive, setPulseActive] = useState(false);
  const [path, setPath] = useState<string[]>([]);
  const [customNode, setCustomNode] = useState<WiringNode | null>(null);
  const [expanded, setExpanded] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [techView, setTechView] = useState(false);
  const [tourWide, setTourWide] = useState(false);
  const [tourPlaying, setTourPlaying] = useState(false);
  const [hasPlayedTour, setHasPlayedTour] = useState(false);
  const isMobile = usePresentationPhone();
  const [phoneDetail, setPhoneDetail] = useState<WiringNode | null>(null);

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setIsSignedIn(Boolean(data.session));
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPulseActive(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const chamberPreview = CHAMBERS.slice(0, 4).map((c) => `${c.index} ${c.title}`);

  const activeStage = path[0] ? getWiringNodeById(path[0]) : undefined;
  const activeDetail =
    customNode && path[1] === customNode.id
      ? customNode
      : path[1]
        ? getWiringNodeById(path[1])
        : undefined;
  const stageChildren = activeStage ? getWiringChildren(activeStage.id) : [];

  function drillIntoStage(stageId: string) {
    setExpanded(false);
    setCustomNode(null);
    setPath([stageId]);
  }

  function drillIntoNode(node: WiringNode) {
    if (isMobile) {
      setPhoneDetail(node);
      return;
    }
    setExpanded(false);
    if (node.level === 1) {
      setCustomNode(null);
      setPath([node.id]);
    } else if (node.parentId) {
      setCustomNode(getWiringNodeById(node.id) ? null : node);
      setPath([node.parentId, node.id]);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      if (expanded) {
        setExpanded(false);
      } else if (path.length > 0) {
        setCustomNode(null);
        setPath((prev) => prev.slice(0, -1));
      }
    }
  }

  return (
    <div ref={ref} onKeyDown={handleKeyDown} className="space-y-12">
      {/* Header */}
      <div>
        <div className={MICRO}>How the platform is wired</div>
        <h2 className={`${H2} mt-3 max-w-4xl`}>
          One Sovereign Engine for National Transformation.
        </h2>
        <p className={`${LEDE} mt-3 max-w-3xl`}>
          A single sovereign engine: from national intelligence to ministerial command to public prosperity.
        </p>
      </div>

      {/* 1. Drill-down Enterprise Wiring Schematic */}
      <div
        aria-label="GDPVision platform wiring diagram"
        className="prs-map-surface rounded-sm border border-line-200 bg-paper-50 p-5 sm:p-7"
      >
        {/* Top control bar: Breadcrumb + Technical view (signed-in) + Expand all */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line-200 pb-4">
          <nav aria-label="Schematic breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12px]">
            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                setCustomNode(null);
                setPath([]);
              }}
              className={`font-mono text-[11px] uppercase tracking-[0.16em] ${
                !expanded && path.length === 0
                  ? "text-ink-950 font-semibold"
                  : "text-ink-500 hover:text-ink-950"
              }`}
            >
              Platform
            </button>
            {expanded ? (
              <>
                <span aria-hidden="true" className="text-ink-400">
                  ›
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] font-semibold text-ink-950">
                  Full enterprise map
                </span>
              </>
            ) : (
              <>
                {activeStage && (
                  <>
                    <span aria-hidden="true" className="text-ink-400">
                      ›
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomNode(null);
                        setPath([activeStage.id]);
                      }}
                      className={`font-mono text-[11px] uppercase tracking-[0.16em] ${
                        !activeDetail
                          ? "text-ink-950 font-semibold"
                          : "text-ink-500 hover:text-ink-950"
                      }`}
                    >
                      {activeStage.title}
                    </button>
                  </>
                )}
                {activeDetail && (
                  <>
                    <span aria-hidden="true" className="text-ink-400">
                      ›
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] font-semibold text-ink-950">
                      {activeDetail.step ? `${activeDetail.step} ` : ""}
                      {activeDetail.title}
                    </span>
                  </>
                )}
              </>
            )}
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            {isSignedIn && (
              <button
                type="button"
                onClick={() => setTechView((v) => !v)}
                aria-pressed={techView}
                className={techView ? "btn-secondary text-[11px]" : "btn-ghost text-[11px]"}
              >
                {techView ? "Technical view: On" : "Technical view"}
              </button>
            )}
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-pressed={expanded}
              className="btn-secondary text-[11px]"
            >
              {expanded ? "Back to drill-down" : "Expand all"}
            </button>
          </div>
        </div>

        {/* Body: Expanded map OR Level 1 / Level 2 / Level 3 */}
        {expanded ? (
          <EcosystemMap
            onInspect={drillIntoNode}
            isSignedIn={isSignedIn}
            tourPlaying={tourPlaying}
            hasPlayedTour={hasPlayedTour}
            onToggleTour={() => {
              if (tourPlaying) {
                tourRef.current?.pause();
              } else {
                tourRef.current?.playFromStart();
              }
            }}
          />
        ) : activeDetail ? (
          <Level3Schematic node={activeDetail} techView={techView} onJump={drillIntoNode} />
        ) : activeStage ? (
          <div data-tour-anchor={`wiring-stage-${activeStage.id}`} className="space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-gold-500">
                  {activeStage.step} · {activeStage.title}
                </div>
                <p className="mt-1 text-[14px] text-ink-700">{activeStage.caption}</p>
              </div>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-500">
                Select any item to inspect its schematic
              </span>
            </div>
            <div
              className={
                activeStage.id === "chambers"
                  ? "grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5"
                  : "grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
              }
            >
              {stageChildren.map((child) => (
                <button
                  key={child.id}
                  type="button"
                  data-tour-anchor={`wiring-${child.id}`}
                  onClick={() => drillIntoNode(child)}
                  className="card-choice flex flex-col justify-between p-4 text-left"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold-500">
                        {child.step}
                      </span>
                      <span className="font-mono text-[10px] text-ink-500">
                        {child.parts.length} parts
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-[16px] leading-snug text-ink-950">
                      {child.title}
                    </h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-ink-600">
                      {child.caption}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-line-100 pt-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-600">
                    <span>Inspect schematic</span>
                    <span aria-hidden="true">→</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Level 1: Whole platform overview */
          <div className="flex flex-col lg:flex-row lg:items-stretch">
            {WIRING_STAGES.map((stage, idx) => {
              const childCount = getWiringChildren(stage.key).length;
              const items =
                stage.key === "chambers"
                  ? [...chamberPreview, `+ ${CHAMBERS.length - chamberPreview.length} more Chambers`]
                  : stage.items;
              return (
                <div
                  key={stage.key}
                  className="flex flex-1 flex-col lg:flex-row lg:items-stretch"
                >
                  <button
                    type="button"
                    data-tour-anchor={`wiring-${stage.key}`}
                    onClick={() => drillIntoStage(stage.key)}
                    className="card-choice flex flex-1 flex-col justify-between p-4 text-left sm:p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-500">
                          {stage.step}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
                          {stage.key === "chambers"
                            ? `01–${String(CHAMBERS.length).padStart(2, "0")}`
                            : `${childCount} parts`}
                        </span>
                      </div>
                      <h3 className="mt-2 font-serif text-[18px] leading-snug text-ink-950">
                        {stage.title}
                      </h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-600">
                        {stage.caption}
                      </p>
                    </div>
                    <div>
                      <ul className="mt-4 space-y-1.5 border-t border-line-100 pt-3 text-[12px] leading-snug text-ink-700">
                        {items.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold-500"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 flex items-center justify-between border-t border-line-100 pt-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-gold-500">
                        <span>Drill in</span>
                        <span aria-hidden="true">→</span>
                      </div>
                    </div>
                  </button>
                  {idx < WIRING_STAGES.length - 1 && (
                    <ArrowConnector active={pulseActive} delayMs={idx * 220} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Feedback loop + sovereign firewall bar */}
        <div className="mt-5 flex flex-col gap-2 border-t border-line-200 pt-4 text-[12px] text-ink-600 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-700">
            <span aria-hidden="true" className="text-gold-500">
              ↺
            </span>
            <span>Results and new data flow back into the Second Brain</span>
          </div>
          <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-500">
            Government firewall · Private data never leaves government servers
          </div>
        </div>
      </div>

      <PhoneSheet open={Boolean(phoneDetail)} title={phoneDetail?.title ?? "System details"} onClose={() => setPhoneDetail(null)}>
        {phoneDetail && (phoneDetail.level === 1 ? (
          <div className="space-y-4">
            <p>{phoneDetail.caption}</p>
            {getWiringChildren(phoneDetail.id).map((node) => <button type="button" key={node.id} className="btn-secondary w-full flex-col items-start text-left" onClick={() => setPhoneDetail(node)}>
              <span className="font-serif text-xl">{node.title}</span><span className="mt-1 text-base text-ink-600">{node.caption}</span>
            </button>)}
          </div>
        ) : <Level3Schematic node={phoneDetail} techView={techView} onJump={drillIntoNode} />)}
      </PhoneSheet>

      {/* Guided tour · The whole platform, step by step */}
      <div
        className={cn(
          "mx-auto w-full max-w-[980px] min-w-0",
          tourWide && "max-w-[1400px]",
        )}
      >
        <TourPlayer
          ref={tourRef}
          cardKey="present:platform-wiring"
          livePath="/present#platform-wiring"
          title="The whole platform, step by step"
          wide={tourWide}
          onWide={() => setTourWide(true)}
          onNarrow={() => setTourWide(false)}
          onPlaybackChange={(isPlaying) => {
            setTourWide(isPlaying);
            setTourPlaying(isPlaying);
            if (isPlaying) setHasPlayedTour(true);
          }}
        />
        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-500">
          Guided walkthrough — see how every piece of the enterprise map works together as one tier-one national system.
        </p>
      </div>

      {/* 2. Two-column bullets */}
      <div className="border-t border-line-200 pt-10">
        <h3 className="font-display text-[clamp(1.65rem,2.8vw,2.4rem)] leading-tight text-ink-950">
          Small states, governed like large economies.
        </h3>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-700">
          GDPVision gives an island government the evidence, discipline and reach that capital rewards — without giving up an ounce of sovereignty.
        </p>
        <div className="mt-7 grid gap-8 md:grid-cols-2 md:gap-10">
          {/* Left column: What changes in government */}
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold-500">
              What changes in government
            </div>
            <ul className="mt-4 space-y-4">
              {GOVERNANCE_SHIFT_BULLETS.map((item) => (
                <li
                  key={item.title}
                  className="border-l-2 border-line-200 pl-4"
                >
                  <div className="font-serif text-[17px] leading-snug text-ink-950">
                    {item.title}
                  </div>
                  <p className="mt-1 text-[14px] leading-relaxed text-ink-700">
                    {item.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Right column: The path to GDP growth */}
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold-500">
              From trusted data to national growth
            </div>
            <GrowthPathSpine />
          </div>
        </div>
      </div>
    </div>
  );
}