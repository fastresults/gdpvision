import { useEffect, useState, type ReactNode } from "react";
import { Check, Copy, Mail, MonitorSmartphone } from "lucide-react";
import { Illustration } from "@/components/marketing/Illustration";
import { OwnershipNotice } from "@/components/legal/OwnershipNotice";
import { Wordmark } from "@/components/marketing/Wordmark";
import { DESKTOP_ONLY_COPY as COPY, isHandheldDevice } from "@/lib/present/device";
import art from "@/assets/illustrations/present-desktop-only.jpg.asset.json";

/** null until the browser has been asked, so desktops never flash the notice. */
function useHandheldDevice() {
  const [handheld, setHandheld] = useState<boolean | null>(null);
  useEffect(() => {
    setHandheld(
      isHandheldDevice({
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        maxTouchPoints: navigator.maxTouchPoints,
        touchFirst: window.matchMedia("(pointer: coarse) and (hover: none)").matches,
        shortSide: Math.min(window.screen.width, window.screen.height),
      }),
    );
  }, []);
  return handheld;
}

/**
 * Proposal decks run on laptops and desktops only. On a phone or tablet the deck is
 * never mounted (no media, audio or data requests); admins may continue to preview.
 */
export function DesktopOnlyGate({ allowBypass, children }: { allowBypass: boolean; children: ReactNode }) {
  const handheld = useHandheldDevice();
  const [bypassed, setBypassed] = useState(false);
  if (handheld === null) return <div className="public-site min-h-dvh bg-canvas" aria-busy="true" />;
  if (!handheld || bypassed) return <>{children}</>;
  return <DesktopOnlyNotice onBypass={allowBypass ? () => setBypassed(true) : undefined} />;
}

function DesktopOnlyNotice({ onBypass }: { onBypass?: (() => void) | undefined }) {
  const [copied, setCopied] = useState(false);
  const link = () => window.location.origin + window.location.pathname;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link());
      setCopied(true);
    } catch {
      window.prompt(COPY.copy, link());
    }
  };
  const email = () => {
    window.location.href = `mailto:?subject=${encodeURIComponent(COPY.emailSubject)}&body=${encodeURIComponent(`${COPY.emailBody}\n\n${link()}`)}`;
  };

  return (
    <main
      data-desktop-only-notice
      className="public-site grid min-h-dvh place-items-center bg-canvas px-4 py-8 font-sans text-ink-950 antialiased"
      style={{ paddingBottom: "max(2rem, env(safe-area-inset-bottom))" }}
    >
      <section
        role="alertdialog"
        aria-labelledby="desktop-only-title"
        aria-describedby="desktop-only-body"
        className="prs-desktop-only w-full max-w-[560px] overflow-hidden rounded-lg border border-line-200 bg-paper-0 shadow-card"
      >
        <div className="h-1 w-full bg-gold-500" aria-hidden />
        <div className="grid justify-items-center gap-4 px-6 pb-7 pt-6 sm:gap-5 text-center sm:px-10 sm:pb-9">
          <Wordmark className="h-6" />
          <Illustration src={art.url} variant="spot" className="w-[170px] sm:w-[280px]" />
          <p className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.16em] text-gold-500">
            <MonitorSmartphone className="h-4 w-4" aria-hidden />
            {COPY.eyebrow}
          </p>
          <h1 id="desktop-only-title" className="font-serif text-[28px] leading-tight text-ink-950 sm:text-[34px]">
            {COPY.title}
          </h1>
          <div id="desktop-only-body" className="grid gap-3 text-base leading-relaxed text-ink-600">
            <p>{COPY.body}</p>
            <p className="font-medium text-ink-950">{COPY.invitation}</p>
          </div>
          <div className="grid w-full gap-3 sm:grid-cols-2">
            <button type="button" onClick={email} className="btn-primary min-h-12 gap-2 text-sm">
              <Mail className="h-4 w-4" aria-hidden />
              {COPY.email}
            </button>
            <button type="button" onClick={copy} className="btn-secondary min-h-12 gap-2 text-sm">
              {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
              <span aria-live="polite">{copied ? COPY.copied : COPY.copy}</span>
            </button>
          </div>
          {onBypass && (
            <button type="button" onClick={onBypass} className="btn-ghost min-h-11 text-xs text-ink-500">
              {COPY.adminBypass}
            </button>
          )}
        </div>
        <div className="border-t border-line-200 bg-paper-50 px-6 py-3 text-center">
          <OwnershipNotice variant="footer" confidential className="text-[11px]" />
        </div>
      </section>
    </main>
  );
}
