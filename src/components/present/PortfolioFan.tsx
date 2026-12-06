import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  PORTFOLIO_TEMPLATES,
  buildPortfolioWiringNode,
} from "@/lib/present/portfolio-services";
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
            Minister’s Desk → Portfolio Service Systems → E-government
          </div>
          <h3 className="mt-1 font-serif text-[19px] leading-snug text-ink-950">
            One automated service system per ministry — generated from the Second Brain
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-600">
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
          {admin.portfolios.map((item) => {
            const tpl = PORTFOLIO_TEMPLATES[item.typeId];
            return (
              <div
                key={item.slug}
                data-portfolio-card={item.slug}
                className="flex flex-col justify-between rounded-xl border border-line-200 bg-paper-50/70 p-3 transition-colors hover:border-gold-500"
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.15em] text-gold-500">
                      {item.isGeneral ? "General template" : item.shortLabel}
                    </span>
                    <span className="font-mono text-[9.5px] text-ink-500">→ e-Gov</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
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
                    className="mt-1 block text-left font-serif text-[14.5px] leading-snug text-ink-950 hover:text-gold-500"
                  >
                    {item.ministryTitle}
                  </button>
                  <p
                    className={`mt-1 text-[11.5px] leading-snug ${
                      item.ministerConfirmed ? "text-ink-700" : "italic text-ink-500"
                    }`}
                  >
                    {item.ministerLabel}
                  </p>
                  <ul className="mt-2 space-y-0.5 border-t border-line-100 pt-1.5 text-[11px] leading-snug text-ink-600">
                    {tpl.services.slice(0, 2).map((s) => (
                      <li key={s} className="truncate">
                        · {s}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-line-100 pt-2 font-mono text-[10px]">
                  <a href={item.deskHref} className="text-ink-950 underline hover:text-gold-500">
                    Open desk
                  </a>
                  <span aria-hidden="true" className="text-line-200">
                    ·
                  </span>
                  {item.egovHref ? (
                    <a href={item.egovHref} className="text-gold-500 underline hover:text-ink-950">
                      e-Gov blueprint
                    </a>
                  ) : (
                    <span className="text-ink-500">Blueprint not yet drafted</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : shape && shape.portfolios.length > 0 ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {shape.portfolios.map((item) => {
            const tpl = PORTFOLIO_TEMPLATES[item.typeId];
            return (
              <button
                key={item.index}
                type="button"
                data-portfolio-card={`shape-${item.index}`}
                data-tour-anchor={`wiring-portfolio-${item.typeId}`}
                onClick={() =>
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
                className="flex flex-col justify-between rounded-xl border border-line-200 bg-paper-50/70 p-3 text-left transition-colors hover:border-gold-500"
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.15em] text-gold-500">
                      {item.isGeneral
                        ? "General template"
                        : `Portfolio ${String(item.index).padStart(2, "0")}`}
                    </span>
                    <span className="font-mono text-[9.5px] text-ink-500">→ e-Gov</span>
                  </div>
                  <div className="mt-1 font-serif text-[14.5px] leading-snug text-ink-950">
                    {item.ministryName}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-gold-500">
                    {item.systemName}
                  </div>
                  <ul className="mt-2 space-y-0.5 border-t border-line-100 pt-1.5 text-[11px] leading-snug text-ink-600">
                    {tpl.services.slice(0, 2).map((s) => (
                      <li key={s} className="truncate">
                        · {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-2 border-t border-line-100 pt-1.5 font-mono text-[10px] text-ink-500">
                  Inspect service schematic →
                </div>
              </button>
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