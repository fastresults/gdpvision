# Drill-down platform schematic on /present

## Goal
Turn the current five-box "How the platform is wired" diagram into an enterprise schematic you can drill into, three levels deep, so a viewer can go from the whole platform down to each Chamber and each of its working parts.

## How it works for the viewer

```text
Level 1  Whole platform (today's 5 stages, kept as the overview)
   Second Brain → Ten Chambers → Minister's Desk → Desk systems → Comms
        │ click any stage
Level 2  That stage opened up into its parts
   e.g. Ten Chambers → a 10-tile grid, one tile per Chamber
        │ click a Chamber
Level 3  One Chamber's schematic
   Feeds in (from Second Brain) → Working parts → Outputs → Where results go
```

- A breadcrumb above the diagram ("Platform › Ten Chambers › Chamber 03") lets the viewer step back up.
- An "Expand all" toggle shows the full enterprise map on one large scrollable sheet for print or a projector.
- Lines between boxes show what feeds what, including cross-links (e.g. Chamber 03 scenarios feed Chamber 06 Cabinet Room; Chamber 05 feeds the Comms Centre).

## Level 3 content for each Chamber
Each Chamber card shows, in plain government language:
1. What decision it answers (one sentence).
2. What it draws from the Second Brain (figures, dossiers, press signals).
3. Its working parts (taken from the real build), for example:
   - 01 National Data Ledger: Ask the Ledger, "Why this number", trust signals, data health checks and self-repair.
   - 02 Ministry Growth & Delivery: ministry GDP exposure curve, ministry–sector heat map, sector dossiers, delivery scorecards.
   - 03 Policy Scenario Engine: GDP fan chart, levers, playbooks, sector waterfall, sensitivity tornado, side-by-side compare.
   - 04 Investment & Resilience Studio: threat briefs, exposure ledger, stress test, reallocation, staging timeline.
   - 05 Narrative: signal triage, draft studio, strategy, opposition intelligence, press monitor.
   - 06 Cabinet Room: situation board, decision queue, commitments cockpit, readiness matrix, state-of-the-nation brief, agenda and minutes.
   - 07 Persona Lab: study wizard, citizen segments, Ideal Minister profiles.
   - 08 Mandate Compact: manifesto intake, pillars, pledges, deliverables, scorecards.
   - 09 Digital Government Studio: requirement documents, section drafting, two-person approval, brand, secure sharing, platform connection.
   - 10 Sector Studio: its sector packs and outputs.
4. What it produces and where it goes (Cabinet, Minister's Desk, Comms, back to the Second Brain).

The Second Brain, Minister's Desk, Desk systems and Comms stages get the same Level 2/3 treatment (e.g. Second Brain → sources, documents, national figures, ministry profiles, sector dossiers, citations; Desk → Incoming, Outgoing, My numbers, Diary, Reputation, Tools, Ask bar).

## Audience and safety
- Public page: shows names of parts and how they connect only — no saved records, no table names, no private data, in line with the briefing rule that visitors see shape, never content.
- Labels in plain words; an optional "Technical view" switch (signed-in staff only) adds the system names for each part, for IT and procurement teams.

## Build order
1. Write one catalogue of every stage, Chamber and working part, with its feeds and outputs, checked against the Chamber map so nothing is invented.
2. Build the three-level diagram with breadcrumb, keyboard navigation and reduced-motion support, in the existing light-grey/white/ink/gold style.
3. Add "Expand all" full map view.
4. Keep the two-column governance and GDP-growth bullets below it, unchanged.
5. Check on desktop and mobile in the preview, then review stills with you.

## Technical details
- Catalogue: extend `src/lib/present/platform-wiring.ts` with `WiringNode { id, level, parentId, title, caption, parts[], feedsFrom[], feedsTo[], techNames? }`; Chamber titles still read from `CHAMBERS` to avoid drift; part lists sourced from `docs/map/chambers.md`.
- UI: `PlatformWiringStep.tsx` gains drill state (`path: string[]`), animated SVG connectors computed from measured box positions, and `data-tour-anchor` ids per node so a narrated tour can be filmed later.
- Add a unit test that every catalogue `feedsTo`/`feedsFrom` id resolves and every Chamber 01–10 has ≥3 parts.
- Update `src/components/present/AGENTS.md` with the rule: diagram content comes only from the catalogue.

## Optional ideas
- A narrated Puck tour that walks the schematic top to bottom.
- A downloadable PDF of the full map.
