export type LiveSiteColour = "sea" | "coral" | "mango" | "palm" | "night";

export type LiveSiteIcon =
  | "waves"
  | "heart"
  | "home"
  | "globe"
  | "briefcase"
  | "zap"
  | "cpu"
  | "sprout"
  | "landmark";

export interface LiveEventSite {
  slug: string;
  title: string;
  domain: string;
  url: string;
  colour: LiveSiteColour;
  icon: LiveSiteIcon;
}

export const LIVE_EVENT_SITES: readonly LiveEventSite[] = [
  { slug: "blue-economy", title: "Blue Economy", domain: "blue-economy.gdpvision.com", url: "https://blue-economy.gdpvision.com", colour: "sea", icon: "waves" },
  { slug: "health", title: "Health", domain: "health.gdpvision.com", url: "https://health.gdpvision.com", colour: "coral", icon: "heart" },
  { slug: "housing", title: "Housing", domain: "housing.gdpvision.com", url: "https://housing.gdpvision.com", colour: "mango", icon: "home" },
  { slug: "gdp-event", title: "GDP Event", domain: "gdp-event.gdpvision.com", url: "https://gdp-event.gdpvision.com", colour: "night", icon: "globe" },
  { slug: "commerce", title: "Commerce", domain: "commerce.gdpvision.com", url: "https://commerce.gdpvision.com", colour: "palm", icon: "briefcase" },
  { slug: "energy", title: "Energy", domain: "energy.gdpvision.com", url: "https://energy.gdpvision.com", colour: "mango", icon: "zap" },
  { slug: "ai", title: "AI", domain: "aidiweek.com", url: "https://aidiweek.com", colour: "sea", icon: "cpu" },
  { slug: "agriculture", title: "Agriculture", domain: "agriculture.gdpvision.com", url: "https://agriculture.gdpvision.com", colour: "palm", icon: "sprout" },
  { slug: "public-works", title: "Public Works", domain: "public-works.gdpvision.com", url: "https://public-works.gdpvision.com", colour: "coral", icon: "landmark" },
] as const;

export const DEFAULT_LIVE_SITE: LiveEventSite = LIVE_EVENT_SITES[0]!;

export function resolveLiveSite(slug: string | undefined): LiveEventSite {
  if (!slug) return DEFAULT_LIVE_SITE;
  return LIVE_EVENT_SITES.find((s) => s.slug === slug) ?? DEFAULT_LIVE_SITE;
}

export const LIVE_COLOUR_BG: Record<LiveSiteColour, string> = {
  sea: "bg-paper-100",
  coral: "bg-paper-100",
  mango: "bg-paper-100",
  palm: "bg-paper-100",
  night: "bg-ink-950",
};

export const LIVE_COLOUR_TEXT: Record<LiveSiteColour, string> = {
  sea: "text-ink-950",
  coral: "text-ink-950",
  mango: "text-ink-950",
  palm: "text-ink-950",
  night: "text-paper-0",
};