# GDP Events — Live Summit Showcase

## Goal
A full-screen "living window" at `/events/live`: the GDP Events top nav stays on top, a large live preview of the selected summit's real website fills the stage, and a persistent scroller of all nine summits runs beneath it. One click loads a different summit — no page change.

## Event list (title matched to address)
| Title | Site |
|---|---|
| Blue Economy | blue-economy.gdpvision.com |
| Health | health.gdpvision.com |
| Housing | housing.gdpvision.com |
| GDP Event | gdp-event.gdpvision.com |
| Commerce | commerce.gdpvision.com |
| Energy | energy.gdpvision.com |
| AI | aidiweek.com |
| Agriculture | agriculture.gdpvision.com |
| Public Works | cis27.com (matched by elimination — CIS '27 Infrastructure) |

All nine sites were checked: each loads and none blocks being shown inside another page, so true live previews are possible.

## Layout
```text
┌──────────────── GDP Events top nav (existing) ────────────────┐
│  Now showing: HEALTH · health.gdpvision.com   [Open site ↗]   │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │                                                           │ │
│ │        LIVE scrollable website (browser-style frame)      │ │
│ │                                                           │ │
│ └───────────────────────────────────────────────────────────┘ │
│ ◀ [Blue Econ][Health●][Housing][GDP][Commerce][Energy][AI]… ▶ │
└───────────────────────────────────────────────────────────────┘
```

## Experience
- Stage: a framed "browser" window with a slim address bar, sector colour accent, loading shimmer, and an Open in new tab button. Visitors can scroll the real site inside it.
- Scroller ribbon: always visible, gently drifting; pauses on hover/focus; arrow keys and Prev/Next move between summits. Each card shows sector icon, title, domain and a small live thumbnail (scaled-down preview, loaded lazily).
- Selecting a card cross-fades the stage to that site; the choice is kept in the address (`?event=health`) so links can be shared.
- Fallback: if a site fails to load within a few seconds, show its card artwork with "Open site ↗".
- Respects reduced motion (no drift, instant switches). On phones the stage becomes full-width and the ribbon a swipeable row.

## Navigation
Add "Live summits" as the first item in the GDP Events menu, plus a "View live" button on `/events`.

## Technical details
- New `src/lib/events/live-sites.ts` (static list: slug, title, url, sector colour token, icon).
- New route `src/routes/events.live.tsx` inside the existing `.theme-events` shell, `ev-*` tokens only, `btn-*` buttons.
- Components: `LiveEventStage` (sandboxed iframe: `allow-scripts allow-same-origin allow-popups allow-forms`, `loading` state, timeout fallback) and `LiveEventRibbon` (CSS marquee reused from the existing events marquee pause logic).
- Thumbnails: iframes rendered at 1280px and CSS-scaled ~0.18, mounted only when near view; only the active stage iframe is interactive.
- Update `NAV_GROUPS` in `navigation.ts`; run `bun run headers && bun run map`.
- Verify in browser: switching all nine, URL param, hover pause, mobile layout, no horizontal page scroll.

## Optional ideas
- Store the list in the existing events database so admins can add sites from `/events-admin`.
