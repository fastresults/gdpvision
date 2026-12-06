# Persistent "Back to top" arrow on all Present pages

## Finding
All five proposals (`/present/1`–`/present/5`) and every client link (`/b/<code>`) render the same shared briefing deck. One change there covers all of them — no need to edit five pages separately.

## What the user will see
- A round up-arrow button fixed in the bottom-right corner of every Present page, always visible (white surface, ink arrow, restrained gold ring on focus/hover — matching the briefing style, and deliberately not amber so it isn't mistaken for a video play control).
- Pressing it smoothly scrolls to the very top of the cover (hero) slide and resets the step counter to 01.
- When a tour finishes, the arrow briefly pulses/highlights once to invite the user back up (no pulse for users who prefer reduced motion).
- If a tour is playing in its expanded view, the arrow stays visible above it; pressing it pauses nothing unexpected — the tour collapses as it already does when the user scrolls away.
- Keyboard: reachable by Tab, labelled "Back to top", and the Home key does the same.
- Mobile: smaller, sits clear of the tour player controls.

## Technical details
- New `BackToTopButton` in `src/components/present/`, mounted once inside `PresentDeck` (outside the transformed slide container so `position: fixed` isn't constrained — the issue we hit earlier with the expanded player).
- Uses the existing `scrollToTop()` from `src/lib/utils.ts` plus the deck's step state, so the "01 / NN" counter and active step update correctly.
- Listens for tour completion via the existing `TourPlayer` ended callback / now-playing coordinator to trigger a one-time highlight.
- Styled with `btn-secondary`-style tokens only (paper-0, ink-950, gold-500); `z-50`, safe-area-aware bottom offset.
- Optionally also mount in `BriefingKit` so `/present-antigua` gets it (included unless you'd rather not).
- Verify in the browser on `/present/1`: scroll to a lower slide, finish/seek a tour to its end, press the arrow, confirm it lands at the cover with counter 01 and no page errors; check a mobile viewport.
