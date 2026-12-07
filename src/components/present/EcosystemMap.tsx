import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowDown,
  ArrowUpRight,
  Building2,
  Coins,
  FileCheck2,
  GraduationCap,
  HeartHandshake,
  IdCard,
  Landmark,
  type LucideIcon,
  MapPinned,
  Pause,
  PlaneLanding,
  Receipt,
  Ship,
  Stethoscope,
} from "lucide-react";
import { PhoneSheet } from "./PhoneSheet";
import secondBrainHatch from "@/assets/second-brain-hatch.png";
import governmentServicesHome from "@/assets/antigua-government-services-home.png.asset.json";
import tenChambersOverview from "@/assets/ten-chambers-overview.png.asset.json";
import nationalDataStores from "@/assets/national-data-stores.png.asset.json";
import commsChannelDrafts from "@/assets/comms-channel-drafts.png.asset.json";
import ministerDeskDashboard from "@/assets/minister-desk-dashboard.png.asset.json";
import { VideoPlayIcon } from "@/components/media/VideoPlayIcon";
import { PortfolioFan } from "@/components/present/PortfolioFan";
import {
  ECOSYSTEM_EDGES,
  SOVEREIGN_DATA_STORES,
  type SovereignDataStoreIcon,
  ECOSYSTEM_GROUPS,
  ECOSYSTEM_VIEWBOX,
  getWiringNodeById,
  type EcosystemEdge,
  type EcosystemEdgeKind,
  type EcosystemGroup,
  type EcosystemGroupId,
  type EcosystemIconKind,
  type WiringNode,
} from "@/lib/present/platform-wiring";
import { PORTFOLIO_TEMPLATES } from "@/lib/present/portfolio-services";
import { getPortfolioShape } from "@/lib/present/portfolio-services.functions";
import { ActivationReachPanel } from "@/components/present/ActivationReachPanel";
import { BrainConstellation, type BrainFilter } from "@/components/country-data/BrainConstellation";
import { getCountryBrainShape } from "@/lib/present/corpus-snapshot.functions";
import { DEMO_COUNTRY } from "@/lib/present/chambers";

const BRAIN_THUMB_FILTER: BrainFilter = { country: DEMO_COUNTRY };
const noopFilter = () => {};

/** The real Antigua Second Brain (anonymous shape only), display-only, at the top of the Brain card.
 * Shares its query with AntiguaBrainStep; shows the hatch engraving until the shape is ready. */
function EcosystemBrainLive() {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setSeen(true);
      },
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  const shape = useQuery({
    queryKey: ["present", "brain-shape", DEMO_COUNTRY],
    queryFn: () => getCountryBrainShape({ data: { country: DEMO_COUNTRY } }),
    staleTime: 10 * 60_000,
    enabled: seen,
  });
  const rows = shape.data ?? [];
  return (
    <div
      ref={ref}
      data-ecosystem-brain={rows.length > 0 ? "live" : "fallback"}
      className="aspect-square min-h-0 w-[70%] shrink"
    >
      {rows.length > 0 ? (
        <BrainConstellation
          rows={rows}
          mode="single"
          centerLabel={DEMO_COUNTRY}
          filter={BRAIN_THUMB_FILTER}
          onFilter={noopFilter}
          isolated
          compact
        />
      ) : (
        <img
          src={secondBrainHatch}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-contain p-8 mix-blend-multiply"
        />
      )}
    </div>
  );
}

const GROUP_BY_ID = new Map<EcosystemGroupId, EcosystemGroup>(
  ECOSYSTEM_GROUPS.map((g) => [g.id, g]),
);

