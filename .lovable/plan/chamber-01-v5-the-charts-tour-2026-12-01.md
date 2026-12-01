# Chamber 01 v5 — "The Charts Tour"

## Goal
Rebuild the Chamber 01 National Data Ledger tour so every primary chart on the Ledger is shown, explained and tied to a real decision, in the same Puck voice and story style. Length grows as needed (estimate 5–6 minutes).

## What is missing today
The v4 script spends one chapter on "the Ledger + charts" and only lingers on the sector treemap. The Ledger studio actually holds eight charts, and the Ask the Ledger panel covered part of the screen while filming.

## Charts to cover (in screen order)
1. Macro strip — headline indicators (growth, debt, inflation, unemployment, HDI)
2. Sector share of GDP treemap + evidence rail (click a sector, sources update)
3. Sector-linked KPI trends (small multiples: Tourism, Other services, Real estate, Financial services…)
4. Sector profiling matrix + a sector dossier opened from it
5. Sovereign capital flows (Sankey: money in vs. out)
6. Debt horizon (fiscal path over time)
7. Ministry × sector heatmap (who owns which part of the economy)
8. Briefing panel trend/waterfall visuals already used in present mode

## New story shape (9 chapters)
1. The moment — homepage Chamber 01 card (kept from v4, shortened)
2. The headline in ten seconds — macro strip
3. What the economy is made of — treemap, then click Tourism to show the evidence rail and sources
4. Is it growing or slipping — small multiples, zoom on two or three sector trends
5. Where to bet — profiling matrix, open one sector dossier (Investment agency's desk)
6. Follow the money — capital flows Sankey (Finance's desk)
7. Can we carry the debt — debt horizon (Finance + lender review)
8. Who acts — ministry × sector heatmap (Cabinet and line ministries)
9. Sources, sovereign switches, Second Brain and the result — v4 chapters 3–5 and 7 condensed into one closing arc

Each chart chapter follows: what you're looking at → the one number to notice (visible on screen) → before vs. with GDPVision → which desk uses it.

## Filming approach
- Close the Ask the Ledger drawer before every chart shot so nothing covers the charts.
- Two to four camera moves per chapter, each landing on the exact chart while Puck names it; gentle zoom so chart labels are readable.
- Review stills checked for every move before rendering; any empty, flat or single-point chart gets fixed or labelled "Illustrative" before filming.
- Replace the tour on the homepage card and `/present` with v5; keep v4 files for rollback.

## Technical details
- Add `data-tour-anchor` ids in `src/components/viz/GdpVizStudio.tsx` wrappers: `ledger-macro-strip`, `ledger-treemap`, `ledger-evidence-rail`, `ledger-kpi-multiples`, `ledger-profiling-matrix`, `ledger-sankey`, `ledger-debt-horizon`, `ledger-heatmap`; plus `ledger-dossier-drawer` on `SectorDossierDrawer`.
- Ensure present mode starts with Ask the Ledger collapsed (or capture spec clicks close).
- Script saved as `docs/tours/chamber-01-v5.md`, passing the Briefing Tour Director checklist; data rechecked read-only from `country_kpis` for ATG.
- Capture with `capture_anchors.py` (click Tourism tile, open dossier), Puck TTS per chapter, word-timed `plan.json`, `render_synced_tour.py --check-only` then full render.
- Upload via lovable-assets; update `src/lib/present-tours.ts` / produced-tour entry and `public.card_tours` row for `present:chamber-01`; verify modal playback and chapter seeking in Playwright.
