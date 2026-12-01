import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { lazy, Suspense, useState } from "react";
import { getGateStatus, unlockSite } from "@/lib/site-gate/gate.functions";
import ogImage from "@/assets/gdpvision-og.jpg";

const MarketingHome = lazy(() =>
  import("@/components/marketing/MarketingHome").then((m) => ({ default: m.MarketingHome })),
);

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
  const { unlocked: initialUnlocked } = Route.useLoaderData();
  const [unlocked, setUnlocked] = useState(initialUnlocked);
  if (!unlocked && !initialUnlocked) return <SiteGate onUnlocked={() => setUnlocked(true)} />;
  return (
    <Suspense fallback={<div className="min-h-dvh bg-paper-0" />}>
      <div className="animate-in fade-in duration-500 motion-reduce:animate-none">
        <MarketingHome />
      </div>
    </Suspense>
  );
}

function SiteGate({ onUnlocked }: { onUnlocked: () => void }) {
  const router = useRouter();
  const unlock = useServerFn(unlockSite);
  const [value, setValue] = useState("");
  const wrongFromForm = Route.useSearch().gate === "wrong";
  const [error, setError] = useState(wrongFromForm);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await unlock({ data: { password: value } });
    setBusy(false);
    if (res.ok) {
      onUnlocked();
      void router.invalidate();
    } else {
      setError(true);
      setValue("");
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-paper-0 px-4">
      <form
        method="post"
        action="/api/site-unlock"
        onSubmit={onSubmit}
        className="flex w-full max-w-xs flex-col gap-3">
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
          className="rounded-md border border-line-200 bg-paper-0 px-3 py-2 text-ink-900 outline-none focus:border-ink-500"
        />
        {error && (
          <p role="alert" className="text-sm text-signal-negative">
            Incorrect password
          </p>
        )}
        <button type="submit" className="btn-primary" disabled={busy}>
          Enter
        </button>
      </form>
    </main>
  );
}
