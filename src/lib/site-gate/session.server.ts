// Shared by the unlockSite server fn and the /api/site-unlock form fallback,
// so both read and write the very same session cookie.
export type GateSession = { unlocked?: boolean };

export function gateSessionConfig() {
  return {
    password: process.env["SESSION_SECRET"]!,
    name: "gdpv-home-gate",
    // No maxAge: browser-session cookie, so each new visit is locked again.
    // sameSite: "none" + secure allows the session cookie inside the preview iframe as well as the live site.
    cookie: { httpOnly: true, secure: true, sameSite: "none" as const, path: "/" },
  };
}
