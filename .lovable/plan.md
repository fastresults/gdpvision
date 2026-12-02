# Chamber 09 v2 — "From Blueprint to Live Platform"

Rebuild the Chamber 09 Digital Government Planning Studio tour so it shows the full journey: Second Brain 2.0 data → approved blueprint → a real, auto-produced national e-government site (atg.gdpvision.com). More visuals, more motion and perspective, and every camera move landing on Puck's words.

## Story (five beats, whole administration, Puck voice)

1. **The moment** — citizens, diaspora and investors still queue, print and email to reach government; the Budget and IMF priorities call for digital delivery.
2. **The stakes** — slow services cost investment, revenue and trust; vendor-written plans lock the government in.
3. **What GDPVision does** — Chamber 09 drafts a 10-section blueprint from the Second Brain, with sources, two-person approval and scoped API keys.
4. **The payoff on screen** — atg.gdpvision.com: the same approved data becomes a live public site (live figures stamped "Figures from GDPVision", six audiences, first ten services, governance pages).
5. **The decision and result** — Cabinet, ICT, Finance and the press office each see their desk; months of consultancy become days, under sovereign control. No growth guarantees.

Before vs. with GDPVision contrast in every chapter.

## Chapters (about 8, roughly 4–5 minutes)

1. The moment — why digital services matter now
2. Inside the Studio — the blueprint pipeline
3. Ten sourced sections — section-by-section readiness
4. Governance & connection — approval trail and API keys
5. Brand & national identity — tokens flowing to the site
6. **Live: atg.gdpvision.com** — homepage hero with live figures, audiences
7. **Live: services & governance** — service catalogue, a service page, open-government page
8. The result — one record powering many ministries; export for Cabinet

## New visuals (Light mode, briefing only, `?present=1`)

Added to the Chamber 09 screens, each with a measured tour anchor:
- **Blueprint-to-Platform pipeline** — Second Brain → 10 sections → approval → API → live site, animated flow.
- **Section readiness grid** — 10 sections with source counts and status.
- **Service rollout chart** — first ten services by type (information / application / payment).
- **Audience reach strip** — six audiences the site serves.
- **Data lineage card** — a live site figure (e.g. population 93,659, GDP growth 2.5%) traced back to its Second Brain source.
- Illustrative figures labelled "Illustrative".

## Movement and perspective

- Hold–glide–hold camera, 2–4 moves per chapter, zoom capped at 1.15×.
- Gentle perspective "push-in" and slight parallax on chapter openings; smooth scroll-capture on the live ATG pages (hero → audiences → services).
- Animated transitions between the Studio and the live site (blueprint card morphing into the site), steady 25% shading, soft highlights.
- Real word timing from the Puck audio (local alignment), not proportional fallback; reviewed with stills and narrated preview clips before final render.

## Technical details

- Script: `docs/tours/chamber-09-v2.md`; sources recorded (Budget 2026, IMF Article IV, live ATG counts, atg.gdpvision.com).
- New component `src/components/egov/EgovBriefingVisuals.tsx`, rendered only in present mode on `countries.$code.egov.tsx` and `egov_.$prdId.tsx`.
- atg.gdpvision.com captured read-only with Playwright at 1920×1080 (scrolling sequences); anchors measured by CSS selectors on the external pages.
- Render with `render_synced_tour.py`; upload via lovable-assets as `chamber_09_v2_*`; update `present:chamber-09` in `card_tours`, keeping v1 assets; Puck voice preserved.
- Verify homepage and `/present` playback, chapter seeking, zero page errors.

## Optional ideas

- A "Visit the live site" button in the tour modal linking to atg.gdpvision.com.
- A 60-second social cut of chapters 6–7.
