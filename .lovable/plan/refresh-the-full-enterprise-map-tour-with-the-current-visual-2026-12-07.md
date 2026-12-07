# Refresh the Full Enterprise Map tour with the current visuals

## Recommended approach

Re-render the existing tour as a **visual-only refresh**. Do not rewrite the script, regenerate Puck, change the delivery, or redesign the animation. The approved tour already has seven chapters, 63 narration-timed camera beats, seven saved Puck recordings, and a duration of approximately 5 minutes 53 seconds; those remain the creative baseline.

Simply replacing the old background image would leave highlights and camera moves pointing at the old card positions. The reliable approach is to recapture the current map and rebuild its measured geometry while preserving the approved soundtrack and timing.

## What stays unchanged

- The complete script, sources, qualifications, and illustrative-proposal framing.
- All seven Puck audio recordings and the existing word-timing evidence.
- Chapter order, chapter durations, spoken-phrase arrival times, breathing pauses, and the 5-minute-53-second runtime.
- The familiar visual language: smooth one-second glides, steady 25% dimming, gold highlights, animated connection traces, stable reading holds, and zoom capped at 1.15×.
- The existing `present:platform-wiring` tour placement and its current visibility settings.

## Visual rebuild

1. **Capture the current presentation**
   - Film clean Light-mode plates of the current enterprise map and Ministry OS portfolio fan from the shared presentation deck.
   - Wait for the real Antigua Second Brain and every new screenshot to finish loading before capture.
   - Include the current data-store imagery, sovereign record icons, animated-brain presentation, Ten Chambers overview, Minister’s Desk dashboard, Ministry OS tiles, Activation summit imagery, and Channel drafts workspace.
   - Keep browser chrome, local addresses, editing controls, and private records out of the footage.

2. **Remeasure the entire visual world**
   - Reuse the existing stable tour-anchor IDs, but measure every card, Chamber row, Ministry OS tile, label, firewall, and connector again from the live DOM.
   - Recapture the actual SVG connector paths so animated traces follow the revised wiring exactly.
   - Rebuild the map and portfolio-fan coordinate spaces using their new dimensions; do not reuse the old hard-coded canvas bounds.

3. **Reapply the approved motion**
   - Keep each of the 63 beats at its existing spoken arrival time.
   - Recompute each camera frame and spotlight from the new measured rectangles, including combined frames where the narration connects several regions.
   - Replace outdated fixed rectangles with measurements derived from the current anchors, while retaining the established easing, highlight shading, hold durations, and zoom limits.
   - Reuse the saved audio and timing evidence unchanged; no new voice generation is needed.

4. **Review before final rendering**
   - Run the renderer and map regression tests, updating only geometry-specific expectations that legitimately changed.
   - Generate annotated review stills for every camera move and inspect them before rendering.
   - Generate narrated 480p transition previews and inspect encoded before/during/after frames for every glide, especially the taller map, Minister’s Desk, Activation, and communications sequences.
   - Reject missing anchors, clipped highlights, late arrivals, short holds, drifting outlines, unreadable crops, or stale imagery.

5. **Render, register, and verify**
   - Produce a fresh 1920×1080, 24fps H.264 video with the existing narration and music mix, plus a current poster and chapters derived from the encoded result.
   - Upload new assets without deleting the prior recording.
   - Update only the saved `present:platform-wiring` tour row, preserving its script, Puck selection, visibility, and enabled state; read the row back afterward.
   - Verify actual playback in the presentation: open the tour, play it, seek to early/middle/final chapters, confirm the new visuals and unchanged narration, and check expansion, pause/collapse, scroll restoration, and page errors.

## Technical home

Keep the refreshed renderer, live geometry, timing evidence, reviewed plan, chapters, and motion tests together under `docs/tours/enterprise-map-v2`, as the existing reproduction contract requires. Add new media pointers rather than overwriting or deleting older tour assets.

## Result

The audience receives exactly the tour they already respond well to, but every frame now shows the platform as it exists today, with highlights and movement landing on the correct updated elements.
