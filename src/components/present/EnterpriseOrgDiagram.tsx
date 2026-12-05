import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  getWiringChildren,
  getWiringNodeById,
  getWiringNodes,
  type WiringNode,
} from "@/lib/present/platform-wiring";

interface BoxRect {
  cx: number;
  top: number;
  bottom: number;
  left: number;
  right: number;
}

function resolveConnectedIds(node: WiringNode, direction: "from" | "to"): Set<string> {
  const raw = direction === "from" ? node.feedsFrom : node.feedsTo;
  const out = new Set<string>();
  for (const id of raw) {
    const target = getWiringNodeById(id);
    if (!target) continue;
    if (target.level === 2) {
      out.add(target.id);
    } else {
      for (const child of getWiringChildren(target.id)) {
        out.add(child.id);
      }
    }
  }
  return out;
}

export function EnterpriseOrgDiagram({
  techView,
  onInspect,
}: {
  techView: boolean;
  onInspect: (node: WiringNode) => void;
}) {
  const stages = useMemo(() => getWiringNodes().filter((n) => n.level === 1), []);
  const stageChildrenMap = useMemo(
    () => stages.map((stage) => ({ stage, children: getWiringChildren(stage.id) })),
    [stages],
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [rects, setRects] = useState<Record<string, BoxRect>>({});
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [activeId, setActiveId] = useState<string | null>(null);

  const activeNode = activeId ? getWiringNodeById(activeId) : undefined;
  const upstreamIds = useMemo(
    () => (activeNode ? resolveConnectedIds(activeNode, "from") : new Set<string>()),
    [activeNode],
  );
  const downstreamIds = useMemo(
    () => (activeNode ? resolveConnectedIds(activeNode, "to") : new Set<string>()),
    [activeNode],
  );

  function measure() {
    const root = containerRef.current;
    if (!root) return;
    const rootRect = root.getBoundingClientRect();
    const next: Record<string, BoxRect> = {};
    for (const [id, el] of Object.entries(nodeRefs.current)) {
      if (!el) continue;
      const r = el.getBoundingClientRect();
      next[id] = {
        cx: r.left - rootRect.left + r.width / 2,
        top: r.top - rootRect.top,
        bottom: r.bottom - rootRect.top,
        left: r.left - rootRect.left,
        right: r.right - rootRect.left,
      };
    }
    setRects(next);
    setSize({ w: rootRect.width, h: rootRect.height });
  }

  useLayoutEffect(() => {
    measure();
  }, [techView]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(root);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Build orthogonal SVG connection paths for the hovered/selected node
  const activePaths = useMemo(() => {
    if (!activeNode) return [];
    const srcRect = rects[activeNode.id];
    if (!srcRect) return [];
    const paths: Array<{ key: string; d: string; kind: "from" | "to" }> = [];

    const addPath = (otherId: string, kind: "from" | "to") => {
      const other = rects[otherId];
      if (!other) return;
      const from = kind === "from" ? other : srcRect;
      const to = kind === "from" ? srcRect : other;
      const goingDown = to.top >= from.bottom - 4;
      const startY = goingDown ? from.bottom : from.top;
      const endY = goingDown ? to.top : to.bottom;
      const midY = startY + (endY - startY) * 0.5;
      const d = `M ${from.cx} ${startY} L ${from.cx} ${midY} L ${to.cx} ${midY} L ${to.cx} ${endY}`;
      paths.push({ key: `${kind}-${otherId}`, d, kind });
    };

    for (const id of upstreamIds) addPath(id, "from");
    for (const id of downstreamIds) addPath(id, "to");
    return paths;
  }, [activeNode, rects, upstreamIds, downstreamIds]);

  return (
    <div className="space-y-4">
      {/* Legend & selection bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-line-200 bg-paper-0 px-4 py-2.5 text-[11.5px]">
        <div className="flex flex-wrap items-center gap-4 text-ink-600">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
            Core system org chart
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ink-950" />
            <span>Selected system</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-gold-500" />
            <span>Direct connection</span>
          </span>
        </div>
        {activeNode ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10.5px] text-ink-700">
              {activeNode.step ? `${activeNode.step} ` : ""}
              {activeNode.title} · {upstreamIds.size} in · {downstreamIds.size} out
            </span>
            <button
              type="button"
              onClick={() => onInspect(activeNode)}
              className="btn-secondary py-1 text-[10.5px]"
            >
              Inspect schematic →
            </button>
            <button
              type="button"
              onClick={() => setActiveId(null)}
              className="btn-ghost py-1 text-[10.5px]"
            >
              Clear
            </button>
          </div>
        ) : (
          <span className="font-mono text-[10.5px] text-ink-500">
            Click any system to trace its connections · Double-click to inspect
          </span>
        )}
      </div>

      {/* Org-chart diagram canvas */}
      <div ref={containerRef} className="relative py-2">
        {/* Live SVG connection overlay for selected node */}
        {size.w > 0 && size.h > 0 && activePaths.length > 0 && (
          <svg
            aria-hidden="true"
            width={size.w}
            height={size.h}
            viewBox={`0 0 ${size.w} ${size.h}`}
            className="pointer-events-none absolute inset-0 z-10 overflow-visible"
            fill="none"
          >
            <defs>
              <marker
                id="org-arrow-gold"
                viewBox="0 0 8 8"
                refX="6"
                refY="4"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 1 1 L 7 4 L 1 7 z" className="fill-gold-500" />
              </marker>
            </defs>
            {activePaths.map((p) => (
              <path
                key={p.key}
                d={p.d}
                stroke="currentColor"
                strokeWidth="1.75"
                strokeDasharray={p.kind === "from" ? "4 3" : undefined}
                markerEnd="url(#org-arrow-gold)"
                className="text-gold-500"
              />
            ))}
          </svg>
        )}

        <div className="relative z-20 flex flex-col items-stretch">
          {stageChildrenMap.map(({ stage, children }, tierIdx) => {
            const isChambers = stage.id === "chambers";
            return (
              <div
                key={stage.id}
                data-tour-anchor={`wiring-expanded-${stage.id}`}
                className="flex flex-col items-center"
              >
                {/* Tier header node (org-chart parent box) */}
                <div className="inline-flex items-center gap-2.5 rounded-sm border border-ink-950 bg-paper-0 px-4 py-1.5 shadow-xs">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-500">
                    {stage.step}
                  </span>
                  <span className="font-serif text-[15px] font-medium text-ink-950">
                    {stage.title}
                  </span>
                  <span className="font-mono text-[10px] text-ink-500">
                    ({children.length})
                  </span>
                </div>

                {/* Vertical stem from tier header down to horizontal bus */}
                <div aria-hidden="true" className="h-4 w-px bg-line-200" />

                {/* Horizontal org-chart bus bar */}
                <div className="relative w-full">
                  <div
                    aria-hidden="true"
                    className="mx-auto hidden h-px bg-line-200 md:block"
                    style={{ width: "calc(100% - 12%)" }}
                  />

                  {/* Core system boxes in this tier */}
                  <div
                    className={
                      isChambers
                        ? "grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
                        : children.length === 5
                          ? "grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
                          : "grid grid-cols-2 gap-2.5 lg:grid-cols-4"
                    }
                  >
                    {children.map((child) => {
                      const isSelected = activeId === child.id;
                      const isUpstream = upstreamIds.has(child.id);
                      const isDownstream = downstreamIds.has(child.id);
                      const isConnected = isUpstream || isDownstream;
                      const isDimmed = Boolean(activeId) && !isSelected && !isConnected;

                      return (
                        <div key={child.id} className="flex flex-col items-center">
                          {/* Drop stem from bus to box */}
                          <div aria-hidden="true" className="hidden h-3 w-px bg-line-200 md:block" />
                          <button
                            ref={(el) => {
                              nodeRefs.current[child.id] = el;
                            }}
                            type="button"
                            onClick={() =>
                              setActiveId((prev) => (prev === child.id ? null : child.id))
                            }
                            onDoubleClick={() => onInspect(child)}
                            aria-pressed={isSelected}
                            className={`flex w-full flex-col justify-between rounded-sm border px-3 py-2.5 text-left transition-all ${
                              isSelected
                                ? "border-ink-950 bg-paper-0 ring-2 ring-gold-500/40"
                                : isConnected
                                  ? "border-gold-500 bg-paper-0"
                                  : "border-line-200 bg-paper-0 hover:border-ink-400"
                            } ${isDimmed ? "opacity-40" : "opacity-100"}`}
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-gold-500">
                                {child.step}
                              </span>
                              {isUpstream && (
                                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-600">
                                  Feeds in
                                </span>
                              )}
                              {isDownstream && (
                                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-gold-500">
                                  Receives
                                </span>
                              )}
                            </div>
                            <div className="mt-1 font-serif text-[13.5px] leading-snug text-ink-950">
                              {child.title}
                            </div>
                            {techView && child.techNames && child.techNames.length > 0 && (
                              <div className="mt-1 truncate font-mono text-[9.5px] text-ink-500">
                                {child.techNames[0]}
                              </div>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Inter-tier trunk connector with downward arrow */}
                {tierIdx < stageChildrenMap.length - 1 && (
                  <div aria-hidden="true" className="flex flex-col items-center py-1">
                    <div className="h-4 w-px bg-gold-500/70" />
                    <svg viewBox="0 0 12 8" className="h-2 w-3 text-gold-500" fill="none">
                      <path
                        d="M1 1.5L6 6.5L11 1.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}