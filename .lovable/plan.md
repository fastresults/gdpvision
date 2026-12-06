# Whole presentation guided tour (voiced by Puck)

One narrated tour that walks the viewer through the whole presentation from start to finish. Puck explains each slide in plain words while the picture moves to the part he's talking about.

## Where it lives
- A "Start the guided tour" button at the top of the presentation, on the cover, plus an entry at the top of the Guided Tours Index.
- It plays as a large video that expands like the other tours, with chapters for every slide, so viewers can jump to any section.
- Pausing or finishing shrinks the player back down, the same way the other tours work.

## The story, slide by slide (about 6–8 minutes)
1. Cover: the moment. Small island governments run on scattered data and slow reports.
2. How the platform is wired: the full ecosystem map, from data in, through Second Brain 2.0 and the Chambers, to services and results.
3. What GDPVision is: the Economic Growth & Development Engine. Before and after.
4. The foundation: good governance, a framework, investment, activation.
5. The corpus and the Vault: sovereign control, with private data staying behind the government firewall.
6. Antigua's Second Brain: the live country record, with source counts taken from the real data.
7. The master walkthrough and Data & Decision Flow: from a number, to a scenario, to a decision.
8. Where it starts, and By Chamber: a scenario from Chamber 01 onward.
9. The ten Chambers: one short beat per Chamber, saying what each one does for your ministries.
10. The Minister's Desk and Ministry OS: a working screen for each minister, plus one operating system per ministry.
11. Investment readiness and GDP Events: how the work turns into foreign direct investment at national, regional and global level.
12. How it fits together, and the close: everything a tier-one national government needs. Shown as what the platform makes possible, with no promise of growth.

Every number Puck says is visible on screen at that moment. Figures that aren't real data carry an "Illustrative" label.

## Technical details
- Follows the Briefing Tour Director skill: news and data scouting, a script quality check, and a `data-tour-anchor` on each slide's key panel, all measured live in Playwright at 1920×1080 with `?present=1` in Light mode.
- Puck voice (`google/gemini-2.5-pro-tts`), one clip per short beat with breathing pauses, and word timestamps to time the camera moves.
- Rendered with `render_synced_tour.py`: review stills first, then a preview, then the final 1080p MP4, a poster image and 12 chapters.
- New catalog entry `present:full-presentation` in `src/lib/present-tours.ts`, a test update, a `TourPlayer` on the cover in `PresentDeck.tsx`, and an entry in `PresentToursIndex.tsx`. The row is saved in `card_tours` as ready and enabled.
- The finished tour is checked in Playwright: it plays, expands, jumps to the first, middle and last chapters, shrinks on pause, and shows no errors.
