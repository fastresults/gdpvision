# Chamber 01 · National Data Ledger — story-first walkthrough (v2)

First of ten Chamber walkthroughs. Replaces the current 50-second Chamber 01 tour shown on `/present` with a full story-led production. No length cap; target is quality (expected ~3–4 minutes, 6–8 chapters).

## The story (5 beats, whole administration)

1. **The moment** — a real, current Antigua & Barbuda situation found during scouting (e.g. a tourism or hurricane-season signal from the press scan, or a delayed official figure). If nothing timely exists, a clearly labelled "If tomorrow…" scenario.
2. **The stakes** — Cabinet needs one trusted number fast; today ministries hold different spreadsheets, figures are weeks old and nobody can say where a number came from.
3. **What Chamber 01 does** — one national record of every key indicator, each tied to its source and aligned with global measuring bodies (IMF, World Bank, ECCB, etc.); "Why this number?" traces any figure back to its origin; Ask the Ledger answers questions in plain words; trust signals show freshness and gaps.
4. **The decision** — Finance, the line ministry, the press office and Cabinet all read the same figure in minutes, not weeks.
5. **The result** — a government that speaks with one trusted voice to citizens, lenders and investors (capability framing, no growth guarantees).

Each scene carries one "before vs. with GDPVision" contrast, and the tour names Second Brain 2.0, sovereign data control, global-standard alignment, live scenarios and traceable sources.

## Screens and visuals (must look full and polished)

- Ledger overview with KPI cards and sparklines (10-year trends).
- A headline indicator chart (GDP or tourism arrivals) with source badge.
- "Why this number?" panel open, showing the source trail.
- Trust/freshness view (heat strip of indicator freshness).
- Ask the Ledger answering one real question with cited result.
- Closing frame: same figure shown to Cabinet, Finance and press desks.

Before filming, audit each screen; fill gaps with reversible, tagged showcase rows on Antigua only, and label any illustrative figure on screen.

## Production steps

1. Scout: recent P1/P2 Antigua stories + current KPIs (read-only) + web search; pick the moment, record sources.
2. Write the script; pass the skill's checklist (every spoken number visible on screen).
3. Add `data-tour-anchor` markers to the Ledger panels named above; clean briefing mode (`?present=1`).
4. Fill any missing data; capture 1920×1080 frames and measure anchors (abort on any missing).
5. Fresh upbeat narration per phrase; time each highlight/zoom to the spoken phrase; review stills before rendering.
6. Render 1080p video + poster + chapters; upload; update the `present:chamber-01` tour record.
7. Verify playback and chapter jumps on `/present` in the browser.

## Technical details

- Skill: Briefing Tour Director (capture_anchors.py, render_synced_tour.py, --check-only stills).
- Anchors in `src/components/ledger/*` and `countries.$code.ledger.tsx`; no logic changes.
- Seed rows recorded in `demo_seed_rows`; temporary test-admin access removed afterwards.
- Assets via lovable-assets under `src/assets/tours/`.

## After Chamber 01

You review it; lessons go into the skill; then Chamber 02 follows the same pattern.
