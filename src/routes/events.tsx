import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Wordmark } from "@/components/marketing/Wordmark";
import { scrollToTop } from "@/lib/utils";

export const Route = createFileRoute("/events")({
  component: EventsLayout,
});

const LINKS = [
  { to: "/events/live", hash: undefined, label: "Live summits" },
  { to: "/events", hash: undefined, label: "Upcoming" },
  { to: "/events", hash: "past", label: "Past & recordings" },
  { to: "/events/host", hash: undefined, label: "Host an event" },
] as const;

function EventsLayout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="public-site min-h-dvh overflow-x-clip bg-canvas text-ink-950 antialiased">
      <a href="#ev-main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-ink-950 focus:px-4 focus:py-2 focus:text-paper-0">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line-200 bg-canvas/95 backdrop-blur supports-[backdrop-filter]:bg-canvas/80">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-5 py-3.5 md:px-8">
          <div className="flex items-center gap-3.5">
            <Link to="/" onClick={() => scrollToTop()} aria-label="GDPVision home" className="hidden sm:block">
              <Wordmark className="h-7" />
            </Link>
            <span aria-hidden className="hidden h-5 w-px bg-line-200 sm:block" />
            <Link to="/events" className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-700 hover:text-ink-950">
              GDP Events
            </Link>
          </div>
          <nav aria-label="Events" className="hidden items-center gap-6 md:flex">
            {LINKS.map((l) => (
              <Link key={l.label} to={l.to} hash={l.hash} className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-600 transition-colors hover:text-ink-950">
                {l.label}
              </Link>
            ))}
            <Link to="/events" hash="upcoming" className="btn-primary !py-2">
              Register
            </Link>
          </nav>
          <button
            type="button"
            className="md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        {open && (
          <nav aria-label="Events" className="border-t border-line-200 bg-paper-0 px-5 pb-5 md:hidden">
            {LINKS.map((l) => (
              <Link key={l.label} to={l.to} hash={l.hash} onClick={() => setOpen(false)} className="block border-b border-line-100 py-3 font-serif text-[20px] text-ink-950">
                {l.label}
              </Link>
            ))}
            <Link to="/" onClick={() => setOpen(false)} className="mt-3 block font-mono text-[11px] uppercase tracking-[0.14em] text-ink-600 underline">
              Back to GDPVision
            </Link>
          </nav>
        )}
      </header>
      <main id="ev-main">
        <Outlet />
      </main>
      <footer className="border-t border-line-200 bg-surface text-ink-950">
        <div className="mx-auto grid max-w-[1400px] gap-8 px-5 py-14 md:grid-cols-[2fr_1fr_1fr] md:px-8">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold-500">GDP Events</div>
            <div className="mt-2 font-serif text-[36px] leading-tight md:text-[48px]">See you there.</div>
            <p className="mt-4 max-w-md text-[14px] text-ink-700">
              GDP Events bring governments, investors and citizens together to test national decisions in the open.
            </p>
          </div>
          <ul className="space-y-3 font-mono text-[11px] uppercase tracking-[0.14em]">
            {LINKS.map((l) => (
              <li key={l.label}>
                <Link to={l.to} hash={l.hash} className="text-ink-700 transition-colors hover:text-gold-500">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="space-y-3 font-mono text-[11px] uppercase tracking-[0.14em]">
            <li><Link to="/" className="text-ink-700 transition-colors hover:text-gold-500">GDPVision home</Link></li>
            <li><Link to="/record" className="text-ink-700 transition-colors hover:text-gold-500">The National Record</Link></li>
            <li><Link to="/business-case" className="text-ink-700 transition-colors hover:text-gold-500">The business case</Link></li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
