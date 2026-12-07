/** Device rule for the proposal decks: they are presented on laptops and desktops only. */
export interface DeviceSignals {
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
  /** `(pointer: coarse) and (hover: none)` — a touch-first device with no mouse or trackpad. */
  touchFirst: boolean;
  /** Shorter side of the physical screen in CSS pixels, so rotating does not change the answer. */
  shortSide: number;
}

const HANDHELD_UA = /Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle|PlayBook|Opera Mini|IEMobile/i;
/** Largest tablets are 1024–1032px on the short side; touch laptops report a mouse or hover. */
const TABLET_SHORT_SIDE_MAX = 1100;

export function isHandheldDevice(s: DeviceSignals): boolean {
  if (HANDHELD_UA.test(s.userAgent)) return true;
  // iPadOS identifies as a Mac; real Macs have no touch points.
  if (s.platform === "MacIntel" && s.maxTouchPoints > 1) return true;
  return s.touchFirst && s.shortSide < TABLET_SHORT_SIDE_MAX;
}

export const DESKTOP_ONLY_COPY = {
  eyebrow: "Made for a larger screen",
  title: "This briefing deserves your full screen.",
  body: "It looks like you’re on a phone or tablet. This presentation brings together national maps, guided tours and live data that need the space of a laptop or desktop to be seen as intended.",
  invitation: "Please open your link again from one of those — it will be ready and waiting for you.",
  email: "Email this link to myself",
  copy: "Copy link",
  copied: "Link copied",
  emailSubject: "GDPVision briefing — open on a laptop or desktop",
  emailBody: "Open this GDPVision briefing on a laptop or desktop computer:",
  adminBypass: "Continue anyway (admin only)",
} as const;
