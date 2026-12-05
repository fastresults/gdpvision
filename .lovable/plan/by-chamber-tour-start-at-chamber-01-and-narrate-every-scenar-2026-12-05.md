# By Chamber tour: start at Chamber 01 and narrate every scenario

## What I found
- The section opens on Chamber 03 with "72-hour tourism shock", because the starting Chamber is fixed to 03 and the opening example is the tourism story.
- Every Chamber (01–10) already has one narrated flagship script in the same Puck voice and six-act pattern (The priority → Frame the question → Check the data → Select the Chamber → Work through options → Government value).
- Each Chamber shows about five scenarios, but only the flagship is narrated. Pressing "Begin the tour" on any other scenario silently switches back to the flagship, so roughly 40 scenarios have no script.

## Recommendation
1. Open the section on Chamber 01, flagship "Defending the growth figure". Chambers 02–10 stay one click away, and playback runs 01 → 02 → … → 10 in order.
2. Write a narrated script for every remaining scenario in each Chamber, using the flagship's tone: a plain-language priority, a relatable stake for government, evidence drawn only from the scenario's own data, its own Chamber method, and a closing government-value line. Illustrative figures stay labelled "example only".
3. Voice every script with Puck, paced to the visuals like the flagships.
4. "Begin the tour" plays the scenario the user selected rather than jumping to the flagship.
5. Optional: when one scenario ends, offer "Next scenario" and "Next Chamber".

## Build order
1. Change the default to Chamber 01 (small and immediate).
2. Write the scripts for Chamber 01's remaining scenarios first. You review the tone before I do the rest.
3. Scripts and voice for Chambers 02–10, in batches of two Chambers.
4. Check that every scenario in every Chamber plays its own narration and visuals stay in step.

## Technical details
- `ChamberDecisionJourneys.tsx`: initial `chamber` "03" → "01"; opening journey = `01-defending-the-growth-figure`; remove the flagship redirect in `beginNarration` once every journey has narration.
- `journeys/chamberNarration.ts`: add a `ChamberJourneyNarration` entry for each journey id (6 acts plus shared intro/outro). Store the audio as asset pointers like the existing `c_01_a*` clips.
- Add a dev check that every `CHAMBER_JOURNEYS` id has narration.
- The Tour truthfulness rule applies: every claim comes from the scenario data.
- Cost: about 40 scenarios × 6 clips ≈ 240 voice clips, which is why the work runs in batches.
