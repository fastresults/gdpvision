# Ministry OS cards — aesthetic upgrade and subtle motion

## What's holding the cards back today
- Every card is identical in weight: same beige icon box, same gold "Blueprint drafted" pill, same grid. Ten cards read as one repeated pattern instead of ten distinct systems.
- Uneven rhythm: long ministry names and a third Chamber chip push the circuit, workspaces and services down, so rows don't line up across the grid.
- The circuit (Second Brain → OS Core → e-Gov) is the story of the card, but it's small, static and grey, so "constantly synchronized" isn't felt.
- Too many small mono-caps labels (BLUEPRINT DRAFTED, SYNCED WITH CHAMBERS, 6 WORKSPACES, BLUEPRINT) compete with the title.
- The footer has two weak text links; neither feels like the main action.

## Recommendation (veteran approach: calm structure, one living signal)

### 1. Structure and hierarchy
- Fixed card zones with aligned heights across each row: Header · Circuit · Chambers · Workspaces · Services · Footer. Titles clamp to 1 line, ministry names to 2, minister to 1, so every card lines up.
- Larger portfolio icon (48px) on a soft ink-tinted tile with a thin gold ring; OS name slightly bolder and larger.
- Replace the loud "Blueprint drafted" pill with a small status dot + "Drafted" label in the top-right.
- Drop redundant labels ("BLUEPRINT" above the workspace row); keep one quiet section label per zone.
- Chamber chips become one consistent row (wrap allowed but height reserved), with the chamber number in gold.

### 2. Surface and depth
- White card, hairline border, very soft layered shadow; the circuit sits on a faint light-grey inset band so the "engine" reads as the card's core.
- Hover: card lifts 2px, border warms to gold, shadow deepens slightly, circuit brightens.
- Footer: "Open desk" becomes a proper btn-secondary; "e-Gov blueprint" a btn-ghost with arrow.

### 3. Subtle animation (vibrancy without noise)
- Data pulse: a small gold dot travels Second Brain → OS Core → e-Gov and back along the return arc, ~4s loop, staggered per card so the grid shimmers gently rather than blinking in unison.
- OS Core "breathing": the core node's gold ring softly glows on a slow 3s cycle; "SYNCED" text has a tiny live dot.
- Chamber drop-line: a faint dash flow from OS Core down to the chamber chips.
- Entrance: cards fade/rise in with a 40ms stagger when the section scrolls into view (once).
- Hover: workspace icons do a tiny lift in sequence; service bullets' gear icons rotate a quarter-turn.
- All motion pauses when off-screen and is disabled under reduced-motion (static, fully legible state).

### 4. Keep unchanged
- Content, ministry matching, links, the synced-loop meaning, and the light-grey/white/ink/restrained-gold style.

## Technical details
- Files: `src/components/present/MinistryOsTile.tsx` (layout, SVG circuit with `<animateMotion>`/CSS offset-path pulse, stagger via `--i` index), `src/components/present/PortfolioFan.tsx` (pass index, IntersectionObserver for entrance + pause when off-screen), `src/styles.css` (keyframes `os-breathe`, `os-dash-flow`, `os-rise`, all wrapped in `prefers-reduced-motion: no-preference`).
- Only registered tokens (paper, ink, line, gold); buttons via `btn-secondary` / `btn-ghost`.
- Verify desktop 5-column and mobile layout, aligned rows, reduced-motion static state, no page errors, build OK.