function GroupIcon({
  kind,
  size = "default",
}: {
  kind: EcosystemIconKind;
  size?: "default" | "lg";
}) {
  const common = {
    viewBox: "0 0 24 24",
    className: `${size === "lg" ? "h-5 w-5" : "h-4 w-4"} shrink-0 text-ink-800`,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  switch (kind) {
    case "national":
      return (
        <svg {...common}>
          <path d="M3 10h18M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 18h18M12 4l9 6H3l9-6Z" />
        </svg>
      );
    case "local":
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M9 9h6M9 13h6M9 17h4" />
        </svg>
      );
    case "brain":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3.5" />
          <path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9" />
        </svg>
      );
    case "chambers":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="7" height="7" rx="1.2" />
          <rect x="14" y="4" width="7" height="7" rx="1.2" />
          <rect x="3" y="13" width="7" height="7" rx="1.2" />
          <rect x="14" y="13" width="7" height="7" rx="1.2" />
        </svg>
      );
    case "desk":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="12" rx="1.5" />
          <path d="M8 20h8M12 16v4M7 9h4M7 12h10" />
        </svg>
      );
    case "egov":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17M12 3.5c2.4 2.5 3.6 5.3 3.6 8.5s-1.2 6-3.6 8.5c-2.4-2.5-3.6-5.3-3.6-8.5s1.2-6 3.6-8.5Z" />
        </svg>
      );
    case "activation":
      return (
        <svg {...common}>
          <path d="M4 19h16M6 15l4-5 4 3 4-6" />
          <circle cx="18" cy="7" r="1.5" />
        </svg>
      );
    case "comms":
      return (
        <svg {...common}>
          <path d="M4 11v2a2 2 0 0 0 2 2h2l7 4V5l-7 4H6a2 2 0 0 0-2 2Z" />
          <path d="M18.5 9.5a4 4 0 0 1 0 5" />
        </svg>
      );
  }
}

const DATA_STORE_ICONS: Record<SovereignDataStoreIcon, LucideIcon> = {
  vat: Receipt,
  customs: Ship,
  revenue: Coins,
  treasury: Landmark,
  civil: IdCard,
  land: MapPinned,
  companies: Building2,
  borders: PlaneLanding,
  social: HeartHandshake,
  health: Stethoscope,
  education: GraduationCap,
  permits: FileCheck2,
};

function buildEdgePath(edge: EcosystemEdge): string {
  const from = GROUP_BY_ID.get(edge.from);
  const to = GROUP_BY_ID.get(edge.to);
  if (!from || !to) return "";

  const fcx = from.x + from.w / 2;
  const fcy = from.y + from.h / 2;
  const tcx = to.x + to.w / 2;
  const tcy = to.y + to.h / 2;

  // Special graceful outer return arc for Comms → Second Brain
  if (edge.id === "comms-brain") {
    const sx = from.x;
    const sy = fcy;
    const ex = to.x;
    const ey = tcy - 14;
    return `M ${sx} ${sy} C 16 ${sy}, 14 ${ey}, ${ex} ${ey}`;
  }
  if (edge.id === "egov-brain") {
    const sx = from.x + from.w * 0.35;
    const sy = from.y;
    const ex = to.x;
    const ey = tcy + 14;
    return `M ${sx} ${sy} C ${sx} ${ey + 24}, ${ex - 70} ${ey}, ${ex} ${ey}`;
  }
  if (edge.id === "activation-brain") {
    const sx = from.x + from.w * 0.65;
    const sy = from.y;
    const ex = to.x + to.w;
    const ey = tcy + 14;
    return `M ${sx} ${sy} C ${sx} ${ey + 24}, ${ex + 70} ${ey}, ${ex} ${ey}`;
  }
  if (edge.id === "brain-egov") {
    const sx = from.x + from.w * 0.22;
    const sy = from.y + from.h;
    const ex = to.x + to.w * 0.72;
    const ey = to.y;
    return `M ${sx} ${sy} C ${sx - 40} ${sy + 36}, ${ex + 40} ${ey - 36}, ${ex} ${ey}`;
  }
  if (edge.id === "brain-activation") {
    const sx = from.x + from.w * 0.78;
    const sy = from.y + from.h;
    const ex = to.x + to.w * 0.28;
    const ey = to.y;
    return `M ${sx} ${sy} C ${sx + 40} ${sy + 36}, ${ex - 40} ${ey - 36}, ${ex} ${ey}`;
  }
  if (edge.id === "egov-chambers") {
    const sx = from.x + from.w;
    const sy = fcy;
    const ex = to.x;
    const ey = tcy;
    const mx = (sx + ex) / 2;
    return `M ${sx} ${sy} C ${mx} ${sy}, ${mx} ${ey}, ${ex} ${ey}`;
  }
  if (edge.id === "chambers-activation") {
    const sx = from.x + from.w;
    const sy = fcy;
    const ex = to.x;
    const ey = tcy;
    const mx = (sx + ex) / 2;
    return `M ${sx} ${sy} C ${mx} ${sy}, ${mx} ${ey}, ${ex} ${ey}`;
  }
  if (edge.id === "egov-desk") {
    const sx = from.x + from.w * 0.55;
    const sy = from.y + from.h;
    const ex = to.x;
    const ey = to.y + Math.min(to.h / 2, 51);
    return `M ${sx} ${sy} C ${sx} ${ey}, ${ex - 64} ${ey}, ${ex} ${ey}`;
  }
  if (edge.id === "desk-egov") {
    const sx = from.x;
    const sy = from.y + Math.min(from.h / 2, 51) + 20;
    const ex = to.x + to.w * 0.35;
    const ey = to.y + to.h;
    return `M ${sx} ${sy} C ${ex} ${sy}, ${ex} ${ey + 70}, ${ex} ${ey}`;
  }
  if (edge.id === "activation-desk") {
    const sx = from.x + from.w * 0.45;
    const sy = from.y + from.h;
    const ex = to.x + to.w;
    const ey = to.y + Math.min(to.h / 2, 51);
    return `M ${sx} ${sy} C ${sx} ${ey}, ${ex + 64} ${ey}, ${ex} ${ey}`;
  }

  // Default vertical smooth S-curve
  const sx = fcx;
  const sy = from.y + from.h;
  const ex = tcx;
  const ey = to.y;
  const my = (sy + ey) / 2;
  return `M ${sx} ${sy} C ${sx} ${my}, ${ex} ${my}, ${ex} ${ey}`;
}

