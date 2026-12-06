# One sound at a time, across the whole site

## Goal
Only one video, tour or narration can play sound at any moment. Starting a new one stops (pauses) whatever was playing, everywhere on the page — tours, Puck narrations, diagram walkthroughs, personal briefing messages, gallery and library videos.

## Recommended approach: a single shared "now playing" coordinator
One small piece of shared logic that every player checks in with. When any player starts, it announces "I'm playing"; every other player hears that and pauses itself. Players that are paused keep their position, so the user can resume where they left off.

Why this over the alternatives:
- Fixing each player separately (today only the tour player stops other tours) keeps missing cases — the diagram narrations and briefing messages currently ignore it, which is why two voices overlap.
- A single global player that swaps sources would mean rebuilding every player; too disruptive.
- A coordinator is small, catches every current player, and any future player just plugs in.

## Behaviour
- Press play on B while A plays → A pauses instantly (no fade needed), B plays.
- A paused tour collapses back to its small size, as tours already do when paused.
- Narrated diagram walkthroughs (Data & Decision Flow, By Chamber, Vault tour) stop their voice and their step animation together, and their button returns to "Begin the tour".
- Muted background/thumbnail videos (silent loops) are left alone — they carry no audio.
- Also applies when switching browser tabs? No — unchanged.

## Players to connect
- Tour player (Present tours, Minister's Desk, Enterprise map, Chamber tours)
- Data & Decision Flow narration, By Chamber journeys, Vault diagram tour
- Personal briefing note recordings (recipient + presenter messages)
- Library asset previews (audio and video), gallery viewer video, kiosk/mobile kiosk videos with sound
- Chief of Staff voice playback
- Embedded live event frames: left as-is (third-party sites can't be paused reliably); noted as a limitation.

## Technical details
- New `src/lib/media/now-playing.ts`: `claimPlayback(id, stop)` returns a release fn; keeps the current owner, calls the previous owner's `stop()` on new claim. Plus a `useExclusivePlayback(id, stop)` hook.
- Belt-and-braces: a capture-phase `play` listener on `document` pauses any other unmuted `<audio>/<video>` element, catching native controls without per-component wiring.
- Programmatic `new Audio()` players (DataDecisionFlow, ChamberDecisionJourneys, VaultDiagramTour) call `claimPlayback` in their start function; their `stop` resets playback state.
- Replace TourPlayer's existing tour-only single-active logic with the coordinator.
- Unit test for the coordinator (claim B stops A; release by non-owner is a no-op). Browser check on `/present`: start two tours and a diagram narration in sequence, confirm only one is unpaused.
- Add an AGENTS.md rule: every sound-producing player registers with the coordinator.
