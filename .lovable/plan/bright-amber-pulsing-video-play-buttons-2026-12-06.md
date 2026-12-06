# Bright amber, pulsing video play buttons

## Options considered
1. Edit each play arrow by hand — fast, but new players drift back to the old look.
2. One global CSS rule targeting every play icon — catches things that are not videos (e.g. "Run study" buttons).
3. **Recommended:** one shared "video play" button style used by every video start control. Consistent everywhere, only touches real video starts, and future players get it automatically.

## What users will see
- Every arrow that starts a video (tour players, tour index, walkthroughs, homepage Second Brain, Chamber panels, Vault, library previews, deck modal) turns bright amber orange.
- It pulses gently (soft glowing ring) until that video is first played; after that it stays amber but stops pulsing. Pause icons stay as they are.
- Visitors who prefer reduced motion get a steady amber glow with no pulsing.

## Technical details
- Add `--amber-play` token (~#FF9F1C) to `@theme inline` in `src/styles.css`, plus a `play-cta` utility and `play-pulse` keyframes wrapped in `prefers-reduced-motion: no-preference`.
- New `src/components/media/VideoPlayIcon.tsx` (`pulsing` prop) rendering the lucide `Play` with the amber style.
- Swap the video-start `<Play>` usages in: TourPlayer, PresentToursIndex, AntiguaWalkthrough, HomepageSecondBrain, ChamberPanel, vault.tsx, AssetPreview, DeckModal. Pass `pulsing={!hasPlayedOnce}` from local player state.
- Leave non-video `Play` icons (persona study wizard/sessions/segments, radar strip) unchanged after confirming each one.
- Add an AGENTS.md rule: video start controls use `VideoPlayIcon`.
- Verify in the browser on /present and the homepage.
