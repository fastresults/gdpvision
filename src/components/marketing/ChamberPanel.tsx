import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { VideoPlayIcon } from "@/components/media/VideoPlayIcon";
import { TourPlayer } from "@/components/present/TourPlayer";
import { cn } from "@/lib/utils";

interface ChamberPanelProps {
  index: string; // "01" .. "10"
  title: string;
  /** Command-length outcome shown beneath the header image. */
  outcome: string;
  purpose: string;
  bullets: string[];
  /** CSS variable name for horizontal accents and screenshot outline, e.g. "--sector-03". */
  accentVar: string;
  /** Optional CDN URL for a real product screenshot rendered as the panel header. */
  image?: string;
  /** Curated 16:9 capture of the chamber's strongest product view. */
  screenshot?: string;
  /** Which of the four engines this Chamber powers. */
  engineLabel?: string;
  /** Optional tour key (e.g. "present:chamber-01") to show a Play tour control on the card. */
  tourKey?: string;
  /** Optional live route passed to TourPlayer. */
  tourLivePath?: string;
  children?: ReactNode;
  className?: string;
}

// Paper panel: open side edges and subtle horizontal hairline separators.
// Chamber colour remains in small horizontal accents, never a full-height rail.
export function ChamberPanel({
  index,
  title,
  outcome,
  purpose,
  bullets,
  accentVar,
  screenshot,
  engineLabel,
  tourKey,
  tourLivePath,
  className,
}: ChamberPanelProps) {
  const [open, setOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const tourButtonRef = useRef<HTMLButtonElement>(null);
  const openTour = () => {
    setHasPlayedOnce(true);
    setTourOpen(true);
  };
  const closeTour = () => {
    setTourOpen(false);
    requestAnimationFrame(() => tourButtonRef.current?.focus());
  };
  const bulletsId = useId();
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const finePointer = useRef(false);

  // The zoom follows the cursor only on a mouse-like pointer; on touch the
  // image simply scales from its centre.
  useEffect(() => {
    finePointer.current = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  }, []);

  useEffect(() => {
    if (!tourOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeTour();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [tourOpen]);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!finePointer.current) return;
    const frame = frameRef.current;
    const img = imgRef.current;
    if (!frame || !img) return;
    const rect = frame.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    img.style.transformOrigin = `${x.toFixed(1)}% ${y.toFixed(1)}%`;
  };

  return (
    <article
      data-tour-anchor={`chamber-${index}-card`}
      className={cn(
        "card-surface group relative overflow-hidden min-h-[240px]",
        className,
      )}
    >
      <div className="pl-5 pr-4 py-5 sm:pl-6 sm:pr-5 sm:py-6">
        <div
          data-tour-anchor={`chamber-${index}-header`}
          className="flex items-start justify-between gap-3 sm:gap-4"
        >
          <span className="flex items-start gap-3 pt-1">
            {/* 4px vertical rule spanning the full height of the chamber label. */}
            <span
              aria-hidden
              className="w-1 flex-none self-stretch"
              style={{ background: `var(${accentVar})` }}
            />
            <span
              className="font-serif text-[26px] leading-none tracking-tight text-ink-950 sm:text-[32px]"
              style={{ color: `var(${accentVar})` }}
            >
              Chamber {index}
            </span>
          </span>
          <div className="flex flex-col items-end gap-1.5">
            {engineLabel ? (
              <span className="pt-2 text-right font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
                {engineLabel}
              </span>
            ) : null}
            {tourKey ? (
              <button
                ref={tourButtonRef}
                type="button"
                onClick={openTour}
                className="btn-tour btn-tour-pulse inline-flex items-center gap-2 px-4 py-2 text-[12.5px]"
                aria-label={`Play Chamber ${index} guided tour`}
              >
                <VideoPlayIcon className="h-3.5 w-3.5" pulsing={!hasPlayedOnce} />
                <span>Play tour</span>
              </button>
            ) : null}
          </div>
        </div>

        {screenshot ? (
          <div
            data-tour-anchor={`chamber-${index}-screenshot`}
            ref={frameRef}
            onPointerMove={handlePointerMove}
            className="group/media relative mt-5 aspect-video w-full overflow-hidden rounded-md border border-line-200 bg-paper-50 shadow-sm"
          >
            <img
              ref={imgRef}
              src={screenshot}
              alt={`${title} product view`}
              width={1280}
              height={720}
              loading="lazy"
              decoding="async"
              draggable={false}
              className={cn(
                "h-full w-full origin-center object-cover will-change-transform",
                "transition-transform duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                "group-hover/media:scale-[1.07]",
                "motion-reduce:transition-none motion-reduce:group-hover/media:scale-100",
              )}
            />
            {/* Chamber-hue hairline appears with the zoom, tying the image to its identity. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-md opacity-0 transition-opacity duration-500 group-hover/media:opacity-100 motion-reduce:transition-none"
              style={{ boxShadow: `inset 0 0 0 1px var(${accentVar})` }}
            />
          </div>
        ) : null}

        <div data-tour-anchor={`chamber-${index}-title`} className="mt-6">
          <span
            aria-hidden
            className="block h-[2px] w-8"
            style={{ background: `var(${accentVar})` }}
          />
          <h3
            className="mt-3.5 font-serif text-[23px] leading-tight sm:text-[27px]"
            style={{ color: `var(${accentVar})` }}
          >
            {title}
          </h3>
        </div>

        <p
          data-tour-anchor={`chamber-${index}-outcome`}
          className="mt-4 font-serif text-[19px] leading-snug text-ink-950 sm:text-[21px]"
        >
          {outcome}
        </p>

        <p
          data-tour-anchor={`chamber-${index}-purpose`}
          className="mt-3 text-[15px] leading-relaxed text-ink-700"
        >
          {purpose}{" "}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={bulletsId}
            onClick={() => setOpen((v) => !v)}
            className="font-medium underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
            style={{ color: `var(${accentVar})` }}
          >
            {open ? "less" : "more..."}
          </button>
        </p>
        <div
          id={bulletsId}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
            open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
          inert={!open}
        >
          <div className="overflow-hidden">
        <ul
          data-tour-anchor={`chamber-${index}-bullets`}
          className="pt-5 space-y-2.5 text-[13.5px] leading-relaxed text-ink-700"
        >
          {bullets.map((b) => (
            <li key={b} className="flex gap-3">
              <span
                aria-hidden
                className="mt-2 inline-block h-[1px] w-4 flex-none"
                style={{ background: `var(${accentVar})` }}
              />
              <span>{b}</span>
            </li>
          ))}
        </ul>
          </div>
        </div>
      </div>

      {tourOpen && tourKey && typeof document !== "undefined"
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Chamber ${index} — ${title} guided tour`}
              className="fixed inset-0 z-[90] flex items-center justify-center bg-ink-950/80 p-3 sm:p-6 backdrop-blur-sm"
              onClick={(e) => {
                if (e.target === e.currentTarget) closeTour();
              }}
            >
              <div className="relative w-full max-w-[1280px] max-h-[92vh] overflow-y-auto rounded-lg border border-line-200 bg-paper-0 shadow-2xl">
                <div className="flex items-center justify-between gap-4 border-b border-line-200 px-4 py-3 sm:px-5">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-600">
                    Chamber {index} · {title} · Guided Tour
                  </span>
                  <button
                    type="button"
                    onClick={closeTour}
                    className="btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1 text-xs"
                    aria-label="Close tour"
                  >
                    <X className="h-4 w-4" aria-hidden />
                    <span>Close</span>
                  </button>
                </div>
                <div className="p-3 sm:p-5">
                  <TourPlayer
                    cardKey={tourKey}
                    livePath={tourLivePath ?? `/admin/countries/ATG/ledger`}
                    title={`Chamber ${index} — ${title}`}
                    accentVar={accentVar}
                  />
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </article>
  );
}
