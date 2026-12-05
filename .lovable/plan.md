# Minister's Desk tour — rebuild for smooth, screen-synced motion

## What is wrong with the current video (confirmed from its build files)
- It is five separate still screenshots stitched together. Moving from the top of the desk to "My numbers" and then to "Tools" is a hard cut between two scroll positions, so the page jumps instead of travelling.
- Each 15–20 second narration clip has only one or two camera moves, so the picture sits still while the narrator talks about things that are not highlighted.
- Move timings were estimated, not taken from the spoken words (no word-timing record exists), so highlights land early or late.
- Incoming and Outgoing zoom to 1.12 on tall panels, so the move in and out of each scene feels like a lurch.

## Approach
1. **One continuous page, not five pictures.** Capture the whole desk as one tall 1920-wide image with every panel's position measured on it. The camera then glides down the page between sections, so the viewer always sees where they are going.
2. **Rewrite the script into short phrases tied to what is on screen.** Same five-beat story (the morning, the stakes, Incoming, Outgoing, My numbers + Comms + Ask bar, the result), split into 12–16 short phrases. Each phrase names one visible thing: the signature count, the at-risk pledge, the tourism stress test (labelled illustrative), the CBI campaign, the 26 drafts, a KPI tile, the Comms queue, the Ask bar. Every number spoken must be on screen at that moment. Short silent pauses between sections.
3. **Re-check live data first.** Re-read the desk's saved rows so counts in the narration match today's screen; drop anything now empty.
4. **Voice again with Puck**, one clip per phrase, then measure actual word timings and save them as evidence.
5. **Motion rules**: one-second eased glide that arrives just before the phrase names the item, at least 1.2 seconds still afterwards, zoom capped at 1.08 (1.0 for wide panels), steady 25% dimming outside the highlight, soft outline that fades during travel. No hard cuts anywhere except the start and end.
6. **Review before final render**: still at every arrival and mid-glide, plus a short low-resolution preview of every transition, which I watch frame by frame for jumps or drift.
7. **Render, publish to the slide, verify**: 1080p, same chapters layout (5 chapters from real timings), replace the video on `/present#minister-desk`, play it there and seek through chapters.

## Technical details
- Capture: Playwright full-page screenshot of `/console/ATG/office/finance-corporate-governance-ppp?present=1` at 1920 width, light mode, QA dock hidden; anchors measured in page coordinates (`desk-topbar` … `desk-tools`, plus finer anchors added for individual items: signature count, each Incoming row, lead campaign, drafts count, one KPI tile, Ask bar).
- Renderer: extend `render_synced_tour.py` so the camera viewport travels over the tall canvas (y offset eased together with the highlight rectangle) instead of switching images per segment.
- Timing: faster-whisper word timestamps into `timing-evidence.json`; beat `at` = spoken word time minus ~0.3s arrival lead.
- Output: new asset pointers (old ones kept), update `card_tours` row `present:minister-desk` (video, poster, duration, chapters, script) keeping Puck voice settings.
- Cost: roughly 14 short Puck clips, music bed reused.
