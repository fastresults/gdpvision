# Minister's Desk tour: find why it doesn't play for you, then fix it

## What I checked
- The video file, the poster and the saved tour record are all there. The record is marked ready and switched on, with the same setup as the Chamber 10 tour, which plays.
- The slide on /present points to that saved tour.
- Your preview logs show no errors.

## Most likely cause (to confirm first)
The tour was added in the editor preview. Your live site (gdpvision.com) only gets it after the next publish, so the slide and video won't show there until then.

## Steps
1. Open /present#minister-desk in the preview and on gdpvision.com. On each one, check that the slide appears, the video loads, it plays and grows larger, and the chapters jump to the right place.
2. If it only fails on the live site, ask you to publish, then check gdpvision.com again.
3. If it fails in the preview too, read the page and video errors on that screen and fix what they show. For example, re-link the video if it won't load, or fix the player if it won't start. Then check again in the browser.
4. Tell you exactly what was wrong and what you'll see now.

## Technical details
- The slide reads `card_tours` row `present:minister-desk` through `TourPlayer` (cardKey prop). The asset is `/__l5e/assets-v1/2dd01610-…/minister_desk_tour_1080.mp4`.
- Check with Playwright: video `src`, `readyState`, play → expanded size, seek to 49s, no page errors. Run it on both the preview and the published URL.
