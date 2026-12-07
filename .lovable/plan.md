# Live Second Brain at the top of the Second Brain card

## What changes for the viewer

In the ecosystem map on all five proposal pages and client links, the Second Brain card stops showing the small static pen-and-hatch drawing beside the title. Instead, the real Antigua & Barbuda Second Brain (the same moving constellation used on the homepage and in the Antigua section of the deck) sits at the top of the card, animating, with the title and description beneath it.

```text
Before                          After
+---------------------------+   +---------------------------+
| [drawing] Second Brain    |   |                           |
|           description     |   |    live, moving brain     |
+---------------------------+   |    (real Antigua shape)   |
                                |                           |
                                | Second Brain              |
                                | description               |
                                +---------------------------+
```

## Recommended approach

Reuse the existing live brain rather than building a look-alike animation, so the card always matches what the platform really shows.

1. Top of the card: the live brain, in its isolated presentation style (transparent, no border, no background glow), sized to the card width.
2. Below it: the existing title and description, unchanged in wording.
3. Display-only inside the card: no sector filter chips, zoom buttons or hover labels, so a click on the brain still selects the card and a double-click still opens its drill-down, exactly as today.
4. The card grows taller to fit the brain; the rows below it, the sovereign firewall outline and the connector lines shift down so spacing stays even, the same way earlier image additions were handled.
5. Motion stops for visitors who ask for reduced motion (already built into the live brain).
6. While the brain data loads, or if it cannot load, the current pen-and-hatch drawing shows in the same spot, so the card is never empty.

## What stays the same

- Only anonymous shape data is shown (sector clusters and counts), never record titles or text, matching the public briefing rule.
- The large live brain in the Antigua section of the deck is untouched.
- Card copy, drill-down content and all other cards are untouched apart from moving down to make room.

## Things to be aware of

- The recorded Full Enterprise Map tour was filmed with the old card, so the video will show the earlier layout until it is re-recorded. Because cards below the brain move, its on-screen highlights are pinned to the recording and are not affected, but the live map and the recording will look slightly different.
- At map scale the brain is small, so it reads as a moving constellation rather than a readable chart; sector names will not be legible there.

## Technical details

- `src/components/country-data/BrainConstellation.tsx`: add an opt-in `compact` prop (default off) that hides the legend chip strip, zoom controls and hover tooltip and sets `pointer-events: none` on the SVG; existing consumers are unaffected.
- `src/components/present/EcosystemMap.tsx`: in the `isBrain` branch, switch to a column layout: a small `EcosystemBrainLive` wrapper on top (query `getCountryBrainShape` for `ATG` with the same query key used in `AntiguaBrainStep.tsx` so the result is shared and cached), then title and subtitle. Fallback to `second-brain-hatch.png` on pending/error. Mount the live brain only when the card is near the viewport to avoid extra animation cost.
- `src/lib/present/platform-wiring.ts`: increase the `brain` group `h`, shift `y` of groups in rows below it, and extend `ECOSYSTEM_VIEWBOX.h`, the firewall rectangle and affected connector anchors by the same delta.
- Keep `data-tour-anchor="wiring-node-brain"` on the card; rerun the platform-wiring and presentation-tour tests and check `/present/1` in the browser at desktop size for overlap, connector alignment and page errors.

## Optional ideas

- Re-record the Full Enterprise Map tour so the video matches the new card.
