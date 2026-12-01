# Chamber 01 Tour from the homepage card — Puck voice

## Recommendation
Build a new **Chamber 01 v4 "Homepage edition"** rather than reusing v3. It opens on the selected homepage Chamber 01 card (the visitor's starting point), then walks into the live Ledger, global sources, on/off controls and the Second Brain, and returns to the card. A small **Play tour** control on the card (upper right) opens it full screen. v3 stays live on `/present` until v4 is approved.

## Story (5-beat arc, whole administration)
1. **The moment** — Homepage card: "Put trusted data behind every economic decision." A lender review is weeks away and the growth figure is being questioned.
2. **The stakes** — Scattered spreadsheets vs. one sourced record; credibility with lenders, ratings and investors.
3. **What GDPVision does** — Ledger trend and KPI charts; 29 global and national sources in plain view; sovereign on/off controls; findings saved to the live Second Brain 2.0.
4. **The decision** — Finance, Statistics and Cabinet each see their desk: compare trends, sources and data strength; a briefing where every figure links to its source.
5. **The result** — Weeks to minutes; one trusted record aligned with global measuring bodies. Capability, never guaranteed growth.
Every scene has one "before vs. with GDPVision" contrast; every spoken number is on screen; illustrative figures are labelled.

## Production (Briefing Tour Director skill)
1. Scout current Antigua & Barbuda press signals and KPIs (read-only) plus a web check; record sources.
2. Write and gate the script with the skill checklist; save it to `docs/tours/chamber-01-v4.md`.
3. Add `data-tour-anchor` IDs to the Chamber 01 card (header, title, outcome, purpose, bullets, screenshot).
4. Capture 1920×1080 scenes in clean `?present=1` mode, fail-fast on missing anchors: homepage card → Ledger header/charts → Sources table → toggles → Second Brain constellation → briefing handoff → back to card.
5. Voice every beat in **Puck · Bright & energetic**; pacing follows Puck's delivery, with 2–4 phrase-timed camera moves per scene.
6. Render review stills, inspect each, then render the MP4, poster and chapters (length set by the story, likely 3–4 min).
7. Upload, register as `present:chamber-01` v4 in Tours, add the **Play tour** control on the Chamber 01 card, and verify it actually plays and seeks.

## Technical details
- Files: `src/components/marketing/ChamberPanel.tsx` (anchors + optional `tourKey` prop opening the existing tour modal), homepage caller passes `tourKey` for Chamber 01 only.
- Voice: `google/gemini-2.5-pro-tts`, `prebuiltVoiceConfig.voiceName = "Puck"`.
- A temporary test admin is used for capture and removed afterwards.

## Optional ideas
- Same card control for Chambers 02–10 as their tours finish.
