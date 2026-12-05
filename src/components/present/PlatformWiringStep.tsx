import { useEffect, useRef, useState } from "react";
import { CHAMBERS } from "@/lib/chambers";
import {
  GDP_GROWTH_PATH_BULLETS,
  GOVERNANCE_SHIFT_BULLETS,
  WIRING_STAGES,
} from "@/lib/present/platform-wiring";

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

export function PlatformWiringStep() {
  const ref = useRef<HTMLDivElement>(null);
  const [pulseActive, setPulseActive] = useState(false);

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

  return (
    <div ref={ref} className="space-y-12">
      {/* Header */}
      <div>
        <div className={MICRO}>How the platform is wired</div>
        <h2 className={`${H2} mt-3 max-w-4xl`}>
          One sovereign system — from the national record to every minister’s desk and out to the
          country.
        </h2>
        <p className={`${LEDE} mt-3 max-w-3xl`}>
          Every piece connects in sequence, and results feed back into the Second Brain so the
          government gets sharper with every decision.
        </p>
      </div>

      {/* 1. Wiring Diagram */}
      <div
        aria-label="GDPVision platform wiring diagram"
        className="rounded-sm border border-line-200 bg-paper-50 p-5 sm:p-7"
      >
        <div className="flex flex-col lg:flex-row lg:items-stretch">
          {WIRING_STAGES.map((stage, idx) => {
            const items =
              stage.key === "chambers"
                ? [...chamberPreview, `+ ${CHAMBERS.length - chamberPreview.length} more Chambers`]
                : stage.items;
            return (
              <div
                key={stage.key}
                className="flex flex-1 flex-col lg:flex-row lg:items-stretch"
              >
                <div className="card-surface flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-500">
                        {stage.step}
                      </span>
                      {stage.key === "chambers" && (
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
                          01–{String(CHAMBERS.length).padStart(2, "0")}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 font-serif text-[18px] leading-snug text-ink-950">
                      {stage.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-ink-600">
                      {stage.caption}
                    </p>
                  </div>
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
                </div>
                {idx < WIRING_STAGES.length - 1 && (
                  <ArrowConnector active={pulseActive} delayMs={idx * 220} />
                )}
              </div>
            );
          })}
        </div>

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

      {/* 2. Two-column bullets */}
      <div className="border-t border-line-200 pt-10">
        <h3 className="font-display text-[clamp(1.65rem,2.8vw,2.4rem)] leading-tight text-ink-950">
          How GDPVision changes the way small island states are governed.
        </h3>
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
              The path to GDP growth
            </div>
            <ul className="mt-4 space-y-4">
              {GDP_GROWTH_PATH_BULLETS.map((item) => (
                <li
                  key={item.title}
                  className="border-l-2 border-gold-300 pl-4"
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
        </div>
      </div>
    </div>
  );
}