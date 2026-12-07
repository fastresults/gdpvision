# Icon-based growth path: Trust → Growth

Turn the right-hand "From trusted data to national growth" list into a visual, icon-led ascending path, keeping the existing copy word-for-word.

## Arrangement (recommended): ascending icon spine

```text
 (●) Trust        ─ One sourced national record…
  │
 (●) Discipline   ─ Ten Chambers turn that record…
  │
 (●) Investment   ─ Investor-ready evidence…
  │
 (●) Delivery     ─ Decisions land on each Minister's Desk…
  │
 (●) Activation   ─ GDP Events and investor forums…
  │
 (★) Growth       ─ highlighted gold "outcome" tile
```

- Each step gets a round icon medallion on a vertical gold spine that replaces the plain left rule and the tiny arrows.
- Icons: Trust = shield-check, Discipline = scale/compass grid, Investment = landmark/hand-coins, Delivery = route/send, Activation = globe/megaphone, Growth = trending-up.
- Small step number above each title in mono; title larger, body unchanged.
- The spine fills with gold step by step as the section scrolls into view; the final Growth step sits in a white card with a gold ring as the payoff.
- Subtle hover: medallion lifts and the connecting segment brightens. All motion off for reduced-motion users.
- Mobile keeps the same vertical spine, just tighter.

Alternatives considered: a 3×2 icon grid (prettier but loses the "one leads to the next" story) and a horizontal chevron ribbon (too cramped for the longer sentences). The spine keeps the cause-and-effect reading.

## Technical details
- Add an `icon` key to each item in `GDP_GROWTH_PATH_BULLETS` (`src/lib/present/platform-wiring.ts`); strip the "1." prefix from titles and render numbers from index.
- Rewrite the list block around line 620 of `PlatformWiringStep.tsx` using lucide icons, semantic tokens only (gold-500, ink, paper, line), and an IntersectionObserver for the spine fill, with `motion-reduce` fallbacks.
- Applies to all five proposals and client links automatically (shared deck).
