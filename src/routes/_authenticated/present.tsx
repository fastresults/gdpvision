import { createFileRoute, redirect } from "@tanstack/react-router";

import { PresentDeck } from "@/components/present/PresentDeck";
import { getMyCountryStatus } from "@/lib/country-admin.functions";

const SITE_URL = "https://gdpvision.com";
const TITLE = "GDPVision — The Economic Growth & Development Engine";
const DESCRIPTION =
  "Live briefing on GDPVision, the Economic Growth & Development Engine: trusted data aligned with global agencies, four working engines, ten Chambers, and sector investment summits.";
const VIEWER_ORIGINS = [
  "https://atg.gdpvision.com",
  "https://gdp-event.gdpvision.com",
  "https://blue-economy.gdpvision.com",
  "https://cadis.gdpvision.com",
  "https://housing.gdpvision.com",
  "https://agriculture.gdpvision.com",
  "https://caribbeaninvestmentsummit.com",
  "https://energy.gdpvision.com",
  "https://public-works.gdpvision.com",
  "https://commerce.gdpvision.com",
  "https://health.gdpvision.com",
];

export const Route = createFileRoute("/_authenticated/present")({
  beforeLoad: async ({ context }) => {
    const status = await context.queryClient.ensureQueryData({
      queryKey: ["my-country-status"],
      queryFn: () => getMyCountryStatus(),
    });
    if (!status.isGlobalAdmin) {
      throw redirect({ to: "/home" });
    }
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: `${SITE_URL}/present` },
    ],
    links: [
      { rel: "canonical", href: `${SITE_URL}/present` },
      ...VIEWER_ORIGINS.map((href) => ({
        rel: "preconnect",
        href,
        crossOrigin: "anonymous" as const,
      })),
    ],
  }),
  component: PresentDeck,
});