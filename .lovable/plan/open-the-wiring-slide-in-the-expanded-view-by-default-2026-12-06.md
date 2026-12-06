# Open the wiring slide in the expanded view by default

## What changes
- The "How the platform is wired" slide on `/present` opens directly on the full ecosystem map (today's "Expand all" view) instead of the five-stage drill-down.
- The button keeps working: it reads "Back to drill-down" on load and switches to the step-by-step view; pressing it again returns to the full map.
- Escape still returns from the full map to the drill-down.

## Technical details
- `src/components/present/PlatformWiringStep.tsx`: change `useState(false)` for `expanded` to `useState(true)`.
- Check in the browser that the full map shows on first load, the toggle works both ways, and there are no page errors on desktop and mobile.
