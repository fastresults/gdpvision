import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { resolveLiveSite } from "@/lib/events/live-sites";

const TITLE = "Live Summits — GDP Events";
const DESCRIPTION = "Preview live GDPVision summit websites.";

export const Route = createFileRoute("/events_/live")({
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
  const site = resolveLiveSite(event);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [site.slug]);

  return (
    <MarketingShell hideFooter>
      <div className="relative h-full w-full bg-paper-50">
        <h1 className="sr-only">{site.title}</h1>
        <iframe
          key={site.slug}
          src={site.url}
          title={site.title}
          className="block h-full w-full border-0 bg-paper-0"
          allow="fullscreen; autoplay; clipboard-write"
          referrerPolicy="no-referrer-when-downgrade"
          onError={() => setFailed(true)}
        />
        {failed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-paper-0 px-6 text-center">
            <p className="font-serif text-[22px] text-ink-950">{site.title}</p>
            <a
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex items-center gap-2"
            >
              Open site <ExternalLink size={14} aria-hidden />
            </a>
          </div>
        )}
      </div>
    </MarketingShell>
  );
}