# Smoother, synchronized spotlight for Chamber tours

## What is going wrong today (confirmed in the renderer)
1. **Opacity pops.** The dim layer and gold box are either fully on or fully off. When a move goes from "no box" to "box", the box snaps in at 20% of the move, so the screen suddenly darkens or brightens.
2. **Box and camera drift apart.** The camera centre is clamped at the screen edges, but the box is moved on its own straight line. Near edges the camera stops while the box keeps sliding, so the box lands beside the chart instead of on it.
3. **No settle time.** Each move starts the moment the last one ends, so the box is almost always in motion and never rests on the chart while Puck is talking about it.
4. **Timing is proportional, not spoken.** Moves are spread evenly across each clip, not tied to the moment Puck says the chart's name.
5. **Small jitter.** Box edges are drawn on whole pixels each frame, which causes a visible shimmer during slow zooms.

## Approach
1. **One shared camera path.** Each beat stores only the target chart. The renderer computes camera and box together from that target, so the box can never leave the chart it is framing.
2. **Hold – glide – hold rhythm.** Every move: rests on the chart while it is being described, then glides for a fixed ~0.9–1.2 s with a soft ease, then rests again. No box ever moves for a whole sentence.
3. **Word-timed moves.** Transcribe each Puck clip, find the word that names each chart, and start the glide ~0.4 s before it so the box arrives as the word is spoken.
4. **Constant, gentle dim.** Keep one steady dim level for the whole tour (about 25%), fade it in/out over 0.5 s only at chapter starts and ends, and fade the gold outline rather than popping it.
5. **Softer framing.** Add breathing room around each chart, rounded soft-edge cutout, zoom capped at 1.15×, and sub-pixel (anti-aliased) drawing so edges stay steady.
6. **Automatic checks before rendering.** Fail the render if any box sits outside the frame, any glide is shorter than 0.8 s, any rest is shorter than 1.2 s, or the box is not on screen when its chart is named. Produce a short low-res preview clip per chapter to review motion, not just still frames.
7. **Re-render Chamber 01 v5** with the same audio and chapters, verify playback on the homepage card and `/present`, then reuse the fixed renderer for all remaining tours.

## Technical details
- Update `render_synced_tour.py` (copied into the project's skill folder; the built-in copy is read-only) to: derive `cx, cy, zoom` from the eased target rect with edge clamping applied before computing the overlay; separate `opacity` channel with its own easing; dwell/transition keyframe expansion; supersampled overlay (render 2× then downscale) for sub-pixel edges.
- Alignment: use `lovable audio transcribe` word timestamps; keyword per phrase stored in `plan.json`; fallback to proportional only when a keyword isn't found, flagged in the report.
- Add `--preview` mode writing 480p MP4s per chapter.
- Update the Briefing Tour Director skill rules (standards 9–10) with the hold–glide–hold, constant-dim and validation rules.
- Replace the v5 video/poster asset pointers; chapters unchanged unless timing shifts.
