import aidiWeekHome from "@/assets/aidi-week-home.png.asset.json";
import infrastructureSummitHome from "@/assets/caribbean-infrastructure-public-works-summit-home.png.asset.json";
import blueEconomySummitHome from "@/assets/caribbean-blue-economy-summit-home.png.asset.json";
import {
  ACTIVATION_EVENTS,
  ACTIVATION_TIERS,
  type ActivationTier,
} from "@/lib/present/platform-wiring";

const EVENT_SITE_IMAGES = [
  {
    id: "blue-economy-summit",
    src: blueEconomySummitHome.url,
    height: 1026,
    alt: "Caribbean Blue Economy Summit website: inaugural edition convened by the Government of Antigua & Barbuda",
  },
  {
    id: "aidi-week",
    src: aidiWeekHome.url,
    height: 1042,
    alt: "AIDI Week ’27 website: AI & Digital Infrastructure Week delegate wall and public sector pass",
  },
  {
    id: "infrastructure-public-works-summit",
    src: infrastructureSummitHome.url,
    height: 1040,
    alt: "CIPWS ’27 website: Caribbean Infrastructure & Public Works Summit, AUA Conference Center, Antigua",
  },
] as const;

function TierMapOutline({ tier, compact }: { tier: ActivationTier; compact: boolean }) {
  const sizeClass = compact ? "h-6 w-9 shrink-0" : "h-8 w-12 shrink-0";
  if (tier === "national") {
    return (
      <svg
        viewBox="0 0 64 40"
        className={sizeClass}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M22 14 C26 10, 35 10, 40 14 C44 18, 43 25, 37 28 C31 31, 22 30, 19 25 C17 21, 18 17, 22 14 Z"
          className="fill-ink-800 stroke-paper-0/75"
          strokeWidth="1.2"
        />
        <path
          d="M36 6 C39 5, 42 7, 41 10 C39 11, 36 9, 36 6 Z"
          className="fill-ink-800 stroke-paper-0/75"
          strokeWidth="1"
        />
        <circle cx="30" cy="21" r="2" className="fill-gold-500" />
      </svg>
    );
  }
  if (tier === "regional") {
    return (
      <svg
        viewBox="0 0 64 40"
        className={sizeClass}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M8 14 C16 11, 26 12, 32 15 C28 17, 18 17, 10 16 Z"
          className="fill-ink-800 stroke-paper-0/70"
          strokeWidth="1"
        />
        <path
          d="M35 17 C39 16, 43 17, 45 19 C42 20, 38 20, 35 19 Z"
          className="fill-ink-800 stroke-paper-0/70"
          strokeWidth="1"
        />
        <path
          d="M47 18 C51 20, 54 25, 53 31 C51 34, 48 35, 45 34"
          className="stroke-gold-500/80"
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />
        <circle cx="50" cy="21" r="1.6" className="fill-gold-500" />
        <circle cx="52" cy="26" r="1.6" className="fill-gold-500" />
        <circle cx="50" cy="31" r="1.6" className="fill-gold-500" />
        <circle cx="24" cy="22" r="1.4" className="fill-paper-0/65" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 64 40"
      className={sizeClass}
      fill="none"
      aria-hidden="true"
    >
      <ellipse
        cx="32"
        cy="20"
        rx="26"
        ry="15"
        className="fill-ink-800 stroke-paper-0/65"
        strokeWidth="1"
      />
      <ellipse
        cx="32"
        cy="20"
        rx="12"
        ry="15"
        className="stroke-paper-0/35"
        strokeWidth="0.8"
      />
      <line x1="6" y1="20" x2="58" y2="20" className="stroke-paper-0/35" strokeWidth="0.8" />
      <path
        d="M16 14 C20 12, 23 15, 22 20 C21 24, 18 26, 16 23 Z M34 11 C40 11, 45 14, 46 19 C42 22, 37 21, 35 17 Z M39 23 C43 23, 47 25, 46 29 C42 30, 39 28, 39 23 Z"
        className="fill-paper-0/25 stroke-paper-0/60"
        strokeWidth="0.8"
      />
      <circle cx="20" cy="20" r="1.8" className="fill-gold-500" />
    </svg>
  );
}

function TierArrows() {
  return (
    <div
      className="flex items-center justify-center gap-3 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-gold-300"
      aria-hidden="true"
    >
      <span>↑ Reach</span>
      <span className="text-gold-500">·</span>
      <span>↓ FDI return</span>
    </div>
  );
}

export function ActivationReachPanel({ compact = false }: { compact?: boolean }) {
  const eventsByTier: Record<ActivationTier, typeof ACTIVATION_EVENTS> = {
    national: ACTIVATION_EVENTS.filter((e) => e.tier === "national"),
    regional: ACTIVATION_EVENTS.filter((e) => e.tier === "regional"),
    global: ACTIVATION_EVENTS.filter((e) => e.tier === "global"),
  };

  return (
    <div className={compact ? "prs-activation mt-1.5 space-y-1" : "prs-activation mt-2.5 space-y-2"}>
      <div
        data-tour-anchor="wiring-fdi-pipeline"
        className={`rounded-md border border-line-200 bg-paper-50 font-mono text-ink-700 ${
          compact ? "px-1.5 py-1 text-[8px] leading-tight" : "px-2 py-1 text-[9.5px] leading-snug"
        }`}
      >
        Verified brief → Event → Investor lead → Pledge → FDI (Chamber 04)
      </div>

      <div className={`rounded-lg border border-ink-700 bg-ink-900 text-paper-0 ${compact ? "p-1.5" : "p-2"}`}>
        {ACTIVATION_TIERS.map((tierMeta, idx) => {
          const tierEvents = eventsByTier[tierMeta.id];
          return (
            <div key={tierMeta.id}>
              {idx > 0 && <TierArrows />}
              <div
                data-activation-tier={tierMeta.id}
                data-tour-anchor={`wiring-tier-${tierMeta.id}`}
                className={`rounded-md border border-ink-700/80 bg-ink-800/70 ${compact ? "px-1.5 py-1" : "px-2 py-1.5"}`}
              >
                <div className="flex items-center gap-1.5">
                  <TierMapOutline tier={tierMeta.id} compact={compact} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-1">
                      <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-gold-300">
                        {tierMeta.label}
                      </span>
                      <span className="shrink-0 whitespace-nowrap font-mono text-[8px] text-paper-0/65">
                        {tierEvents.length > 0 ? `${tierEvents.length} live` : "Planned"}
                      </span>
                    </div>
                    <p className="truncate text-[9.5px] leading-snug text-paper-0/85">
                      {tierMeta.scope}
                    </p>
                  </div>
                </div>

                {tierEvents.length > 0 ? (
                  <ul className={`mt-1 border-t border-ink-700/80 pt-1 ${compact ? "space-y-0" : "space-y-0.5"}`}>
                    {tierEvents.map((ev) => (
                      <li
                        key={ev.name}
                        className={`truncate text-paper-0/90 ${compact ? "text-[8.5px] leading-[1.3]" : "text-[10px] leading-[1.35]"}`}
                      >
                        <span className="mr-1 text-gold-300">·</span>
                        {ev.name}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={`mt-1 border-t border-ink-700/80 pt-1 italic text-paper-0/65 ${compact ? "text-[8.5px]" : "text-[10px]"}`}>
                    {tierMeta.emptyLabel}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        {EVENT_SITE_IMAGES.map((image) => (
          <img
            key={image.id}
            src={image.src}
            alt={image.alt}
            width={1920}
            height={image.height}
            loading="lazy"
            decoding="async"
            data-activation-image={image.id}
            className={`block h-auto w-full rounded-md border border-ink-700/80 ${compact ? "mt-1.5" : "mt-2"}`}
          />
        ))}
      </div>
    </div>
  );
}