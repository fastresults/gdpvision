import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

export const TOUR_ENDED_EVENT = "gdpvision:tour-ended";

export function BackToTopButton({ onBackToTop }: { onBackToTop: () => void }) {
  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    let timer: number | null = null;
    const onTourEnded = () => {
      setHighlighted(true);
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setHighlighted(false);
        timer = null;
      }, 2400);
    };
    window.addEventListener(TOUR_ENDED_EVENT, onTourEnded);
    return () => {
      window.removeEventListener(TOUR_ENDED_EVENT, onTourEnded);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => {
        setHighlighted(false);
        onBackToTop();
      }}
      aria-label="Back to top"
      title="Back to top"
      style={{ bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}
      className={cn(
        "prs-back-top btn-primary fixed right-4 z-30 h-11 rounded-full px-4 shadow-lg ring-1 ring-gold-500/50 transition-[box-shadow,transform] duration-200 hover:ring-2 hover:ring-gold-500 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold-500 md:right-6 md:h-12 md:px-5",
        highlighted && "ring-2 ring-gold-500 motion-safe:animate-pulse",
      )}
    >
      <ArrowUp className="h-4 w-4 md:h-5 md:w-5" aria-hidden />
      <span className="font-mono text-[11px] uppercase tracking-[0.16em]">Top</span>
    </button>
  );
}