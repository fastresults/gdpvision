import { useEffect, useState } from "react";
import gateDesktop from "@/assets/illustrations/gate-nation-rising.jpg.asset.json";
import gatePortrait from "@/assets/illustrations/gate-nation-rising-portrait.jpg.asset.json";

type GateArtworkProps = {
  wrongFromForm: boolean;
  onUnlock: (password: string) => Promise<boolean>;
  onRevealed: () => Promise<void>;
};

export function GateArtwork({ wrongFromForm, onUnlock, onRevealed }: GateArtworkProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(wrongFromForm);
  const [busy, setBusy] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || revealing) return;
    setBusy(true);
    const ok = await onUnlock(value);
    setBusy(false);
    if (ok) {
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        await onRevealed();
      } else {
        setRevealing(true);
        window.setTimeout(() => {
          void onRevealed();
        }, 380);
      }
    } else {
      setError(true);
      setValue("");
    }
  }

  return (
    <main
      className={`relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-paper-50 px-4 py-8 transition-opacity duration-500 motion-reduce:transition-none ${
        revealing ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Full-bleed museum engraving */}
      <picture
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 h-full w-full transition-all duration-1000 ease-out motion-reduce:transition-none ${
          revealing
            ? "scale-[1.03] opacity-30 brightness-110"
            : entered
              ? "scale-100 opacity-100"
              : "scale-[1.015] opacity-0"
        }`}
      >
        <source media="(max-width: 767px)" srcSet={gatePortrait.url} />
        <img
          src={gateDesktop.url}
          alt=""
          width={1792}
          height={1008}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="h-full w-full object-cover object-center select-none"
        />
      </picture>

      {/* Soft archival paper vignette so the centre keystone reads cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 36% 42% at 50% 50%, color-mix(in srgb, var(--paper-50) 88%, transparent) 0%, color-mix(in srgb, var(--paper-50) 58%, transparent) 62%, transparent 100%)",
        }}
      />

      {/* Keystone password panel */}
      <section
        aria-label="Site access"
        className={`relative z-10 flex w-full max-w-sm flex-col items-center rounded-xl border border-line-200/90 bg-paper-0/92 px-7 py-8 text-center shadow-sm backdrop-blur-[2px] transition-all duration-700 motion-reduce:transition-none ${
          revealing
            ? "scale-95 opacity-0"
            : entered
              ? "translate-y-0 opacity-100"
              : "translate-y-2 opacity-0"
        }`}
      >
        <p className="font-serif text-2xl font-semibold tracking-[0.18em] text-ink-950 uppercase">
          GDPVision
        </p>

        {/* Crimson thread rule */}
        <svg
          aria-hidden="true"
          viewBox="0 0 160 8"
          className="my-3 h-2 w-32 text-gate-crimson"
          fill="none"
        >
          <line
            x1="4"
            y1="4"
            x2="156"
            y2="4"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeDasharray="152"
            strokeDashoffset={entered ? 0 : 152}
            className="transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none"
          />
          <circle cx="80" cy="4" r="2.2" fill="currentColor" />
        </svg>

        <h1 className="font-serif text-lg font-medium text-ink-900">
          Know your nation. Grow your nation.
        </h1>

        <p className="mt-1.5 text-xs text-ink-500">
          Enter the password to reveal the site.
        </p>

        <form
          method="post"
          action="/api/site-unlock"
          onSubmit={onSubmit}
          className="mt-5 flex w-full flex-col gap-3 text-left"
        >
          <label htmlFor="site-password" className="sr-only">
            Password
          </label>
          <input
            id="site-password"
            name="password"
            type="password"
            autoFocus
            autoComplete="one-time-code"
            data-1p-ignore="true"
            data-lpignore="true"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(false);
            }}
            placeholder="Password"
            className="w-full rounded-md border border-line-200 bg-paper-0 px-3.5 py-2.5 text-sm text-ink-950 outline-hidden transition-colors focus:border-gate-crimson"
          />
          {error && (
            <p role="alert" className="text-xs font-medium text-gate-crimson">
              Incorrect password
            </p>
          )}
          <button type="submit" className="btn-primary w-full justify-center" disabled={busy}>
            {busy ? "Entering…" : "Enter"}
          </button>
        </form>
      </section>

      {/* Museum plate caption */}
      <p className="pointer-events-none fixed right-4 bottom-3 z-10 hidden rounded-sm bg-paper-50/85 px-2.5 py-1 font-serif text-[11px] italic tracking-wide text-ink-600 sm:block">
        The Nation Rising — ten chambers of a growing economy.
      </p>
    </main>
  );
}