import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { lazy, Suspense } from "react";
import { getGateStatus, unlockSite } from "@/lib/site-gate/gate.functions";
import { GateArtwork } from "@/components/site-gate/GateArtwork";
import ogImage from "@/assets/gdpvision-og.jpg";

const loadMarketingHome = () =>
  import("@/components/marketing/MarketingHome").then((m) => ({ default: m.MarketingHome }));
const MarketingHome = lazy(loadMarketingHome);

const SITE_URL = "https://gdpvision.com";
const TITLE = "GDPVision — The Economic Growth & Development Engine";
const DESCRIPTION =
  "Four engines on one trusted foundation: decisions, sector development, foreign investment and economic forecasting — built on the world’s trusted frameworks under government control.";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { gate?: "wrong" } =>
    search["gate"] === "wrong" ? { gate: "wrong" } : {},
  loader: () => getGateStatus(),
  head: () => {
    const absoluteOg = ogImage.startsWith("http") ? ogImage : `${SITE_URL}${ogImage}`;
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESCRIPTION },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESCRIPTION },
        { property: "og:type", content: "website" },
        { property: "og:url", content: SITE_URL + "/" },
        { property: "og:image", content: absoluteOg },
        { name: "twitter:title", content: TITLE },
        { name: "twitter:description", content: DESCRIPTION },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: absoluteOg },
      ],
      links: [{ rel: "canonical", href: SITE_URL + "/" }],
    };
  },
  component: HomeGate,
});

function HomeGate() {
  const { unlocked } = Route.useLoaderData();
  if (!unlocked) return <SiteGate />;
  return (
    <Suspense fallback={<div className="min-h-dvh bg-paper-0" />}>
      <MarketingHome />
    </Suspense>
  );
}

function SiteGate() {
  const router = useRouter();
  const unlock = useServerFn(unlockSite);
  const wrongFromForm = Route.useSearch().gate === "wrong";

  return (
    <GateArtwork
      wrongFromForm={wrongFromForm}
      onUnlock={async (password) => {
        const res = await unlock({ data: { password } });
        return res.ok;
      }}
      onRevealed={async () => {
        // Keep the gate visible until the homepage code is ready to render.
        await loadMarketingHome();
        await router.invalidate();
      }}
    />
  );
}
