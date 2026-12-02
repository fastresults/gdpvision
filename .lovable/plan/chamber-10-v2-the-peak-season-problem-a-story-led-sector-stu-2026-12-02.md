# Chamber 10 v2 — "The Peak Season Problem": a story-led Sector Studio tour

## What went wrong in v1
- 7m13s of continuous, dense narration over eight chapters with no breathing room, so viewers stop listening.
- It reads like a guided tour of the screen, not a story. There is no situation, no people and no tension.
- Camera moves were frequent and close together, so the motion felt busy instead of smooth.

## The story (one real, likely situation)
Antigua & Barbuda goes into the winter peak with arrivals up and new airlift announced. But hotels report staff shortages, and most of the food served to visitors is imported, so a large share of every tourism dollar leaves the country. Cabinet asks: "How do we turn this season's growth into local jobs and local suppliers, with a plan we can prove?"
Before filming, the situation is checked against current news and the country's saved signals. Any figure we can't source gets an on-screen "Illustrative" label.

Characters seen on screen (composite, labelled): a hotel general manager, a farmer co-op lead and the Tourism Permanent Secretary. Each appears once as a short quote card.

## Shape: shorter, with pauses
Target 4–5 minutes (down from 7m13s), in six chapters. Each chapter follows the same rhythm:
1. A short story beat (10–15s) on a calm visual: quote card, engraved illustration or a single big number.
2. GDPVision acts (40–60s): two or three chart moves at most.
3. A breath (2–3s): music up, no narration, a one-line takeaway card.

| # | Chapter | Story beat | What we show |
|---|---|---|---|
| 1 | The moment | Peak season, staff and supply strain | Headline/news card, then the tourism footprint bars |
| 2 | Which sector moves the needle | Cabinet needs to know where to put effort first | Scout shortlist ranking, then Tourism and Agri-linkage scores |
| 3 | The plan | Turn the strain into a delivery plan | Ambition targets, project portfolio, achievement path |
| 4 | Can we trust it? | Finance asks for evidence | Second Brain citations, the open evidence gaps shown honestly, sovereign control |
| 5 | Who delivers | Ministries, hotels and farmers each own a step | Five-step delivery chain, the measurement dashboard, the draft compact |
| 6 | The result | What changes for the country (capability, not a promise) | Council view, the national message, closing engraving |

## Smoothness and sync
- Real word-timed narration (Puck, Bright & energetic, as in v1), with camera moves arriving before the phrase they illustrate.
- At most 3 moves per chapter, with at least a 2.5s hold between glides (up from 1.2s). Zoom capped at 1.1×.
- Clean dissolves between chapters, steady 25% dimming, and a highlight that fades out while the camera moves.
- Visual review of every glide in narrated previews before the full render.

## Keep from v1
Light mode, the rich sector charts and briefing visuals, the draft status and evidence gaps (never implied as approved), the homepage Play tour button and the /present entry.

## Technical details
- New briefing-only pieces in the Sector Studio (`?present=1`): `StoryBeatCard` (quote/headline/big-number card, labelled Illustrative when needed) and a takeaway card. Both are read-only, with `data-tour-anchor` attributes.
- Scout first: read-only `intake_items` P1/P2 for ATG plus a web search for the season, airlift, hospitality staffing and food-import news. Sources go into story.json and `docs/tours/chamber-10-v2.md`. No scans are started.
- Pipeline: reuse the v1 Puck TTS settings (`generationConfig.speechConfig`) and faster-whisper word timing. Update `build_plan.py` with the hold and move limits, and add story-beat and breath segments. Run the renderer tests, `--check-only` and then `--preview` before the final render.
- Upload new assets, update `present:chamber-10` in `card_tours` (keeping the Puck voice and visibility, and the old assets), then verify playback and chapter seeking on the homepage and /present.

## Optional ideas
- A 60-second cut-down "trailer" for each Chamber, using the same story beats.
