# Master Walkthrough v3 — real data, synced framing, charts

## What I confirmed in the last render
- Highlight boxes were typed by hand (round numbers like 220/140/1480×420), not measured from the live page, so the frame often sits on empty space.
- Each scene has only one highlight move, set at 35% of the scene, so the frame does not follow what the narrator says; after that it stays still.
- Several scenes are thin: the investment pipeline is a plain table with half the screen empty, the projected GDP chart is a flat line, and admin buttons such as "Remove sample" and "Add project" show on camera.
- There are no trend, sector or investment charts in most scenes.

## 1. Fill every scene with real-looking content first
- Before filming, check each screen for empty panels, flat charts, zero counts and loading states; fill gaps only on Antigua showcase data, tagged and reversible, labelled as illustrative.
- Add multi-year KPI history so trend lines curve (GDP, arrivals, unemployment, fiscal balance).
- Make the tourism-shock scenario show a real dip-and-recovery path with a visible range band.
- Hide editing buttons in the briefing view (`?present=1`).

## 2. Add the "sexy" visuals as briefing panels
Shown only in the briefing view, built from the same live data:
- Ledger: 10-year GDP trend with sector stacked area and KPI sparklines.
- Shock: baseline vs shock vs offset lines, plus a sector waterfall.
- Investment: pipeline by sector (bars), capital by stage, readiness rings.
- Persona Lab: concern heat strip by stakeholder group.
- Cabinet: decisions to commitments funnel with delivery status.

## 3. Frame that follows the words
- Split every narration beat into short phrases, each tied to a named element on screen (for example "tourism share" → the tourism bar).
- Measure each element on the live page during capture; fail the capture if any box is missing or off-screen.
- Time each move from the voice's word timings, so the frame and gentle zoom land as the phrase is spoken; 2–4 moves per scene, smooth transitions, no frame on blank space.
- Add a check frame per move (a still with the box drawn) that I review before rendering.

## 4. Script and pacing
- Rewrite narration so every number spoken is visible at that moment.
- Same upbeat voice as before; scene changes with a short cross-fade.

## 5. Save the learnings as a new skill: "Briefing Tour Director"
Covers: readiness audit with a checklist of what counts as "thin"; briefing-view chrome rules; required chart per scene; element-anchored beats; measured boxes only; word-timed camera moves; review stills; number-on-screen rule; illustrative labelling. Includes the capture and render scripts updated for multi-move, measured, word-timed framing.

## 6. Rebuild and verify
- Re-film, re-voice, re-render the Master walkthrough, replace it on `/present-antigua`.
- Watch it in the browser: check every chapter, sample frames per move, and confirm boxes sit on what is spoken.

## Technical details
- Capture: Playwright selectors via `data-tour-anchor="<id>"` added to the relevant panels; `meta.json` stores per-anchor rects; capture aborts on null/zero/off-screen rects.
- Timing: transcribe each beat for word timestamps; `plan.json` keys derived from anchor + phrase start; render script interpolates spotlight/zoom with ease-in-out between keys.
- Charts: briefing-only components in admin views gated by the `present=1` flag, using existing data; seed via `demo_seed_rows`.
- Skill drafted under `.agents/skills/briefing-tour-director/` with scripts, then applied.
