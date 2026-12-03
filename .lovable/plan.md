# Minister's Office — visual redesign

Goal: turn each minister's page from a stack of plain boxes into a vivid, at-a-glance "command deck" that a minister enjoys opening. Same data, same actions — far more visual impact. Light mode, house style (paper, ink, gold, sector colours), every derived number still explainable.

## What the minister will see (top to bottom)

```text
┌──────────────────────────────────────────────────────────────┐
│ HERO BAND  portrait · name · ministry · "Good afternoon,     │
│ Minister" greeting · Ministry Health ring (0–100) · 3 giant  │
│ headline numbers counting up · sector-colour gradient wash   │
├───────────────┬───────────────┬───────────────┬──────────────┤
│ KPI TILE      │ KPI TILE      │ KPI TILE      │ KPI TILE     │
│ big number,   │ trend arrow,  │ area-sparkline│ target bar   │
├───────────────┴───────┬───────┴───────────────┴──────────────┤
│ TODAY'S BRIEF          │ PLEDGE DELIVERY                     │
│ 3 numbered cards with  │ donut: on track / at risk / late,   │
│ urgency chips          │ + pledge progress bars              │
├────────────────────────┼─────────────────────────────────────┤
│ KPI TRENDS — large     │ INVESTMENT PIPELINE                 │
│ area chart, toggle     │ funnel by stage, US$ totals         │
│ between indicators,    │                                     │
│ target line            │                                     │
├────────────────────────┼─────────────────────────────────────┤
│ PRESS PULSE — 30-day   │ WHAT-IF — slider drives a live      │
│ stacked bars by tone   │ bar/gauge of GDP impact             │
│ + top 3 headlines      │                                     │
├────────────────────────┴─────────────────────────────────────┤
│ SECTOR PROBLEMS — severity heat strip · CABINET timeline     │
├──────────────────────────────────────────────────────────────┤
│ WORKBENCH — floating gold "Ask / Generate / Analyse" dock    │
│ that stays reachable while scrolling                         │
└──────────────────────────────────────────────────────────────┘
```

## The "hey" moments
- Numbers count up on first view; charts draw in (respects reduced motion).
- Ministry Health ring: one combined score of KPI vs target, pledges on track and press tone, with an Explain popover showing how it is calculated.
- Colour comes from the ministry's sector colour, so every minister's page has its own identity.
- Status chips (On track / Watch / Act now) replace plain text.
- Empty sections show a friendly engraved spot illustration and a "what to do next" button instead of a blank box.
- Sticky section jump bar (Brief · KPIs · Pledges · Investment · Press · Workbench).

## Technical details
- Files: `src/components/office/MinisterOfficeView.tsx` (split into `office/sections/*` — HeroBand, KpiTiles, PledgeDonut, KpiTrendChart, PipelineFunnel, PressPulse, WhatIfGauge, ProblemHeatStrip, CabinetTimeline), `MinisterWorkbench.tsx` becomes a docked panel.
- Charts via existing `src/components/ui/chart.tsx` (Recharts); colours only from `@theme inline` tokens; add `--gradient-office` and count-up keyframes in `src/styles.css`.
- Health score is a pure function in `src/lib/office/health-score.ts` with a unit test and an `<Explain>` entry in `src/lib/explain/office-entries.ts`.
- No data/server changes; uses the existing office payload. Buttons use `btn-*` utilities.
- Verify in browser at desktop and mobile on `/console/ATG/office/<ministry>`: charts render, no overflow, no console errors.
