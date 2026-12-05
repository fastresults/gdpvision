# Auto-expand tour players on play, minimize on stop

## Goal
On `/present`, pressing play on any tour video expands that player to the full slide width (the same state as the existing "Expand viewer" button). When the video pauses or ends, it shrinks back to its normal size beside its copy.

## Behaviour
- Play (play button, the video's own controls, or a tour jump that starts playback): the player expands and the slide copy hides, just as it does with the expand button today.
- Pause or end: the player returns to its standard size and the copy comes back. Seeking or a short buffering stall does not collapse it.
- Only one player is expanded at a time. The existing single-active-video rule pauses the other video, so it minimizes on its own.
- The manual expand/minimize button still works. If someone minimizes while the video plays, it stays minimized until the next play.
- After expanding or minimizing, the page keeps the player in view, so the slide does not jump away.
- For visitors who prefer reduced motion, the size change happens without animation.

## Technical details
- `TourPlayer.tsx`: add `onPlaybackChange?(playing: boolean)` and call it from `onPlay`, `onPause` and `onEnded`. Ignore the `pause` events the browser fires while seeking (check `video.seeking`), and delay the collapse about 300 ms so a quick pause and resume does not flicker.
- `PresentDeck.tsx`: every step that holds `wide` state (the Chamber steps, Vault, Master and the steps near lines 404/451/529/884/912) passes `onPlaybackChange={(p) => setWide(p)}`.
- After the layout changes, call `scrollIntoView({ block: "nearest" })` on the player container; use a short width/opacity transition that is turned off under `prefers-reduced-motion`.
- Leave the homepage and Vault modal players alone, since they already open full-screen.

## Check
Use Playwright on `/present`: play Chamber 01 and confirm it expands; pause and confirm it minimizes; let it end and confirm it minimizes; play Chamber 02 while 01 is playing and confirm 01 pauses and minimizes; check at mobile width too.
