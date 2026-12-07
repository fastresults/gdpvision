import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  MINISTRY_OS_STRAPLINE,
  PORTFOLIO_TEMPLATES,
  buildPortfolioWiringNode,
} from "@/lib/present/portfolio-services";
import { MinistryOsTile } from "@/components/present/MinistryOsTile";
import {
  getPortfolioMinisters,
  getPortfolioShape,
} from "@/lib/present/portfolio-services.functions";
import type { WiringNode } from "@/lib/present/platform-wiring";

export function PortfolioFan({
  countryCode = "ATG",
  isSignedIn = false,
  highlighted = false,
  onInspect,
}: {
  countryCode?: string;
  isSignedIn?: boolean;
  highlighted?: boolean;
  onInspect: (node: WiringNode) => void;
}) {
  const fetchShape = useServerFn(getPortfolioShape);
  const fetchMinisters = useServerFn(getPortfolioMinisters);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "80px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shapeQuery = useQuery({
    queryKey: ["present", "portfolio-shape", countryCode],
    queryFn: () => fetchShape({ data: { country: countryCode } }),
    staleTime: 5 * 60 * 1000,
  });

  const adminQuery = useQuery({
    queryKey: ["present", "portfolio-ministers", countryCode],
    queryFn: () => fetchMinisters({ data: { country: countryCode } }),
    enabled: isSignedIn,
    staleTime: 5 * 60 * 1000,
  });

  const shape = shapeQuery.data;
  const admin = isSignedIn ? adminQuery.data : undefined;

  const totalCount = admin ? admin.portfolios.length : (shape?.totalMinistries ?? 0);
  const hasEgov = admin ? Boolean(admin.egovPrdId) : Boolean(shape?.hasEgovBlueprint);

  return (
    <section
      ref={sectionRef}
      data-tour-anchor="wiring-portfolio-fan"
      aria-label="Ministerial portfolio service systems"
      className={`rounded-2xl border bg-paper-0 p-4 sm:p-5 transition-colors ${
        highlighted ? "border-gold-500 ring-1 ring-gold-500/30" : "border-line-200"
      }`}
    >
      {/* Header & chain indicator */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line-100 pb-3">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold-500">
            Minister’s Desk → Ministry OS → E-government
          </div>
          <h3 className="mt-1 font-serif text-[19px] leading-snug text-ink-950">
            {MINISTRY_OS_STRAPLINE}
          </h3>
          <p className="mt-1 max-w-3xl text-[12.5px] leading-snug text-ink-600">
            Synchronized continuously with the Second Brain, the Ten Chambers, and e-government — so every ministry’s daily delivery moves the national economy forward.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-600">
          <span className="rounded-full border border-line-200 bg-paper-50 px-2 py-0.5 text-[9.5px] text-ink-700">
            Second Brain ⇄ Chambers ⇄ Ministry OS ⇄ e-Gov
          </span>
          <span>
            {totalCount > 0 ? `${totalCount} portfolios (${countryCode})` : "Loading portfolios…"}
          </span>
          <span aria-hidden="true" className="text-line-200">
            ·
          </span>
          <span className={hasEgov ? "text-gold-500" : "text-ink-500"}>
            {hasEgov ? "Wired to e-government blueprint" : "E-government blueprint not yet drafted"}
          </span>
        </div>
      </div>

      {/* Cards */}
      {admin ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {admin.portfolios.map((item, idx) => {
            const tpl = PORTFOLIO_TEMPLATES[item.typeId];
            return (
              <MinistryOsTile
                key={item.slug}
                cardKey={item.slug}
                index={idx}
                inView={inView}
                template={tpl}
                ministryTitle={item.ministryTitle}
                subtitle={item.ministerLabel}
                subtitleMuted={!item.ministerConfirmed}
                statusLabel={item.egovHref ? "Drafted" : "In Brain"}
                statusHighlight={Boolean(item.egovHref)}
                deskHref={item.deskHref}
                egovHref={item.egovHref}
                onInspect={() =>
                  onInspect(
                    buildPortfolioWiringNode({
                      id: item.slug,
                      title: item.ministryTitle,
                      subtitle: item.ministerLabel,
                      template: tpl,
                      countryCode: admin.countryCode,
                      deskHref: item.deskHref,
                      egovHref: item.egovHref,
                      egovTitle: admin.egovPrdTitle,
                    }),
                  )
                }
              />
            );
          })}
        </div>
      ) : shape && shape.portfolios.length > 0 ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {shape.portfolios.map((item, idx) => {
            const tpl = PORTFOLIO_TEMPLATES[item.typeId];
            return (
              <MinistryOsTile
                key={item.index}
                cardKey={`shape-${item.index}`}
                tourAnchor={`wiring-portfolio-${item.typeId}`}
                index={idx}
                inView={inView}
                template={tpl}
                ministryTitle={item.ministryName}
                subtitle={
                  item.isGeneral
                    ? "General template"
                    : `Portfolio ${String(item.index).padStart(2, "0")} · ${shape.countryCode}`
                }
                statusLabel={shape.hasEgovBlueprint ? "Drafted" : "In Brain"}
                statusHighlight={shape.hasEgovBlueprint}
                onInspect={() =>
                  onInspect(
                    buildPortfolioWiringNode({
                      id: `shape-${item.index}`,
                      title: item.ministryName,
                      subtitle: `${item.systemName} · Portfolio ${String(item.index).padStart(2, "0")} · ${shape.countryCode}`,
                      template: tpl,
                      countryCode: shape.countryCode,
                      egovTitle: shape.hasEgovBlueprint
                        ? `${shape.countryCode} e-government blueprint`
                        : null,
                    }),
                  )
                }
              />
            );
          })}
        </div>
      ) : (
        <p className="mt-3 text-[13px] text-ink-600">
          {shapeQuery.isLoading
            ? "Loading ministerial portfolio shape from the Second Brain…"
            : "No ministry portfolios recorded yet for this country."}
        </p>
      )}
    </section>
  );
}