function edgeStroke(kind: EcosystemEdgeKind) {
  if (kind === "out") return "var(--gold-500)";
  if (kind === "feedback") return "var(--ink-500)";
  return "var(--ink-700)";
}

export function EcosystemMap({
  onInspect,
  isSignedIn = false,
  countryCode = "ATG",
  tourPlaying = false,
  hasPlayedTour = false,
  onToggleTour,
}: {
  onInspect: (node: WiringNode) => void;
  isSignedIn?: boolean;
  countryCode?: string;
  tourPlaying?: boolean;
  hasPlayedTour?: boolean;
  onToggleTour?: () => void;
}) {
  const [selectedId, setSelectedId] = useState<EcosystemGroupId | null>(null);
  const [hoveredId, setHoveredId] = useState<EcosystemGroupId | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [phoneGroup, setPhoneGroup] = useState<EcosystemGroup | null>(null);

  const fetchShape = useServerFn(getPortfolioShape);
  const shapeQuery = useQuery({
    queryKey: ["present-portfolio-shape", countryCode],
    queryFn: () => fetchShape({ data: { country: countryCode } }),
    staleTime: 5 * 60 * 1000,
  });

  const groups = useMemo<readonly EcosystemGroup[]>(() => {
    const portfolios = shapeQuery.data?.portfolios;
    if (!portfolios || portfolios.length === 0) return ECOSYSTEM_GROUPS;
    const seen = new Set<string>();
    const ministryOsItems: { code: string; label: string; drillNodeId: string }[] = [];
    for (const p of portfolios) {
      const tpl = PORTFOLIO_TEMPLATES[p.typeId];
      if (seen.has(tpl.systemName)) continue;
      seen.add(tpl.systemName);
      ministryOsItems.push({
        code: tpl.systemName,
        label: tpl.isGeneral ? "Any other ministry" : tpl.label,
        drillNodeId: `ministry-os-${tpl.typeId}`,
      });
    }
    return ECOSYSTEM_GROUPS.map((g) =>
      g.id === "egov" ? { ...g, items: ministryOsItems } : g,
    );
  }, [shapeQuery.data]);

  const groupById = useMemo(
    () => new Map<EcosystemGroupId, EcosystemGroup>(groups.map((g) => [g.id, g])),
    [groups],
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const focusId = hoveredId ?? selectedId;

  const highlightedGroups = useMemo(() => {
    if (!focusId) return null;
    const set = new Set<EcosystemGroupId>([focusId]);
    for (const edge of ECOSYSTEM_EDGES) {
      if (edge.from === focusId) set.add(edge.to);
      if (edge.to === focusId) set.add(edge.from);
    }
    return set;
  }, [focusId]);

  function isEdgeHighlighted(edge: EcosystemEdge): boolean {
    if (!focusId) return true;
    return edge.from === focusId || edge.to === focusId;
  }

  const activeGroup = focusId ? groupById.get(focusId) ?? null : null;
  const incomingEdges = useMemo(
    () => (activeGroup ? ECOSYSTEM_EDGES.filter((e) => e.to === activeGroup.id) : []),
    [activeGroup],
  );
  const outgoingEdges = useMemo(
    () => (activeGroup ? ECOSYSTEM_EDGES.filter((e) => e.from === activeGroup.id) : []),
    [activeGroup],
  );

  function openDrillDown(group: EcosystemGroup) {
    const node = getWiringNodeById(group.drillNodeId);
    if (node) onInspect(node);
  }

  return (
    <div data-tour-anchor="wiring-ecosystem-map" className="space-y-4">
      {/* Top toolbar: legend + Walk me through it */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line-100 bg-paper-50 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-4 text-[12px] text-ink-700">
          <span className="inline-flex items-center gap-2">
            <span className="inline-block h-0.5 w-6 bg-ink-700" aria-hidden="true" />
            Data in
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="inline-block h-0.5 w-6 bg-gold-500" aria-hidden="true" />
            Intelligence out
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="inline-block h-0 w-6 border-t-2 border-dashed border-ink-500"
              aria-hidden="true"
            />
            Results back in
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="inline-block h-3 w-3 rounded-full border border-dashed border-gold-500"
              aria-hidden="true"
            />
            Sovereign firewall
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              onToggleTour?.();
            }}
            aria-pressed={tourPlaying}
            data-playing={tourPlaying}
            className="btn-secondary prs-media-btn inline-flex items-center gap-2 text-[11px]"
          >
            {tourPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                Tour playing
              </>
            ) : (
              <>
                <VideoPlayIcon className="h-3.5 w-3.5" pulsing={!hasPlayedTour} />
                Walk me through it
              </>
            )}
          </button>
        </div>
      </div>

      {/* Desktop hub-and-spoke diagram + side caption */}
      <div className="hidden lg:grid lg:grid-cols-[minmax(0,1fr)_270px] lg:items-start lg:gap-5">
        <div
          data-tour-anchor="wiring-map-canvas"
          className="relative w-full overflow-hidden rounded-2xl border border-line-100 bg-paper-50/70"
        >
          <div
            className="relative w-full"
            style={{ aspectRatio: `${ECOSYSTEM_VIEWBOX.w} / ${ECOSYSTEM_VIEWBOX.h}` }}
          >
            {/* Curved connectors & firewall ring */}
            <svg
              viewBox={`0 0 ${ECOSYSTEM_VIEWBOX.w} ${ECOSYSTEM_VIEWBOX.h}`}
              className="pointer-events-none absolute inset-0 h-full w-full"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <marker
                  id="eco-arrow-in"
                  viewBox="0 0 8 8"
                  refX="7"
                  refY="4"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path d="M 1 1 L 7 4 L 1 7 z" fill="var(--ink-700)" />
                </marker>
                <marker
                  id="eco-arrow-out"
                  viewBox="0 0 8 8"
                  refX="7"
                  refY="4"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path d="M 1 1 L 7 4 L 1 7 z" fill="var(--gold-500)" />
                </marker>
                <marker
                  id="eco-arrow-fb"
                  viewBox="0 0 8 8"
                  refX="7"
                  refY="4"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path d="M 1 1 L 7 4 L 1 7 z" fill="var(--ink-500)" />
                </marker>
              </defs>

              {/* Sovereign firewall boundary around Second Brain + Local government data */}
              <rect
                data-tour-anchor="wiring-firewall"
                x="404"
                y="24"
                width="688"
                height="751"
                rx="28"
                stroke="var(--gold-500)"
                strokeWidth="1.5"
                strokeDasharray="5 5"
                fill="var(--gold-500)"
                fillOpacity="0.035"
              />
              <text
                x="1074"
                y="761"
                textAnchor="end"
                fill="var(--gold-500)"
                fontSize="11"
                letterSpacing="1.8"
                fontFamily="var(--font-mono)"
              >
                SOVEREIGN FIREWALL
              </text>

              {/* Edges */}
              {ECOSYSTEM_EDGES.map((edge) => {
                const d = buildEdgePath(edge);
                const active = isEdgeHighlighted(edge);
                const stroke = edgeStroke(edge.kind);
                const marker =
                  edge.kind === "out"
                    ? "url(#eco-arrow-out)"
                    : edge.kind === "feedback"
                      ? "url(#eco-arrow-fb)"
                      : "url(#eco-arrow-in)";
                return (
                  <g
                    key={edge.id}
                    data-tour-anchor={`wiring-edge-${edge.id}`}
                    opacity={highlightedGroups ? (active ? 0.95 : 0.16) : 0.78}
                    style={{ transition: "opacity 200ms ease" }}
                  >
                    <path
                      d={d}
                      stroke={stroke}
                      strokeWidth={active && highlightedGroups ? 2.4 : 1.75}
                      strokeDasharray={edge.kind === "feedback" ? "6 5" : undefined}
                      markerEnd={marker}
                    />
                    {!reducedMotion && active && (
                      <circle r="3" fill={stroke}>
                        <animateMotion dur="5.5s" repeatCount="indefinite" path={d} />
                      </circle>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Interactive group cards positioned in exact viewBox coordinates */}
            {groups.map((group) => {
              const isHighlighted = !highlightedGroups || highlightedGroups.has(group.id);
              const isSelected = selectedId === group.id;
              const hasItems = (group.items?.length ?? 0) > 0;
              const isEmphasis = Boolean(group.emphasis);
              const isBrain = group.id === "brain";
              const isDesk = group.id === "desk";
              const isNationalData = group.id === "national-data";
              const isLocalData = group.id === "local-data";
              const isComms = group.id === "comms";
              return (
                <div
                  key={group.id}
                  role="button"
                  tabIndex={0}
                  data-ecosystem-node={group.id}
                  data-tour-anchor={`wiring-node-${group.id}`}
                  onMouseEnter={() => setHoveredId(group.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => {
                    setSelectedId((prev) => (prev === group.id ? null : group.id));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId((prev) => (prev === group.id ? null : group.id));
                    }
                  }}
                  onDoubleClick={() => openDrillDown(group)}
                  style={{
                    left: `${(group.x / ECOSYSTEM_VIEWBOX.w) * 100}%`,
                    top: `${(group.y / ECOSYSTEM_VIEWBOX.h) * 100}%`,
                    width: `${(group.w / ECOSYSTEM_VIEWBOX.w) * 100}%`,
                    height: `${(group.h / ECOSYSTEM_VIEWBOX.h) * 100}%`,
                    opacity: isHighlighted ? 1 : 0.25,
                    transition: "opacity 200ms ease, border-color 180ms ease, box-shadow 180ms ease",
                  }}
                  className={`absolute flex cursor-pointer flex-col rounded-xl border text-left shadow-xs focus-visible:outline-2 focus-visible:outline-gold-500 ${
                    isEmphasis ? "bg-line-100 px-4 py-3" : "bg-paper-0 px-3.5 py-2.5"
                  } ${
                    hasItems || isDesk || isNationalData || isLocalData || isBrain || isComms ? "justify-start overflow-hidden" : "justify-center"
                  } ${
                    isSelected
                      ? "border-gold-500 shadow-sm ring-1 ring-gold-500/40"
                      : group.hub
                        ? "border-gold-500/80 shadow-sm"
                        : isEmphasis
                          ? "border-ink-300 hover:border-ink-500"
                          : "border-line-200 hover:border-ink-500"
                  }`}
                >
                  {isBrain ? (
                    <div className="flex h-full min-h-0 flex-col items-center">
                      <EcosystemBrainLive />
                      <div className="mt-1 w-full min-w-0 text-center">
                        <span className="block font-serif text-[16px] leading-tight text-ink-950">
                          {group.title}
                        </span>
                        <p className="mt-1 text-[11px] leading-snug text-ink-600">
                          {group.subtitle}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className={`flex items-center ${isEmphasis ? "gap-2.5" : "gap-2"}`}>
                        <GroupIcon kind={group.icon} size={isEmphasis ? "lg" : "default"} />
                        <span
                          className={`font-serif leading-tight text-ink-950 ${
                            group.hub ? "text-[16px]" : isEmphasis ? "text-[17px]" : "text-[14px]"
                          }`}
                        >
                          {group.title}
                        </span>
                      </div>
                      <p
                        className={`leading-snug ${
                          isEmphasis
                            ? "mt-1.5 text-[13px] text-ink-700"
                            : "mt-1 text-[11px] text-ink-600"
                        }`}
                      >
                        {group.subtitle}
                      </p>
                    </>
                  )}
                  {isNationalData && (
                    <img
                      src={nationalDataStores.url}
                      alt="Antigua & Barbuda data stores: 29 active sources and ten aligned international measuring bodies"
                      loading="lazy"
                      decoding="async"
                      className="mt-2.5 min-h-0 w-full flex-1 rounded-md border border-line-200 object-cover object-top"
                    />
                  )}
                  {isLocalData && (
                    <div
                      data-tour-anchor="wiring-sovereign-stores"
                      className="mt-2.5 flex min-h-0 flex-1 flex-col border-t border-line-100 pt-2"
                    >
                      <div className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-gold-500">
                        Sovereign data stores · by type
                      </div>
                      <ul className="mt-1.5 grid min-h-0 flex-1 grid-cols-4 gap-1">
                        {SOVEREIGN_DATA_STORES.map((store) => {
                          const StoreIcon = DATA_STORE_ICONS[store.id];
                          return (
                            <li
                              key={store.id}
                              className="flex min-w-0 flex-col items-center justify-center gap-1 rounded-md border border-line-100 bg-paper-50 px-0.5 py-1 text-center"
                            >
                              <StoreIcon
                                className="h-4 w-4 shrink-0 text-ink-800"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                              <span className="text-[8.5px] leading-[1.15] text-ink-700">
                                {store.label}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                  {isDesk && (
                    <img
                      src={ministerDeskDashboard.url}
                      alt="The Minister’s Desk dashboard: items to sign, this week’s diary, outgoing campaigns, portfolio numbers and the comms centre"
                      loading="lazy"
                      decoding="async"
                      className="mt-2.5 min-h-0 w-full flex-1 rounded-md border border-line-200 object-cover object-top"
                    />
                  )}
                  {isComms && (
                    <img
                      src={commsChannelDrafts.url}
                      alt="Channel drafts workspace with press release, PM statement, social, cabinet, radio and op-ed formats"
                      width={1388}
                      height={934}
                      loading="lazy"
                      decoding="async"
                      className="mt-2.5 block h-auto w-full shrink-0 rounded-md border border-line-200"
                    />
                  )}
                  {group.id === "activation" ? (
                    <div data-tour-anchor="wiring-activation-reach">
                      <ActivationReachPanel compact />
                    </div>
                  ) : hasItems && group.items && (
                    <ul
                      className={
                        isEmphasis
                          ? "mt-2.5 space-y-1 border-t border-line-200 pt-2"
                          : "mt-2 space-y-0.5 border-t border-line-100 pt-1.5"
                      }
                    >
                      {group.items.map((item) => {
                        const targetNode = item.drillNodeId
                          ? getWiringNodeById(item.drillNodeId)
                          : undefined;
                        return (
                          <li
                            key={item.label}
                            data-tour-anchor={`wiring-item-${item.drillNodeId ?? group.id}`}
                            className={`truncate leading-[1.35] ${
                              isEmphasis
                                ? "text-[12px] text-ink-800"
                                : "text-[10px] text-ink-700"
                            }`}
                          >
                            {targetNode ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onInspect(targetNode);
                                }}
                                className={`inline-flex max-w-full items-baseline truncate text-left hover:text-gold-500 ${
                                  isEmphasis ? "gap-2" : "gap-1.5"
                                }`}
                              >
                                {item.code && (
                                  <span
                                    className={`shrink-0 font-mono text-gold-500 ${
                                      isEmphasis ? "text-[11px]" : "text-[9px]"
                                    }`}
                                  >
                                    {item.code}
                                  </span>
                                )}
                                <span className="truncate">{item.label}</span>
                              </button>
                            ) : (
                              <span className="inline-flex max-w-full items-baseline gap-1.5 truncate">
                                <span className="shrink-0 text-gold-500">·</span>
                                <span className="truncate">{item.label}</span>
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {group.id === "chambers" && (
                    <img
                      src={tenChambersOverview.url}
                      alt="The ten Chambers at a glance, each with its engine and a one-line statement of what it does"
                      width={1844}
                      height={796}
                      loading="lazy"
                      decoding="async"
                      className="mt-2.5 block h-auto w-full shrink-0 rounded-md border border-line-200"
                    />
                  )}
                  {group.id === "egov" && (
                    <img
                      src={governmentServicesHome.url}
                      alt="Antigua & Barbuda Government Services home page: the national digital service platform"
                      width={1920}
                      height={1205}
                      loading="lazy"
                      decoding="async"
                      className="mt-2.5 block h-auto w-full shrink-0 rounded-md border border-line-200"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Side explanation panel */}
        <aside data-tour-anchor="wiring-explanation" className="rounded-2xl border border-line-100 bg-paper-0 p-4 shadow-xs">
          {activeGroup ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <GroupIcon kind={activeGroup.icon} />
                <h3 className="font-serif text-[18px] leading-snug text-ink-950">
                  {activeGroup.title}
                </h3>
              </div>
              <p className="text-[13px] leading-relaxed text-ink-700">
                {activeGroup.whyItMatters}
              </p>

              {activeGroup.items && activeGroup.items.length > 0 && (
                <div className="border-t border-line-100 pt-2.5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
                    Includes ({activeGroup.items.length})
                  </div>
                  <ul className="mt-1.5 space-y-1 text-[12px] text-ink-700">
                    {activeGroup.items.map((item) => {
                      const targetNode = item.drillNodeId
                        ? getWiringNodeById(item.drillNodeId)
                        : undefined;
                      return (
                        <li key={item.label} className="leading-snug">
                          {targetNode ? (
                            <button
                              type="button"
                              onClick={() => onInspect(targetNode)}
                              className="inline-flex items-baseline gap-1.5 text-left hover:text-gold-500"
                            >
                              {item.code && (
                                <span className="font-mono text-[10px] text-gold-500">
                                  {item.code}
                                </span>
                              )}
                              <span>{item.label}</span>
                            </button>
                          ) : (
                            <span>{item.label}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {incomingEdges.length > 0 && (
                <div className="border-t border-line-100 pt-2.5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
                    Receives from
                  </div>
                  <ul className="mt-1.5 space-y-1 text-[12px] text-ink-700">
                    {incomingEdges.map((e) => (
                      <li key={e.id}>
                        <span className="font-medium text-ink-950">
                          {GROUP_BY_ID.get(e.from)?.title}
                        </span>{" "}
                        — {e.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {outgoingEdges.length > 0 && (
                <div className="border-t border-line-100 pt-2.5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold-500">
                    Sends to
                  </div>
                  <ul className="mt-1.5 space-y-1 text-[12px] text-ink-700">
                    {outgoingEdges.map((e) => (
                      <li key={e.id}>
                        <span className="font-medium text-ink-950">
                          {GROUP_BY_ID.get(e.to)?.title}
                        </span>{" "}
                        — {e.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => openDrillDown(activeGroup)}
                  className="btn-secondary w-full text-[11px]"
                >
                  Inspect detailed schematic →
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold-500">
                Connected ecosystem
              </div>
              <h3 className="font-serif text-[18px] leading-snug text-ink-950">
                Everything connects to the Second Brain
              </h3>
              <p className="text-[13px] leading-relaxed text-ink-700">
                Hover or click any part of the map to trace what feeds into it, what it powers,
                and why it matters — or press <strong>Walk me through it</strong> for the narrated
                Puck tour.
              </p>
              <p className="text-[12px] text-ink-500">
                Double-click any card to open its full component schematic.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Mobile stacked flow (no overflow) */}
      <div className="relative space-y-3 lg:hidden" data-mobile-ecosystem>
        <div className="pointer-events-none absolute inset-y-4 left-6 w-px bg-gold-500/50" aria-hidden />
        {[...groups].sort((a, b) => {
          const order = ["national-data", "local-data", "brain", "chambers", "desk", "egov", "activation", "comms"];
          return order.indexOf(a.id) - order.indexOf(b.id);
        }).map((group) => (
          <button key={group.id} type="button" onClick={() => setPhoneGroup(group)}
            className="btn-secondary relative grid w-full grid-cols-[40px_minmax(0,1fr)_20px] items-start gap-3 rounded-lg p-4 text-left">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold-500/50 bg-paper-50">
              <GroupIcon kind={group.icon} size="lg" />
            </span>
            <span className="min-w-0">
              <span className="block font-serif text-xl leading-snug">{group.title}</span>
              <span className="mt-1 block text-base leading-relaxed text-ink-600">{group.subtitle}</span>
              <span className="mt-2 block text-sm text-gold-hover">
                {group.insideFirewall ? "Sovereign firewall · " : ""}
                {ECOSYSTEM_EDGES.filter((edge) => edge.from === group.id || edge.to === group.id).length} connections
              </span>
            </span>
            <ArrowUpRight className="mt-1 h-5 w-5 text-gold-500" aria-hidden />
          </button>
        ))}
      </div>

      <PhoneSheet open={Boolean(phoneGroup)} title={phoneGroup?.title ?? "Connected system"} onClose={() => setPhoneGroup(null)}>
        {phoneGroup && <div className="space-y-5">
          <p>{phoneGroup.whyItMatters}</p>
          {phoneGroup.id === "activation" && <ActivationReachPanel />}
          {phoneGroup.items && <ul className="divide-y divide-line-200">
            {phoneGroup.items.map((item) => {
              const node = item.drillNodeId ? getWiringNodeById(item.drillNodeId) : undefined;
              return <li key={item.label} className="py-2">
                {node ? <button type="button" className="btn-ghost w-full justify-between text-left" onClick={() => { setPhoneGroup(null); onInspect(node); }}>
                  <span>{item.code} {item.label}</span><ArrowUpRight className="h-4 w-4 shrink-0" />
                </button> : <span>{item.code} {item.label}</span>}
              </li>;
            })}
          </ul>}
          <h3 className="border-t border-line-200 pt-4 font-serif text-xl">Connected systems</h3>
          <ul className="space-y-3">
            {ECOSYSTEM_EDGES.filter((edge) => edge.from === phoneGroup.id || edge.to === phoneGroup.id).map((edge) => {
              const incoming = edge.to === phoneGroup.id;
              const target = groupById.get(incoming ? edge.from : edge.to);
              return target ? <li key={edge.id}>
                <button type="button" className="btn-secondary w-full justify-start gap-3 text-left" onClick={() => setPhoneGroup(target)}>
                  <ArrowDown className={`h-4 w-4 shrink-0 ${incoming ? "rotate-180" : ""}`} />
                  <span><span className="block font-medium">{target.title}</span><span className="block text-sm text-ink-600">{edge.label}</span></span>
                </button>
              </li> : null;
            })}
          </ul>
          <button type="button" className="btn-secondary w-full" onClick={() => { const group = phoneGroup; setPhoneGroup(null); openDrillDown(group); }}>Inspect detailed schematic →</button>
        </div>}
      </PhoneSheet>

      {/* Live ministerial portfolio service systems fan (Desk -> Portfolios -> e-Gov) */}
      <PortfolioFan
        countryCode={countryCode}
        isSignedIn={isSignedIn}
        highlighted={focusId === "desk" || focusId === "egov"}
        onInspect={onInspect}
      />
    </div>
  );
}