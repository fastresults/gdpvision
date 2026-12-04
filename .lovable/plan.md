# GDP Events: thumbnail → iframe, nothing else

## The flow
```text
Top nav "GDP Events" → drop panel (thumbnail strip, ◀ ▶)
        → click thumbnail → page below the nav = full-height iframe of that event
        → move back up, pick another thumbnail → iframe swaps
```
No intro copy, no "View all / All summits / Host an event / Live Summits" links, no extra page chrome.

## Changes
1. **Drop panel** (desktop and mobile menu): keep only the scrollable thumbnail strip with left/right arrows and the active highlight. Remove the intro line, "View all", and the footer link row.
2. **Event viewer page** (`/events/live?event=…`, the one place the click goes): strip it to a single iframe filling the screen under the top nav. Remove the stage header, captions, counters, bottom ribbon, prev/next buttons and keyboard arrows. Keep a tiny fallback only if a site refuses to load inside a frame ("Open site" link), since some sites block embedding.
3. **Selecting a thumbnail**: closes the panel and loads the event in the iframe; on the viewer page it just swaps the iframe source (no full reload, no new history clutter).
4. Visiting the viewer with no event chosen loads the first summit.

## Left untouched
Other `/events` pages (listing, series, detail, Host) and Events Admin stay as they are, but are no longer reachable from this drop panel. Tell me if you want them removed from the site entirely.

## Technical details
- `MarketingShell.tsx`: thumbnails layout branch renders only `<EventThumbStrip>`; same for mobile `compact` branch.
- `events.live.tsx`: render `<iframe src={site.url} className="h-[calc(100dvh-var(--nav-h))] w-full">`; drop `LiveEventStage`/`LiveEventRibbon` usage and key handler.
- Verify in browser: open panel, arrow-scroll, click thumbnail, iframe src matches, click another, src swaps.
