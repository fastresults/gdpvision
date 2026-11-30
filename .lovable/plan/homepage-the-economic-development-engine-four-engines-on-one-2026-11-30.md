# Homepage: "The Economic Development Engine" — four engines on one foundation

## The ethos
GDPVision is one Economic Development Engine made of four working engines, all standing on one foundation: timely, quality data measured against the world's trusted frameworks. Every line on the homepage should support that idea and point to a real tool in the platform.

```text
              THE ECONOMIC DEVELOPMENT ENGINE
  ┌────────────┬──────────────┬──────────────┬──────────────┐
  │ Decision   │ Sector       │ Investment   │ Forecasting  │
  │ engine     │ development  │ (FDI) engine │ & modelling  │
  │            │ engine       │              │ engine       │
  └────────────┴──────────────┴──────────────┴──────────────┘
   FOUNDATION: timely, quality data · Second Brain 2.0
   BUILT ON: the world's trusted frameworks (IMF, World Bank, UN …)
```

## Recommended page flow
1. **Opening (top of page)**
   - Small label: "GDPVision · Under government control" (unchanged)
   - Title: **The Economic Development Engine** (unchanged)
   - New supporting line, short and confident: "Four engines on one trusted foundation: better decisions, stronger sectors, more investment and clearer forecasts — built on the world's trusted frameworks, with your government in control."
   - A row of four short labels under the paragraph (Decisions · Sectors · Investment · Forecasts), each a link that jumps to its engine below. This makes the value readable in three seconds.
   - Rotating Cabinet questions, ring and buttons stay as they are.
2. **Built on the world's trusted frameworks** — the existing measuring-body logo band moves directly under the opening and gets a clear heading, so credibility lands before the detail.
3. **New section: "Four engines. One national purpose."** — four equal cards, each with a one-line promise, three plain bullets naming real tools, and one link into the platform:
   - **Decision engine** — "Every Cabinet choice backed by timely, trusted data." Second Brain record, Decision Journeys, every figure explained and traceable.
   - **Sector development engine** — "Grow the sectors that grow the economy." Sector dossiers, ministry profiles, Policy & Leadership Persona Lab.
   - **Investment (FDI) engine** — "Show investors a country that is ready." Caribbean benchmarking indices, capital-flow mapping, investor-ready data rooms (Vault).
   - **Forecasting & modelling engine** — "Test the outcome before the money moves." GDP scenarios against jobs and the budget, capital-flow models, national KPI tracking.
4. **Foundation section** (current Second Brain 2.0 section) retitled "The foundation: one trusted national record", tying data quality and timeliness to all four engines.
5. **Ten Chambers** — kept, with a small tag on each card showing which engine it powers, so the Chambers read as the parts of the engines.
6. Remaining sections (how it works, counsel, sovereignty, proof, briefing request) stay; headings lightly aligned to "engine" language. No guaranteed-growth claims.

## Technical details
- Edit `src/components/marketing/MarketingHome.tsx` (hero copy, jump labels, new four-engine section, section order/headings) and `src/components/marketing/ChamberPanel.tsx` (engine tag per Chamber).
- New small data file for the four engines (copy + Chamber mapping) under `src/components/marketing/`.
- Reuse existing `SectionHeader`, button utilities and tokens; one engraved `<Illustration variant="spot">` for the new section if a fitting existing asset is available, otherwise none.
- Page title/description in `src/routes/index.tsx` updated to mention the four engines.
- Check in the browser after unlocking with the homepage password, desktop and mobile widths.

## Optional ideas
- A subtle animated diagram of the four engines turning on the foundation.
- An "Engine" filter on the Chambers grid.
