# /present2 — The Caribbean Growth Briefing

## Why the 404
No earlier message in this project asked for `/present2` (heard as "present-to"), and no such page exists. Only `/present` and `/present-antigua` exist today. This plan creates `/present2` as a new, separate briefing. `/present` stays as it is.

## Point of view
The briefing is told the way a senior economist at a global institution would tell it: start with the region's real constraints, show what tools address them, show how the results match the standards that lenders and investors already use, then show proof.

## Core platform features, grouped into five pillars

```text
                 FOUNDATION: Second Brain 2.0 (trusted data)
   ┌──────────────┬──────────────┬──────────────┬──────────────┐
   │ 1 Decide     │ 2 Forecast & │ 3 Invest &   │ 4 Communicate│
   │              │   withstand  │   finance    │   & inform   │
   └──────────────┴──────────────┴──────────────┴──────────────┘
         5 Show it to the world (public platforms)
```

1. **Foundation: Second Brain 2.0.** Public data the world already trusts (World Bank, IMF, UN, ECCB, CDB) is blended with the government's private records in the Vault. The government holds the switch, two named officials approve anything that leaves the Vault, and every number traces back to its source.
2. **Decide.** The ten Chambers, the National Data Ledger, Persona Lab (testing a policy against stakeholder reactions before launch), Counsel, Explain (every figure can be questioned) and decision journeys.
3. **Forecast and withstand shocks.** Scenario modelling across GDP, jobs and budget, sector shock tests (for example a 30% tourism drop, a hurricane, an oil price spike), and Caribbean index benchmarking (CGX, CHX, CGV, CCX) with Sextant data-quality scores.
4. **Invest and finance.** Investment-readiness packaging of projects (CIPWS / public works), sector dossiers, and capital flows reconciled to GDP. Loan and grant cases are packaged to the standards of the IMF, World Bank, CDB and rating agencies: debt sustainability, fiscal balance and sourced data.
5. **Communicate and inform.** Narrator media monitoring (P1–P4 signal priority, source strength), national, regional and global comms planning, keeping voters informed, and crisis messaging.
6. **Show it to the world.** The eGov pipeline, GDP Events summits (eleven summit series), the partner data API, and public Caribbean index editions.

## Briefing layout (12 chapters, full-screen, keyboard and click navigation)

```text
01 Opening      "Navigating the Caribbean decade" — the region's constraints in 3 figures
02 The gap      Why small island states lose investment and loans: thin, late, untrusted data
03 Foundation   Second Brain 2.0 — public vs private blend, Vault, switch (reuse SecondBrainFeed)
04 Decide       Ten Chambers grid, each tagged to its pillar, with a tour player (reuse tours)
05 Forecast     Interactive shock simulator: choose a sector and a shock size, then watch GDP, jobs and budget react (illustrative values, clearly labelled)
06 Withstand    Crisis playbook timeline: detect → model → decide → communicate → recover
07 Invest       FDI pipeline funnel: opportunity → dossier → readiness check → investor
08 Finance      Loan-readiness checklist mapped to IMF / World Bank / CDB / rating-agency standards
09 Communicate  Comms rings: national → regional → global, with live-style signal priority strip
10 Outward      Public platforms: eGov, GDP Events, data API, index editions
11 Standards    Framework band: measuring-body logos + what each one checks
12 Close        "Growth built on trusted data" — call to action
```

Visual language: the same tone as the homepage and `/present`, with engraved graphite illustrations (one per section), pillar colour accents, slow motion that pauses on click and respects reduced motion, and no horizontal scroll. Copy stays plain, describes economic value first, and never promises growth.

## Technical details
- New route `src/routes/present2.tsx` (public, head metadata), with components under `src/components/present2/`. It reuses `SecondBrainFeed`, `IndexBand` logos, `Illustration`, the tour player and `PlaybackStrip`.
- Content lives in a typed file, `src/lib/present2/chapters.ts`, so the copy can be edited without touching the layout.
- The shock simulator is a pure function, `src/lib/present2/shock.ts`, with illustrative elasticities marked as examples, `<Explain>` rationale entries and a small unit test.
- Public visitors see aggregate counts only (following the existing briefing data rule).
- Run `bun run headers && bun run map`, then check the build and the page in a browser at desktop and mobile sizes.

## Optional ideas
- A link from `/present` to `/present2`.
- A downloadable PDF of the briefing.
