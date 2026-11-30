import { createFileRoute } from "@tanstack/react-router";

import { AntiguaDeck } from "@/components/present/AntiguaDeck";

const SITE_URL = "https://gdpvision.com";
const TITLE = "GDPVision — Briefing for the Government of Antigua and Barbuda";
const DESCRIPTION =
  "A twelve-step government briefing on GDPVision for Antigua and Barbuda: where the country stands, what a prepared government can do, and GDPVision as a standard, an instrument and a channel.";

export const Route = createFileRoute("/present-antigua")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: `${SITE_URL}/present-antigua` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/present-antigua` }],
  }),
  component: AntiguaDeck,
});
