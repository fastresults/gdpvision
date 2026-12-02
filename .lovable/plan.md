# By Chamber — Puck-narrated tour, matching Data & Decision Flow

## How the Data & Decision Flow tour works today (to copy)
- A gold **Begin** button in the playback bar starts narration; **Stop** ends it. Previous / Next pause narration.
- Puck (bright, energetic) speaks one short line per step. The diagram advances only when Puck finishes the line, plus a short breath (~0.8s) — never on a fixed timer.
- Order: short welcome → each step's line → an outcome line → closing line.
- If a clip fails to load, it falls back to a timed advance so the tour never stalls. The next clip is preloaded.
- Without narration, the old timed autoplay still runs; reduced-motion users get the static view.

## How By Chamber works today
- Six acts per example: The priority → Frame the question → Check the data → Select the Chamber → Work through options → Government value.
- Each act has several small "beats" advanced every ~4 seconds by a timer. No voice, no Begin button.
- 50 examples (5 per Chamber); opens on "72-hour tourism shock" (Chamber 03).

## What changes
1. **Begin / Stop on By Chamber** — same shared playback bar, same look and position as the national flow.
2. **One narrated line per act** (6 per example) instead of per micro-beat, so Puck tells the story at a calm pace. Inside an act, the visual beats spread across the length of Puck's line, so the drawing builds while he speaks and settles before the next act.
3. **Story shape per example** (five-beat arc, plain words, whole-administration):
   - The priority — the real situation and why it matters.
   - Frame the question — what the government needs to decide.
   - Check the data — before vs. with GDPVision (Second Brain 2.0, traceable sources).
   - Select the Chamber — why this Chamber handles it.
   - Work through options — the choices compared.
   - Government value — what Cabinet, Finance, the line ministry or press office can now do. No growth guarantees.
4. **Short welcome and close** for By Chamber ("Here's how one national priority becomes a government decision…" / Engine sign-off).
5. **Scope of first pass**: narrate the flagship example for each of the 10 Chambers (10 × 6 lines = 60 clips + welcome + close). The other 40 examples keep the timed autoplay and show a small "Narration: flagship examples" note. Begin on a non-flagship example jumps to that Chamber's flagship. Extend to all 50 later if wanted.
6. While narrating, picking another Chamber pauses narration (same rule as national flow); Replay restarts the example from act 1.

## Technical details
- New `src/components/marketing/journeys/chamberNarration.ts`: manifest keyed by stable `journey.id` → `{ acts: NarrationClip[6] }`, plus `CHAMBER_NARRATION_INTRO/OUTRO`. Reuses `NarrationClip` type from `narration.ts`.
- Audio: Gemini 2.5 Pro TTS, voice **Puck**, upbeat direction; saved via lovable-assets as `src/assets/narration/chamber/<id>_a<n>.mp3.asset.json`; real durations measured with ffprobe; spot-check transcription for leaked stage directions.
- `ChamberDecisionJourneys.tsx`: add `narrated` + phase state and an audio controller lifted from `DataDecisionFlow.tsx` (ended → 800ms → next act; error → timed fallback; preload next). When narrated, beat timer = clip duration / beatCount(act) so beats finish before the line ends. Pass `narrated`, `onBeginNarration`, `onStopNarration`, `narrationLabel` to `PlaybackStrip`. Stop audio on dialog close/unmount.
- Optionally extract the shared audio controller into `journeys/useNarrationPlayer.ts` used by both views (keeps behaviour identical; national flow logic unchanged otherwise).
- Script lines drawn only from each journey's existing copy (`chamberDecisionJourneys.ts` stages, method, value) so narration matches what's on screen; any figure spoken must appear on screen.
- AGENTS.md: extend the "Decision playback" rule — By Chamber narration is act-paced by audio, timed beats only without narration.
- Checks: Playwright opens the dialog, clicks By Chamber → Begin, confirms act advances only after audio `ended`, Stop halts, Next pauses; build log clean.

## Optional ideas
- Narrate all 50 examples (≈300 clips).
- Add a "Play all Chambers" chain that runs the 10 flagships back to back like the national tour.
