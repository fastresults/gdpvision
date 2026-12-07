# Red tour controls on the five presentation pages

## The rule

On every presentation page (Proposals 1–5 and the client links that open them), any control that starts, replays or resizes a tour or video follows one look:

- Solid red background across the whole button
- White arrow or icon, white label
- A slow, gentle pulse so it draws the eye
- The same strong contrast whether it sits on a light card, a grey panel or a dark player bar

## What it covers

From your screenshots, plus the matching controls elsewhere in the presentation:

- "Begin the tour" buttons (Data & Decision Flow, By Chamber, Vault diagram)
- "Walk me through it" on the full enterprise map
- The play arrow in every tour player bar and playback strip
- "Replay" and the expand / collapse arrows on each tour player
- "Play tour" pills on the Chamber cards
- The play control on the personal briefing note

Not covered: ordinary navigation (next/previous step, Back to top, tabs, links) so the red keeps its meaning as "this plays something".

## Recommended approach

1. One shared red: a vivid signal red with white on top, which gives roughly 6:1 contrast — comfortably above the accessibility threshold for text and icons.
2. A thin white ring around each red control plus a soft red glow. The white ring keeps the button's edge visible on dark bars; the red fill keeps it visible on light ones. This is what makes it hold up in any light or dark setting without a separate version per background.
3. The pulse is a slow breathing glow, about 3 seconds per cycle, with no size jump so text never blurs or shifts neighbouring items. It pauses on hover and while that tour is actually playing, then resumes.
4. Icon-only controls (play in the dark bar, Replay, expand) become small red chips with a white icon, at least 44px on phones.
5. Visitors who have "reduce motion" switched on in their device see the red buttons without the pulse.
6. The rule is scoped to the presentation deck only. The homepage, Vault page and signed-in workspaces keep their current amber arrow.

## Technical details

- Add a `--tour-red` (about `#C8102E`) and `--tour-red-hover` token in `src/styles.css`, registered in `@theme inline`.
- Add a scoped block (in `present-mobile.css` or a sibling `present-controls.css` imported by `PresentDeck`) under `.prs-deck` and `.prs-phone-sheet`:
  - `.btn-tour` → red fill, white text, red border, white 1px ring + red halo; replaces gold halo keyframes with `prs-tour-red-pulse` (3s ease-in-out infinite, box-shadow only).
  - `.play-cta` → `color: #fff`, no amber drop-shadow; `.play-cta-pulse` animation removed in scope (the button pulses, not the glyph).
  - New `.prs-media-btn` class for icon-only / ghost media controls (red chip, white icon, same pulse).
- Apply `prs-media-btn` to: TourPlayer Replay, expand/collapse and play/pause buttons; PlaybackStrip play and replay; EcosystemMap "Walk me through it"; PresentToursIndex / Chamber card "Play tour"; PersonalMessageSlotCard play; AntiguaWalkthrough play; LiveFrame reload/expand.
- Pulse pauses via `[data-playing="true"]` / `:hover`; `@media (prefers-reduced-motion: reduce)` sets `animation: none`.
- `VideoPlayIcon` itself is unchanged, so non-presentation pages keep amber.
- Update the "Video play controls" rule in root `AGENTS.md` and add a line in `src/components/present/AGENTS.md` noting the presentation-scoped red variant.
- Extend `scripts/qa/present-mobile.py` to assert, at 390px and 1440px, that every covered control has the red background, white icon colour, a running animation, and none under reduced motion; check contrast ratio ≥ 4.5 in the script.
- Verify on `/present/1` desktop and phone, including the dark player bar and the expanded player.

## One choice to confirm

Pulse behaviour: recommended is "pulse until that tour is playing, resume when it stops". If you want them to pulse at all times, even during playback, say so and I'll build it that way.
