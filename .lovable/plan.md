# Puck-narrated "Data into action" walkthrough

## What you'll get
The "GDPVision · Data into action" map (the full-screen decision flow) gets a single **Begin** button in its top bar, next to the existing playback controls. Pressing it starts a live, narrated walkthrough: Puck speaks each step in the same bright, optimistic storytelling voice, and the diagram moves to the next step only when Puck finishes his sentence and takes a breath. No more fixed "change every 4 seconds" rhythm while narration is on.

## Recommended approach (and why)
- **Live narration over the real diagram, not a recorded video.** The diagram is already animated and interactive; driving it with Puck's audio keeps it crisp at any screen size, keeps tooltips and controls usable, and lets the presenter pause or skip at any time. A recorded video would freeze it and look softer on a big screen.
- **Puck's voice sets the pace.** Each step has its own short recorded line. When the line ends, a short natural pause (about 0.8s) follows, then the next step draws. Longer lines simply hold the step longer.
- **Story first.** Narration follows the five-beat story from the tour skill: the moment, the stakes, what GDPVision does (the steps through the map), the decision, and the result. Every scene keeps a plain "before vs. with GDPVision" contrast and never promises guaranteed growth.
- **Presenter control.** Begin → Pause/Resume → Next/Back → Stop. Moving manually pauses the narration (same rule the map already follows). Reduced-motion users still hear narration; the drawing simply appears without animation.

## First pass scope
A national walkthrough of about 4–5 minutes:
1. A 20-second opening from Puck: what the map is and how data becomes action.
2. One flagship example from each of the ten Chambers (ten examples, each with its steps and an outcome line), chosen from the existing library, starting with Chamber 01 "Defending the growth figure".
3. A short closing line about sovereign data, Second Brain 2.0 and a government that decides faster.

After you review it, later passes can add the second example per Chamber or a per-Chamber narrated button.

## Production steps
1. Write the script per step from the existing step text, rewritten into spoken storytelling (no new facts; anything illustrative stays labelled).
2. Run the script quality checklist from the tour skill.
3. Record every line in Puck (Gemini Pro voice, "Puck", bright and energetic delivery), one take per example, split by sentence; spot-check with a transcript.
4. Store the audio as project assets and list them in a narration map keyed by example and step.
5. Add the narrated mode and Begin button to the flow map.
6. Check in the browser: press Begin, confirm the step changes only after each line ends, pause/skip work, and no errors.

## Technical details
- New `src/components/marketing/journeys/narration.ts`: `{ scenarioTitle, steps: { text, audioUrl, durationSec }[], outcome, intro, outro }`, keyed by stable scenario title (per the AGENTS rule: titles are keys, captions are display).
- `DataDecisionFlow.tsx`: add `narrated` state. When on, the existing `setTimeout(STEP_MS)` effect is bypassed; a single `HTMLAudioElement` plays the current step's clip, and `onended` → 800ms gap → `setStep(x+1)`; at outcome, plays outcome clip then advances to the next curated scenario. Playlist switches to the curated ten while narrated. Manual step/Chamber changes call `audio.pause()` and set `playing=false`.
- `PlaybackStrip`: add an optional `Begin` (`btn-accent`) control and narrated state label; Chamber journeys view unaffected.
- Preload the next clip while the current one plays; if a clip fails to load, fall back to the timed step so the presentation never stalls.
- Audio generated with `lovable audio generate` on `google/gemini-2.5-pro-tts`, voice in `generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName = "Puck"`; uploaded via lovable-assets with `.asset.json` pointers under `src/assets/narration/flow/`.
- Add an AGENTS.md rule: narrated playback is audio-paced; timed pacing only when narration is off.
