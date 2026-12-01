# Chamber 06 — Cabinet Decisions & Delivery: v2 tour (Light mode, richer visuals, deeper story)

## What is wrong with v1
- Contrast: the Live Session Mode screen films on a full-screen dark background, clashing with the light house style.
- Visual abundance: only three chapters (1m58s), mostly funnel, board and one Sankey; long stretches without charts.
- Script: thin on information, flat tone, little "before vs. with GDPVision", no clear roles beyond the Prime Minister.

## Goal
A 4–5 minute, all-Light-mode, Puck-voiced tour with a chart in every scene, telling one story: a Cabinet decision travelling from agenda to delivered, measured result.

## Story (five beats, illustrative where labelled)
1. The moment — a Cabinet session facing a real current pressure (scouted from press signals, e.g. hurricane-season readiness or a tourism capital project).
2. The stakes — decisions taken, then lost in minutes and emails; ministries unsure who owns what.
3. What GDPVision does — agenda built from evidence, decisions recorded, owners and deadlines assigned, delivery tracked.
4. The decision — Cabinet sees status, risk and money flows on one board and acts the same day.
5. The result — every ministry, Finance, the press office and the investment agency work from one trusted record.

## Chapters (target ~7)
1. Cabinet at a glance — session list, decision counts, delivery-rate trend.
2. Agenda builder — evidence-backed agenda items with linked Chamber outputs.
3. Live Session Mode (Light) — decisions captured in the room, votes and owners.
4. Minutes and decision record — approved minutes, audit trail.
5. Decision-to-Delivery Funnel — stage counts and conversion, overdue items.
6. Delivery by ministry — new ministry heat strip / on-time bars, owner accountability.
7. Money follows the decision — Sovereign Capital Flow Sankey and budget impact; close on outcomes.

## Steps
1. Scout: P1/P2 press signals and Antigua figures (read-only) plus web search; record sources.
2. Light mode: add a light briefing variant (`?present=1`) to Live Session Mode and any other dark panels; leave the normal dark session screen unchanged for live use.
3. Visual richness: in briefing mode only, add charts where screens are thin — delivery-rate trend, ministry delivery heat strip, overdue-by-owner bars, decision-to-budget waterfall — labelled "Illustrative" where data is demo.
4. Data readiness: fill gaps on the Antigua demo records only (tagged, reversible); no empty states or flat charts.
5. Anchors: add `data-tour-anchor` to every panel and chart named in the script.
6. Script: write `docs/tours/chamber-06-v2.md`, pass the quality gate (upbeat, confident, plain words, every spoken number on screen, multi-role lines, no growth guarantees).
7. Produce: capture, Puck narration with word timing, review stills and motion previews, render 1080p.
8. Register: upload, replace the Chamber 06 tour on the homepage card and `/present` (older assets kept), verify playback and chapter seeking.

## Technical details
- Files: `countries.$code.cabinet.session.$sid.tsx` (light briefing variant), `countries.$code.cabinet.index.tsx` / `agenda` / `minutes` (anchors, briefing charts), `src/lib/card-tours-produced.ts`, new asset pointers under `src/assets/tours/`.
- Same renderer and motion standards as Chambers 01–05: zoom cap 1.15×, steady 25% dim, holds ≥1.2s.
- `card_tours` row `present:chamber-06` updated in place.
