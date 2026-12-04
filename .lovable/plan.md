# GDP Events nav panel: thumbnail strip that opens a site in the Live Summits preview

## Recommended approach
When someone opens the GDP Events menu in the top bar, it shows a single row of thumbnails, one for each of the nine live summit sites. Left and right arrows scroll the row. Clicking a thumbnail closes the menu and opens Live Summits (`/events/live?event=<slug>`), where that site is already loaded in the large preview at the top of the page. If the visitor is already on Live Summits, the preview switches straight to the new site without reloading the page.

Why this way: the large preview already lives on Live Summits, so it is not duplicated inside the menu. The web address remembers which site is showing, so the link can be shared. The menu stays light because it uses still images instead of nine live sites.

```text
┌ GDP EVENTS ────────────────────────────────────────────────┐
│ Intro line                                    View all →   │
│  ‹  [thumb][thumb][thumb][thumb][thumb][thumb]…  ›         │
│      Blue Economy  Health  Housing  …  (domain below)       │
└────────────────────────────────────────────────────────────┘
          click thumb → /events/live?event=health → site in preview
```

## What changes
- The GDP Events menu shows the thumbnail strip in place of the usual link columns. A short "All events · Host an event · Live Summits" link line stays underneath, so no existing destination is lost.
- Each thumbnail has a still image of the site, its title and its domain, plus a gold outline on the site currently showing.
- The arrows move the row one page at a time and fade out at either end. The row also scrolls by trackpad, by swipe and with the keyboard, and the arrow keys work inside it.
- On phones, the menu shows the same strip as a swipeable row.

## Thumbnails
We take one screenshot of each of the nine sites at 1280×800, convert it to a small image and store it with the app's images. This loads quickly, always looks the same and needs no live service. If a picture is missing, the thumbnail falls back to the event's current colour-and-icon tile.

## Technical details
- `navigation.ts`: add a `layout: "thumbnails"` flag to the events group.
- New `src/components/events/EventThumbStrip.tsx`: a scroll-snap row with `scrollBy` arrows, hidden at the edges using an IntersectionObserver, plus `role="list"` and labels for screen readers. It reads `LIVE_EVENT_SITES`.
- `live-sites.ts`: add an optional `thumb` field pointing to the `.asset.json` file for each site.
- `MarketingShell.tsx`: for the events group, render the strip in place of the links grid. Clicking a thumbnail runs `navigate({ to: "/events/live", search: { event } })` and closes the menu.
- Reduced motion: use instant scrolling and no fades.

## Optional ideas
- Show live mini-iframes on hover. This is heavier and some sites may block embedding.
