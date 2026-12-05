# Match hero and top nav to the grey canvas

## Why it looks this way
- The opening section was intentionally styled as a white "bookend" in the earlier gallery-wall redesign, so it differs from the grey sections below.
- The sticky top navigation was never switched: it still uses the white paper colour.

## Changes
1. Opening section of the homepage: switch from white to the same light-grey canvas as other sections. Any content blocks inside that need to stand out keep white card styling.
2. Top navigation bar (all public pages): switch to the grey canvas with a light translucent blur, keeping its thin bottom divider so it stays distinct while scrolling.
3. Leave the dropdown menu panels, mobile menu and footer white as surfaces (cards on the grey), unless you'd like those grey too.
4. Check desktop and mobile for contrast and no layout change.

## Technical details
- `src/components/marketing/MarketingHome.tsx` line 163: `bg-surface` → `bg-canvas`.
- `src/components/marketing/MarketingShell.tsx` line 292: `bg-paper-0/95 … bg-paper-0/80` → `bg-canvas/95 … supports-[backdrop-filter]:bg-canvas/80`.
- Closing `#briefing` section (`bg-surface`) is the other bookend; optionally switch it to `bg-canvas` too for consistency.
