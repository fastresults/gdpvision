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
        "btn-secondary fixed right-4 z-50 h-10 w-10 rounded-full p-0 shadow-md transition-[border-color,box-shadow,transform] duration-200 hover:border-gold-500 hover:ring-2 hover:ring-gold-500/35 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold-500 md:right-6 md:h-11 md:w-11",
        highlighted && "border-gold-500 ring-2 ring-gold-500/60 motion-safe:animate-pulse",
      )}
    >
      <ArrowUp className="h-4 w-4 md:h-5 md:w-5" aria-hidden />
    </button>
  );
}