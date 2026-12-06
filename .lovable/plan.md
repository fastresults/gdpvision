# Fix "This page didn't load" on /present/1

## What happened
The preview's error log at 21:04 shows `TypeError: Component is not a function` thrown inside a live-update patch (hot update #66) at the app's top-level layout. That patch was pushed into the open preview tab right after the last change edited the top-level layout file (the single-active-audio guard). The open tab mixed old and new code, the top-level layout's error screen itself crashed, and the generic "This page didn't load" screen appeared.

A fresh load of `/present/1` in a clean browser just now returned normally with no page errors, which points to a stale tab rather than broken code. This is not yet confirmed for a signed-in session.

## Steps
1. Quick fix for you: hard-refresh the preview (Cmd+Shift+R). That usually clears it immediately.
2. Verify signed in: open `/present/1`, `/present/2` and `/b/<token>` as a super-admin in a fresh browser and confirm the deck renders with no page errors, and that starting two tours still leaves only one playing.
3. If the error comes back on a fresh load, find the actual cause: check the top-level layout's `errorComponent` / `notFoundComponent` and the `installMediaPlayGuard` import in `__root.tsx` for an undefined or wrongly-exported component, fix the export, and check again.
4. Hardening (small): make the top-level error screen a plain self-contained component with no lazy or imported parts, so if a render fails it shows the real error message rather than crashing itself.

## Technical details
- Evidence: `/tmp/observability/console-logs.log` (stack at `ErrorComponent` in `hmr_patch_66.js`, "Error in route match: __root__/"); no build errors were logged.
- No database or security changes.
