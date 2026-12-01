# Master Walkthrough v3 & Briefing Tour Director Roadmap

- [ ] 1. Add `usePresentMode()` helper + hide edit/admin buttons in `?present=1` + add `data-tour-anchor` markers on Executive, Ledger, Scenario, Investment, Persona Lab, Cabinet screens.
- [ ] 2. Add briefing-only visual panels (`?present=1`) built from live data:
  - Ledger: 10-year GDP trend with sector stacked area & KPI sparklines
  - Shock: baseline vs shock vs offset trajectory + sector waterfall
  - Investment: pipeline by sector bars, capital by stage, readiness rings
  - Persona Lab: concern heat strip by stakeholder group
  - Cabinet: decisions-to-commitments funnel with delivery status
- [ ] 3. Audit & fill any missing Antigua showcase data (multi-year KPI history, curved shock trajectory if needed), tagged & reversible.
- [ ] 4. Create & apply the new `briefing-tour-director` skill (SKILL.md + updated `capture_anchors.py` + `render_synced_tour.py` with measured boxes, word-timed multi-move keyframes, and review stills).
- [ ] 5. Re-capture, re-voice, transcribe for word timings, verify check-frames, render 1080p Master v3 video + poster, upload via `lovable-assets`, update `src/lib/present-tours.ts` and `public.card_tours`.
- [ ] 6. Verify live playback on `/present-antigua` in Playwright, check build-errors.log, run tests, commit.