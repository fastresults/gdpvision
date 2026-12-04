# My numbers: visual KPI charts

## What we found
The "My numbers" panel shows six indicators as big figures with a tiny trend line that only draws when an indicator has two or more readings. None of the six on this ministry has a target, so every tile says "No target set" and nothing shows progress.

## Recommended design: KPI cards that each tell a story at a glance

Each tile becomes a small chart card, with the chart chosen to suit the kind of number:

```text
┌───────────────────────────────┐
│ Life expectancy at birth   ●  │
│ 77.31 years      ▲ +0.4 / 5y  │
│ ╭──────────────╮  ── peer avg │
│ │  area trend  │  ·· target   │
│ ╰──────────────╯              │
│ Caribbean rank ▮▮▮▯▯  #4 of 9 │
└───────────────────────────────┘
```

1. **Trend area chart** (all KPIs): a taller soft gradient area showing the full history, with the latest point marked, a dashed target line when a target exists, and a faint Caribbean-average line. The year range sits under the chart.
2. **Change badge**: an up or down arrow showing the change since the previous reading, coloured by whether that change is good for this indicator. Poverty or unemployment going down shows green.
3. **Shape matched to the kind of number**:
   - Percentages and shares (renewables, poverty, unemployment): a thin progress bar from 0 to 100%, with the target and the peer average marked on it.
   - Index values from 0 to 1 (HDI): a half-circle gauge.
   - Raw amounts (CO2 per capita, life expectancy): the trend line alone.
4. **Caribbean position strip**: a row of dots, one per peer country, with this country highlighted. It replaces the plain text rank.
5. **Status colour**: a soft top edge and a gauge colour on the tile (red, amber or green), not a side rail. Numbers keep the shared bold number style.
6. **Hover and keyboard detail**: a tooltip on the chart shows each year's value. Clicking the tile still opens the detail drawer, which gets a large version of the same chart with all years, target and peers.
7. **Empty states**: one reading shows "1 reading so far" and a single dot. With no target, the tile shows a small gold "Set target" link to the Growth Plan in place of the "No target set" text.
8. **Motion**: the line draws in once on first view. With reduced motion turned on, the chart appears without animation.

The colours follow the current Light or Dark desk theme.

## Technical details
- Files: `src/components/office/desk/NumbersWall.tsx`, a new `desk/KpiChartCard.tsx`, and the KPI drawer that shows the detail view. The charts use recharts, which the project already includes.
- A pure helper, `src/lib/office/kpi-visual.ts`, picks the chart shape from the unit and range, sets the good direction (from the KPI's polarity, or a lower-is-better list for poverty, unemployment and emissions), and works out the change since the last reading. It gets unit tests.
- If the office query does not already return a peer average, take it from the `benchmarks` data the panel already receives.
- Charts use design tokens only (`signal-*`, `gold-500`, `ink-*`).
- Check first which of these KPIs have more than one data point. If most have one, the trend part depends on loading the ledger's historical points.

## Optional ideas
- A "Compare" toggle that lays two KPIs on one chart.
- A small-multiples view of all ministry KPIs in the Deep dive.
