# Play tour opens and closes outside the Chamber card

## What changes
On the homepage, pressing "Play tour" on any of the ten Chamber cards opens the tour in a full-screen window over the whole page (dimmed backdrop, centred player), not inside the card. Closing (×, Esc, clicking the backdrop, or the tour ending) returns the visitor to the same card, with the card left exactly as it was.

## Why it happens now
The tour window is drawn inside each card. The card's hover/entrance effects create their own layer, so the "full-screen" window is trapped within the card's box.

## Approach (recommended)
Render the tour window at the page level instead of inside the card, so no card styling can clip or shift it.

## Technical details
- `src/components/marketing/ChamberPanel.tsx`: wrap the existing `tourOpen` dialog in `createPortal(..., document.body)` (client-only guard for SSR). Keep the current header, close button, Esc handler and `TourPlayer`.
- Lock page scroll while open; return focus to the card's "Play tour" button on close; pause the tour on close (existing now-playing coordinator).
- No change to cards, buttons, copy or `/present`.
- Verify in the browser: open from Chamber 01 and 06, confirm the window covers the viewport, close via ×/Esc/backdrop, no page errors.
