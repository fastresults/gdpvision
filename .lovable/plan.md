# Minister's Office — value pass + "Edit Suite" dark mode

## Recommended approach
A scoped theme, not a rewrite. The dashboards already use the shared paper/ink/line colour tokens (about 130 uses across 10 files). Wrapping the Minister's Office in a `.theme-office-dark` class that remaps those tokens gives every card, chart and button the dark look at once. The rest of the platform stays exactly as it is, and future sections pick it up automatically. GDP Events already uses this pattern (`.theme-events`).

## 1. Dark mode: "Edit Suite" look
- Feel: a video editing workspace. Near-black graphite canvas, slightly raised charcoal panels with thin hairline borders, small monospace labels, and bright numbers with high contrast.
- Accents: one cool signal colour (cyan) for live data, gold for highlights, and each ministry's own sector colour as a glowing edge on the greeting banner. The red, amber and green status colours are retuned so they stay readable on dark backgrounds.
- Charts: dark gridlines, glowing sparkline strokes, and a soft gradient under trend lines. The health ring and What-If gauge get a gentle glow, and tooltips go dark.
- Toggle: a Light / Dark switch with sun and moon icons in the top bar of the dashboard (directory and individual minister pages). It remembers the choice for a year and has no flash on load (the choice is read on the server). The toggle is keyboard accessible.
- Light mode stays as it is now.

## 2. Value and impact pass (both modes)
- **"Decisions for you this week"** strip at the top: the 3 most urgent items pulled from overdue pledges, red KPIs, P1 press signals and pending Cabinet items. Each one has a single action button (Draft response, Open pledge, Ask the Brain).
- **KPI tiles:** show distance to target ("4.2 pts to target, on pace for Q3" or "off pace") and the Caribbean benchmark rank where data exists, not just the value.
- **Health ring:** break it down into its drivers (delivery, KPIs, signals, pipeline), each clickable and explained.
- **Investment pipeline:** add a "value at risk" call-out for stalled stages.
- **Press pulse:** show the sentiment trend line and the top storyline driving it.
- Illustrative figures stay labelled, and every new derived number gets an Explain rationale.

## 3. Check
- Browser check of both modes at desktop and mobile: contrast check on text, charts and status colours, toggle persistence across reloads, no flash, no horizontal scroll.
- Unit tests for the "Decisions this week" ranking rule and the on-pace/off-pace rule.

## Technical details
- `src/styles.css`: add a `.theme-office-dark` block overriding `--paper-*`, `--ink-*`, `--line-*`, `--gold-*` and `--signal-*` variables, plus `office-panel` / `office-glow` utilities. Check the existing `btn-*` utilities in the scope.
- Audit chart components (`KpiTrendChart`, `PipelineFunnel`, `PressPulse`, `WhatIfGauge`, `KpiTiles` sparklines) for hard-coded hex and replace them with `var(--…)`.
- New `OfficeThemeToggle` and cookie `office_theme`, read in the route loader via a small server fn so SSR renders the right class.
- New `src/lib/office/priorities.ts` (pure ranking) and `pace.ts`, with tests beside `health-score` tests.
- No database changes.
