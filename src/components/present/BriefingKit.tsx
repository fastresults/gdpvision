import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Wordmark } from "@/components/marketing/Wordmark";
import { cn, scrollToTop } from "@/lib/utils";
import { BackToTopButton } from "./BackToTopButton";

/**
 * Shared shell for the short, single-audience briefings (for example
 * /present-antigua): full-viewport scroll-snapped steps, the fixed header with
 * the step counter, and arrow-key navigation. It mirrors the chrome of the
 * main briefing at /present so every deck feels like the same instrument.
 * Steps reveal with the `.prs-*` keyframes in src/styles.css.
 */

export const MICRO = "font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500";
export const H2 =
  "font-display text-[clamp(2.2rem,4.6vw,4.2rem)] leading-[1.03] tracking-[-0.01em] text-ink-950";
export const LEDE = "text-[clamp(1.1rem,1.5vw,1.4rem)] leading-[1.5] text-ink-700";

// The shell, its steps and their shared hook intentionally live in one small module.
// eslint-disable-next-line react-refresh/only-export-components
export function useInView<T extends HTMLElement>(threshold = 0.4) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => es.some((e) => e.isIntersecting) && (setOn(true), io.disconnect()),
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, on] as const;
}

interface StepProps {
  id: string;
  tone?: "paper" | "tint";
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

export function Step({ id, tone = "paper", children, className, contentClassName }: StepProps) {
  const [ref, on] = useInView<HTMLElement>(0.4);
  return (
    <section
      id={id}
      ref={ref}
      data-step
      className={cn(
        "prs-step relative flex min-h-dvh snap-start flex-col justify-center border-b border-line-200 px-6 py-20 md:px-16 lg:px-24",
        tone === "tint" && "bg-paper-100/50",
        on && "is-on",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute left-6 top-20 bottom-20 w-[2px] bg-ink-950 md:left-10"
        aria-hidden
      />
      <div className={cn("mx-auto w-full max-w-[1400px]", contentClassName)}>{children}</div>
    </section>
  );
}

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={cn("prs-rise", className)} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** Fixed header, progress rule and keyboard navigation around a set of `Step`s. */
export function BriefingShell({ tag, children }: { tag: string; children: ReactNode }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [stepCount, setStepCount] = useState(0);
  // Where a smooth scroll is heading, so two quick key presses count as two steps.
  const targetRef = useRef<number | null>(null);

  useEffect(() => {
    const steps = Array.from(document.querySelectorAll<HTMLElement>("[data-step]"));
    setStepCount(steps.length);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const i = steps.indexOf(e.target as HTMLElement);
          setStepIndex(i);
          if (targetRef.current === i) targetRef.current = null;
        });
      },
      { threshold: 0.55 },
    );
    steps.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const go = useCallback(
    (dir: 1 | -1) => {
      const steps = Array.from(document.querySelectorAll<HTMLElement>("[data-step]"));
      const from = targetRef.current ?? stepIndex;
      const next = Math.min(steps.length - 1, Math.max(0, from + dir));
      targetRef.current = next;
      steps[next]?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [stepIndex],
  );

  const goToTop = useCallback(() => {
    targetRef.current = 0;
    setStepIndex(0);
    scrollToTop("smooth");
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "IFRAME"))
        return;
      if (
        e.key === "ArrowRight" ||
        e.key === "ArrowDown" ||
        e.key === " " ||
        e.key === "PageDown"
      ) {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        go(-1);
      } else if (e.key === "Home") {
        e.preventDefault();
        goToTop();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, goToTop]);

  return (
    <div className="public-site prs-deck bg-canvas font-sans text-ink-950 antialiased">
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-line-200 bg-paper-0/90 px-5 py-3 backdrop-blur md:px-10">
        <Link to="/" className="flex items-center gap-3">
          <Wordmark className="h-6" />
          <span className={MICRO}>{tag}</span>
        </Link>
        <div className="flex items-center gap-4">
          <span className={cn(MICRO, "tabular-nums")}>
            {String(stepIndex + 1).padStart(2, "0")} / {String(stepCount).padStart(2, "0")}
          </span>
          <div className="hidden items-center gap-1 md:flex">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => go(-1)}
              aria-label="Previous step"
            >
              <ArrowUp className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => go(1)}
              aria-label="Next step"
            >
              <ArrowDown className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      </header>
      <div className="fixed inset-x-0 top-0 z-50 h-[2px] bg-line-200" aria-hidden>
        <div
          className="h-full bg-ink-950 transition-[width] duration-500"
          style={{ width: `${stepCount ? ((stepIndex + 1) / stepCount) * 100 : 0}%` }}
        />
      </div>
      <main className="snap-y snap-proximity">{children}</main>
      <BackToTopButton onBackToTop={goToTop} />
    </div>
  );
}
