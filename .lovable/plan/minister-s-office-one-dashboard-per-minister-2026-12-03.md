# Minister's Office — one dashboard per minister

## The idea
Each country gets a "Minister's Office": one page per minister that pulls everything GDPVision already knows about their ministry into a single, calm, Light-mode dashboard. The minister signs in and lands on *their* office; Super Admins can open any minister's office (via View-as).

Route: `/console/$code/office/$ministry` (country console, signed-in, scoped to that ministry), with an index `/console/$code/office` listing the Cabinet as portrait cards.

## Page layout (desktop)
```text
┌──────────────────────────────────────────────────────────────────────┐
│ PROFILE BAND  portrait · name · ministry · mandate line · term       │
│               [Ask my Second Brain ▸]  [New report]  [Draft a message]│
├──────────────────────────────────────────────────────────────────────┤
│ TODAY'S BRIEF  3 things that need you · 2 signals · 1 Cabinet item    │
├───────────────────────────────┬──────────────────────────────────────┤
│ MY NUMBERS (KPI tiles)        │ PROBLEMS I'M SOLVING                  │
│ 4–6 tiles: value, target,     │ priority problems from sector dossier │
│ trend sparkline, RAG status,  │ each → status, owner, linked pledge,  │
│ source + <Explain>            │ evidence count                        │
├───────────────────────────────┴──────────────────────────────────────┤
│ MY PROMISES (Ch08) pledge pipeline: on track / at risk / off track    │
├───────────────────────────────┬──────────────────────────────────────┤
│ MONEY & INVESTMENT (Ch04)     │ SIGNALS & REPUTATION (Ch05)           │
│ budget line, pipeline deals,  │ press signals for my ministry, P1     │
│ lender-ready score            │ first, sentiment, drafts awaiting me  │
├───────────────────────────────┴──────────────────────────────────────┤
│ WHAT-IF (Ch03) one shock slider for my sector → GDP / jobs effect     │
├──────────────────────────────────────────────────────────────────────┤
│ CABINET & DELIVERY (Ch06) my next Cabinet items, decisions owed       │
└──────────────────────────────────────────────────────────────────────┘
Right rail (collapsible): ASK — Second Brain chat scoped to my ministry,
with cited answers and "save as report" / "turn into brief".
```
Mobile: profile band, brief, then sections stacked; Ask becomes a bottom sheet.

## The numbers
- Ministry KPIs from `country_kpis` mapped to the ministry (2-decimal, tabular, target and trend, RAG against target).
- Sector share of GDP and growth (Ledger), jobs where available.
- Pledges: count by status, % on time, next due.
- Investment: pipeline value, # lender-ready projects.
- Signals: last-30-day count, P1 items, net tone.
- Every derived figure wrapped in `<Explain>`; illustrative values labelled.

## The action area ("Workbench")
Three tabs in one panel, all grounded in the Second Brain and ministry-scoped:
1. **Ask** — question box → cited answer; follow-ups; pin to brief.
2. **Generate** — templates: Cabinet note, quarterly performance report, investor one-pager, press statement, sector briefing. Output goes to existing approval flows (two-person rule for comms) and exports to PDF.
3. **Analyse** — pick KPIs/period, compare to Caribbean peers (benchmarking), run a scenario; save as report.
Each result shows which Chamber produced it, so the minister learns the system by using it.

## Access
- New per-ministry scope: a country user can be linked to one or more ministries; they see only their offices. Super Admins see all. Reuse existing `sector_minister` role and `has_country_access`.
- Private data stays inside the existing country RLS; no new public surfaces.

## Build order
1. Read-only office: profile band, KPI tiles, problems, pledges, signals (reuses existing data, no new tables). Cabinet index page.
2. Ask rail scoped to ministry (reuse Ask the Ledger / corpus gateway).
3. Generate templates wired to existing comms + report approval.
4. Analyse tab (benchmarks + scenario slider).
5. Ministry-scoped access for minister accounts; Today's Brief.
6. Optional: Puck tour of the Minister's Office.

## Technical details
- Routes under `src/routes/_authenticated/console.$code.office.*`; components in `src/components/office/`.
- One aggregate protected server fn `getMinisterOffice({code, ministry})` in `src/lib/office/office.functions.ts` reading `ministry_profiles`, `ministries`, `country_kpis/points`, `sector_dossiers`, mandate pledges, media items, investment pipeline, cabinet items; called via `useServerFn` + `useQuery`.
- Migration (step 5 only): `ministry_assignments(user_id, country_code, ministry_id)` with GRANTs + RLS, plus `has_ministry_access()` helper.
- Update `docs/map/chambers.md`, run `bun run headers && bun run map`.

## Optional ideas
- Weekly emailed digest of Today's Brief.
- "Handover pack" export when a minister changes.
