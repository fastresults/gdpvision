# Chamber 08 v2 — Mandate Delivery, with more motion, perspective and visuals

## Goal
Rebuild the Chamber 08 tour so every spoken idea has a supporting visual on screen, the camera moves with depth instead of flat pans, and every move lands exactly on the words Puck is saying. Keep Puck, Light mode, the same live Antigua data and the five-beat story.

## What the viewer will see (6–7 chapters, ~4 min)
1. **The moment** — animated title card: the 2026 manifesto "The Renaissance" pages fanning into the Second Brain, with a counter rising to 9 pledges / 4 pillars / 7 ministries.
2. **Promise to pillars** — live pillar tree, with each pledge "lifting out" of the manifesto page and settling into its pillar as Puck names it.
3. **Pledge to plan** — a new illustrated timeline strip: pledge → quarterly milestones → KPI → named ministry, drawn left to right in step with narration.
4. **Who owns what** — deliverables by ministry with a new risk heat strip (High / Medium / Low) and a ministry ownership ring showing 100% owned.
5. **The PM Report Card** — live report card with a new quarterly trend chart (on-track vs at-risk by quarter, labelled Illustrative where not live) and a status-board slow push-in.
6. **Signed and audit-trailed** — publish panel plus an animated revision trail (each signature/revision appearing as a stamp).
7. **The result** — closing engraved plate and summary of what each desk (Cabinet, Finance, line ministries, press office) can now do.

## Motion and depth
- Gentle 2.5D perspective: slight tilt and parallax between the page and highlighted panel during glides, flattening to straight-on during each hold so text stays sharp.
- Slow push-ins (max 1.15×) on charts while Puck explains them; pull back to full panel for wide views.
- Animated callouts: numbers count up, bars grow, lines draw in, timed to the spoken figure.
- Chapter transitions: soft depth dissolve instead of hard cuts.
- Steady 25% dimming, soft fades, no box dragging across unrelated content.

## Sync
- Generate fresh Puck narration per phrase, get real word timestamps, and schedule every glide to arrive before the named number or chart, holding at least 1.2 s.
- Automated checks reject late arrivals, short holds, clipped boxes or missing anchors before rendering.
- Review stills and short narrated previews of every transition before the full render.

## Technical details
- Add briefing-only visuals inside the mandate compact route (shown only with `?present=1`): `mandate-pledge-timeline`, `mandate-risk-heatstrip`, `mandate-ownership-ring`, `mandate-quarterly-trend`, `mandate-revision-trail`, each with `data-tour-anchor`; illustrative figures carry an "Illustrative" label.
- Extend `render_synced_tour.py` (tour workspace copy) with perspective/parallax keyframes (tilt ≤4°, eased, zeroed at holds) and per-beat overlay animations (count-up, draw-in) driven by the word-timing plan.
- Word timing via a local alignment engine; any fallback flagged in the report.
- Script at `docs/tours/chamber-08-v2.md`; new video/poster assets; update `present:chamber-08` in `card_tours`, keeping v1 assets.
- Verify homepage and `/present` playback, chapter seeking and zero page errors; add the perspective rules to the Briefing Tour Director motion guidance via AGENTS.md note.
