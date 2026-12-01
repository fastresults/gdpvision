import { createFileRoute } from "@tanstack/react-router";

import { Present2Deck } from "@/components/present2/Present2Deck";

const SITE_URL = "https://gdpvision.com";
const TITLE = "GDPVision — The Caribbean Growth Briefing";
const DESCRIPTION =
  "An economist-led briefing on GDPVision: Second Brain 2.0, sector shock forecasting, foreign direct investment packaging, institutional loan readiness, and national communications for Caribbean states.";

export const Route = createFileRoute("/present2")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: `${SITE_URL}/present2` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/present2` }],
  }),
  component: Present2Deck,
});