# Make "Walk me through it" start the Puck tour

## What is happening now
The "Walk me through it" button on the enterprise map starts a 7-step manual click-through (Back / Next / Close). The Puck-narrated tour of the same map already exists, but it sits in a separate video player below the map, so pressing the button never starts it.

## Recommended approach
Make the button start the narrated Puck tour itself:

1. Pressing "Walk me through it" smoothly scrolls to the tour player below the map, expands it, and plays the Puck tour from the start, with sound.
2. The button gets the pulsing amber play arrow used for every other video start, so it reads as "this plays a video".
3. While the tour plays, the button reads "Tour playing"; pressing it again pauses. When the tour ends or is paused, the player shrinks back as it does today.
4. The old manual 7-step click-through is removed from this button. Clicking any box on the map still shows its details, so hands-on exploring remains.

If the browser blocks automatic sound playback, the player shows its large amber play arrow ready to go, so one more tap always starts Puck.

## Alternatives considered
- Keep manual steps as a small secondary "Step through manually" link next to the button. Useful for presenters who want to talk over it themselves; I would only add this if you want it.
- Play the tour on top of the map instead of in the player below. Rejected: an earlier attempt at an overlay player was blocked by the page layout, and the existing player already expands correctly.

## Technical details
- `TourPlayer`: add an optional imperative handle (`forwardRef` + `useImperativeHandle`) exposing `playFromStart()` (scrollIntoView, `currentTime = 0`, `play()`, trigger `onWide`) and `pause()`, plus playing state via existing `onPlaybackChange`.
- `PlatformWiringStep`: hold the ref and playing state; pass `onStartTour` and `tourPlaying` to `EcosystemMap`.
- `EcosystemMap`: the button calls `onStartTour` instead of `setWalkIndex(0)`; use `VideoPlayIcon` with `pulsing={!hasPlayedOnce}`; remove the walk-step toolbar and update the hint text that mentions "a 7-step" walk.
- Verify in the browser: click button → page scrolls, video plays and expands, ends/pause collapses, no page errors.
