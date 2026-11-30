# Fix the homepage password screen

## What I tested this turn (no guessing)

I ran a real browser against both the preview and the live site, typed the password and pressed Enter.

**Preview: the password screen is a dead page.**
- The screen's interactive code never loads. Another page in the app (the single op-ed article page) has a build error, and it stops the whole app's interactive code from building.
- So pressing Enter never sends the password to the server. The browser just reloads the same white page. This matches what you see: "nothing happens."
- Changing the password could never have fixed this, because the password is never checked.

**Live site (gdpvision.com): it is still checking the old password.**
- When I entered `4646`, the server answered "wrong password". When I entered `1234`, the site unlocked straight away and showed the full homepage.
- The live site is still running the last published version, which uses the old password. The new password only takes effect after the next publish.

## Fix

1. Fix the op-ed article page's build error. The page uses one "not available" screen for two different jobs: page not found, and page error. I'll give each job its own small screen so the app's interactive code builds again. The article page will look and behave the same.
2. Make the password form work even if the interactive code fails to load. Pressing Enter will send the password straight to the server, which checks it, unlocks the session and opens the homepage. A future build problem elsewhere can then never lock people out again.
3. Test it in a real browser on the preview:
   - a wrong password shows "Incorrect password"
   - `4646` turns the white screen into the full homepage
   - a refresh stays unlocked
   - a new browser session asks for the password again
   I'll also test with the interactive code switched off, to prove step 2 works.
4. You publish. I then repeat the same browser test on gdpvision.com with `4646` and confirm `1234` no longer works.

## Technical details

- Root cause in the dev server log: `parse error in src/routes/op-eds.$slug.tsx: Export 'SplitErrorComponent' / 'SplitNotFoundComponent' is not defined`. The route-splitting transform fails because `notFoundComponent` and `errorComponent` both point at the same `OpEdNotFound` function. Fix: add separate `OpEdNotFoundView` and `OpEdErrorView` functions (they can share an inner presentational component). No other route reuses one component for both roles (checked with rg).
- Before the fix, the client logs `[oj] build error` and submit sends only `GET /?`, with no `POST /_serverFn`.
- Live check: `POST /_serverFn` (unlockSite) returned `ok:false` for `4646` and `ok:true` plus a `gdpv-home-gate` cookie for `1234`. The published build still has the earlier `SITE_PASSWORD`.
- No-JS fallback: the form gets `method="post"` and `action="/api/site-unlock"`. A new server route reads the form body, runs the existing `passwordMatches`, updates the same `useSession` (same name and cookie config), then replies 303 to `/` on success or `/?gate=wrong` on failure. `SiteGate` reads `gate=wrong` to show the error. The JS path (`unlockSite`) stays as it is.
- Add a small test for the fallback route's accept/reject rule beside `password.test.ts`. Record the "gate must work without client JS" rule in AGENTS.md.
