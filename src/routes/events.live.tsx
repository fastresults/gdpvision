import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect } from "react";
import { LIVE_EVENT_SITES, resolveLiveSite } from "@/lib/events/live-sites";
import { LiveEventStage } from "@/components/events/LiveEventStage";
import { LiveEventRibbon } from "@/components/events/LiveEventRibbon";

const TITLE = "Live Summits — GDP Events Showcase";
const DESCRIPTION =
  "Browse and preview all nine live GDPVision summit websites in one persistent showcase, from Blue Economy and Health to AI, Energy and Public Works.";

export const Route = createFileRoute("/events/live")({
  validateSearch: (search: Record<string, unknown>): { event?: string } =>
    typeof search["event"] === "string" && search["event"].length > 0
      ? { event: search["event"] }
      : {},
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LiveEventsPage,
});

function LiveEventsPage() {
  const { event } = Route.useSearch();
  const navigate = useNavigate({ from: "/events/live" });
  const activeSite = resolveLiveSite(event);
  const activeIndex = LIVE_EVENT_SITES.findIndex((s) => s.slug === activeSite.slug);

  const selectSite = useCallback(
    (slug: string) => {
      void navigate({ search: { event: slug }, replace: true });
    },
    [navigate],
  );

  const handlePrev = useCallback(() => {
    const prevIndex = (activeIndex - 1 + LIVE_EVENT_SITES.length) % LIVE_EVENT_SITES.length;
    const prev = LIVE_EVENT_SITES[prevIndex];
    if (prev) selectSite(prev.slug);
  }, [activeIndex, selectSite]);

  const handleNext = useCallback(() => {
    const nextIndex = (activeIndex + 1) % LIVE_EVENT_SITES.length;
    const next = LIVE_EVENT_SITES[nextIndex];
    if (next) selectSite(next.slug);
  }, [activeIndex, selectSite]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePrev, handleNext]);

  return (
    <div className="bg-paper-50">
      <h1 className="sr-only">GDP Events — Live Summit Showcase</h1>
      <LiveEventStage site={activeSite} index={activeIndex} total={LIVE_EVENT_SITES.length} />
      <LiveEventRibbon
        sites={LIVE_EVENT_SITES}
        activeSlug={activeSite.slug}
        onSelect={selectSite}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </div>
  );
}