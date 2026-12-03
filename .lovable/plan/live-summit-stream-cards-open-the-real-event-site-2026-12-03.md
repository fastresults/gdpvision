# Live summit stream cards open the real event site

## Recommended approach
Turn each card in the "Live summit stream" into a real link to its event website, opened in a new tab. The click also loads that summit in the large preview above it, so the page behind the new tab still matches what the visitor picked.

- Pressing a card opens the event's real address in a new tab:
  - AI → aidiweek.com
  - Blue Economy → blue-economy.gdpvision.com
  - Health → health.gdpvision.com
  - Housing → housing.gdpvision.com
  - GDP Event → gdp-event.gdpvision.com
  - Commerce → commerce.gdpvision.com
  - Energy → energy.gdpvision.com
  - Agriculture → agriculture.gdpvision.com
  - Public Works → cis27.com
- Each card gets a small "opens in new tab" arrow next to its address.
- The hint text changes to "Hover to pause · Click any summit to open its site".
- The Previous and Next arrows still change only the large preview.
- This works the same way in the desktop scrolling row and the mobile swipe row.

## Technical details
- In `src/components/events/LiveEventRibbon.tsx`, change `RibbonCard` from a `<button>` to an `<a href={site.url} target="_blank" rel="noopener noreferrer">`, keep its `onClick={() => onSelect(site.slug)}`, and swap `aria-pressed` for `aria-current` on the active card. Set the aria-label to "Open {title} ({domain}) in a new tab".
- Read addresses from the existing `url` field in `src/lib/events/live-sites.ts`, and check all nine match the list above.
- Check in the browser: clicking a card opens a popup with the right address and updates `?event=`.
