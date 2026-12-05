# Minister's Desk → Portfolio Service Systems → E-government

## Intent (as understood)
The Minister's Desk should not be one generic screen. The Second Brain already knows who the actual ministers are (Antigua: 10 ministries, all 10 with a named minister). From each minister's desk hangs a **Portfolio Service System**: a supporting system that automates and streamlines that ministry's duties to citizens (permits, licences, benefits, registrations, complaints), and each one plugs directly into the e-government layer.

```text
Second Brain (ministry & minister profiles)
        │  who holds which portfolio, mandate, programmes
        ▼
Minister's Desk ── one per minister, generated from the Brain
        │
        ▼
Portfolio Service System (per ministry)
   duties → citizen services → automated workflow → service KPIs
        │
        ▼
E-government (service blueprint / PRD, approvals, live status)
        │
        └── outcomes & bottlenecks flow back to the Desk and the Brain
```

## What gets built

1. **Ecosystem map (on /present#platform-wiring)**
   - The Minister's Desk node expands into a fan of **ministry portfolios**, built live from the Second Brain for the selected country (Antigua default).
   - Each portfolio card shows: ministry, its citizen-service duties, and a connector into E-government. The connection line Desk → Portfolio → E-government is drawn so the chain reads at a glance.
   - Clicking a portfolio opens its schematic: duties in, automated steps, services out, linked e-government blueprint and service KPIs.

2. **Portfolio Service System catalogue**
   - A mapping from each ministry type (Finance, Health, Education, Tourism, Agriculture, Public Works, etc.) to its standard citizen services and the automation steps (intake → verify against the Brain → route → approve on the Desk → notify the citizen).
   - Ministries are matched to a type by their mandate; unmatched ministries get a general "services to the public" template, clearly labelled.

3. **Live minister wiring**
   - Public visitors on /present see the shape only: number of ministries and portfolios, ministry types, no names (follows the existing briefing data rule).
   - Signed-in admins see the actual minister's name and ministry, read from the Second Brain.
   - If a ministry has no named minister, the card says "Minister not yet confirmed in the Second Brain" — nothing is invented.

4. **Link to the real desk and e-government**
   - Each portfolio card (for signed-in users) links to that minister's actual desk and to the country's e-government blueprint page, where one exists; otherwise it shows "blueprint not yet drafted".

5. **Walk me through it** gains one step: "Every minister gets a service system wired to e-government".

## Technical details
- Catalogue: `src/lib/present/portfolio-services.ts` (pure: ministry-type matcher, service templates, automation steps) + unit tests for matching and the "no minister → not confirmed" rule.
- Server fns in `src/lib/present/portfolio-services.functions.ts`:
  - public `getPortfolioShape(country)` → counts and ministry types only.
  - protected `getPortfolioMinisters(country)` (`requireSupabaseAuth`, called via `useServerFn` + `useQuery`) → names from `ministry_profiles.minister_profile`.
- UI: extend `EcosystemMap.tsx` desk group with a `PortfolioFan` and a drill node per portfolio in `platform-wiring.ts`; new edges desk→portfolio→egov.
- No new tables in this step. Update `src/components/present/AGENTS.md`, run `bun run headers && bun run map`.

## Optional ideas
- A per-ministry service backlog table so each portfolio system tracks real citizen requests (later step, needs new table).
- A Puck-narrated tour of the portfolio chain once it's live.
