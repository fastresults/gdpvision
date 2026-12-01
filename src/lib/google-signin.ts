import { oauthReturnPath } from "@/lib/oauth-return-path";

/**
 * Full same-origin public URL Google returns to after sign-in on /auth.
 *
 * The OAuth hand-off navigates the browser away before the session can be
 * written, so the target must be a public route — never a protected page such
 * as /home or /admin. The intended destination travels in `next` and is applied
 * only once /auth confirms a session exists.
 */
export function googleAuthRedirectUrl(origin: string, next?: string | null): string {
  const url = new URL("/auth", origin);
  const path = oauthReturnPath(next);
  if (path !== "/") url.searchParams.set("next", path);
  return url.toString();
}
