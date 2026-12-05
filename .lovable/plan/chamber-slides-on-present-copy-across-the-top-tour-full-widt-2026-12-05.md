# Chamber slides on /present: copy across the top, tour full width below

## What changes
On every Chamber slide (01–10) the left text column becomes a horizontal band across the top of the slide, and the tour sits directly underneath it at full column width.

```text
| Chamber 02 of 10 · glyph                                         |
| Ministry Growth & Delivery     | Give every minister a clear role... |
|  (title, left)                 | Purpose sentence (right)           |
|------------------------------------------------------------------|
|                 TOUR (full width, 16:9)                          |
```

- Top band: chamber label and title on the left; italic outcome and purpose on the right, in two columns on desktop, stacked on mobile. Title shrinks slightly so the band stays short.
- Tour: spans the full content width under the band, sized so band + tour fit one screen on a typical laptop (tour height capped to the remaining viewport, keeping 16:9).
- The existing "wide" toggle keeps working: it hides the band and lets the tour fill the slide.
- The vertical black rule on the left edge is kept as the slide's left margin marker.
- Mobile stays as today (already stacked).

## Technical details
- `ChamberStep` in `src/components/present/PresentDeck.tsx`: replace `lg:grid-cols-2` grid with a single-column flex layout; header becomes `grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-end gap-6` with `lg:px-24` padding matching the tour.
- Tour wrapper: `w-full lg:px-24` with `max-h-[calc(100dvh-<band>)]` via aspect-video + max-width derived from height so it never overflows the snap slide.
- Verify at 1399×881 and 390×844 on Chamber 01 and 10: no overflow, band + tour visible without scrolling, wide toggle still works.
