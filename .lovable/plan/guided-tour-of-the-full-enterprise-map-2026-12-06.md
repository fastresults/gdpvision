# Guided tour of the full enterprise map

## Goal
A narrated, step-by-step walkthrough of the full ecosystem map on "How the platform is wired", in the same Puck voice, five-beat story and calm pacing as the other briefing tours. By the end, a viewer is clear that GDPVision gives a government everything it needs to run a first-class, tier-one national administration: data, judgement, decisions, delivery, investment and communication, all wired to one sovereign record.

## What the viewer will see
A "Guided tour · The whole platform, step by step" player on the slide, under the map (same pattern as the Second Brain slide: plays expanded, shrinks on pause). It is also added to the Guided Tours Index as a same-page jump.

## Story (about 3 to 3.5 minutes, nine chapters, breathing pauses between each)
1. The moment: a government juggling scattered spreadsheets, late reports and disconnected ministries, while investors and citizens wait. Before vs with: weeks of chasing figures vs one living national record.
2. National and local data flow in: official statistics, global measuring bodies, ministry records. Highlights the two data cards and their inbound lines.
3. The Second Brain: Second Brain 2.0, sovereign control behind the government firewall, traceable sources. Highlights the Brain card and firewall boundary.
4. The Ten Chambers: walks the list 01 to 10 in plain words (economy, scenarios, FDI, Cabinet, delivery), live scenario modelling. Highlights the Chambers card.
5. The Minister's Desk: one screen for incoming, outgoing, numbers, diary and approvals. Speaks to Cabinet, Finance and line ministries.
6. Ministry OS for every portfolio: the ten real Antigua portfolios and their Ministry OS systems, six shared workspaces, wired into e-government for citizen services. Highlights the portfolio fan and E-government card.
7. Activation and FDI: events prepared by the Chambers, local, regional (9 live summits) and global reach; leads and pledges flow back. Highlights the Activation card and reach panel.
8. Effective communications and the feedback loop: press office and investor messaging; results return to the Brain so the country learns continuously.
9. The result: the full map in one frame. Everything a first-class national government needs, connected as one system. Framed as capability, never guaranteed growth.

Every spoken count (10 Chambers, 10 portfolios, 9 summits, 6 workspaces) matches what the map actually shows; nothing invented, no minister names (public page).

## Production steps
1. Scout: read current counts the map renders (ministries, event series, chambers) and the latest P1/P2 Antigua signals to pick the opening moment; record sources in the script.
2. Draft script and pass the script checklist (five-beat arc, one before/with contrast per chapter, multi-role audience, no banned words or growth guarantees).
3. Add `data-tour-anchor` ids to each map card, the firewall boundary, the portfolio fan, the reach panel and a combined full-map anchor.
4. Capture 1920x1080 light-mode `?present=1` frames, verify every anchor is measured and visible; use the in-map highlight state so the relevant connector lines glow for each chapter.
5. Voice each chapter with Puck, take word timings, build the camera plan (zoom 1.0 for the full map, max 1.15 on cards, holds of at least 1.2s).
6. Review stills and 480p previews of every transition, then render the 1080p MP4, poster and chapter list.
7. Upload, register as `present:platform-wiring` in the tour catalogue and the tours table, add the player under the map and the index link.
8. Verify in the browser: play expands, chapter seek works, pause shrinks, no page errors.

## Technical details
- Files: `src/components/present/EcosystemMap.tsx` (anchors), `PlatformWiringStep.tsx` (TourPlayer + onPlaybackChange), `src/lib/present-tours.ts` (catalogue entry), Guided Tours Index in `PresentDeck.tsx`, test expectation in the present-tours test, `src/components/present/AGENTS.md` note.
- Assets as `.asset.json` pointers under `src/assets/tours/`.
- Existing on-map "Walk me through it" (7 steps) stays; its step captions are aligned with the narration chapters so both tell the same story.

## Optional ideas
- Sync the on-map "Walk me through it" highlights to the video so the live map lights up as the narrator speaks.
