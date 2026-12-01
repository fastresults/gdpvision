# Chamber 01 — National Data Ledger tour v3

## Where the current tour lives
- On `/present`, in the Chamber 01 step, the "Play tour" card (record `present:chamber-01`).
- Video and poster files: `src/assets/tours/chamber_01_v2_tour_1080.mp4.asset.json` and `chamber_01_v2_tour_poster.jpg.asset.json`.
- Admins can also review it in Admin → Tours (`/admin/tours`).

## Standing rule (all engines, walkthroughs and tours)
- Every narrated tour uses the **Puck · Bright & energetic** male voice (Gemini Pro TTS, `Puck`), with upbeat delivery direction. Saved to project memory and to the Briefing Tour Director and Card Tour Producer defaults.
- Telmadi is cross-checked read-only to confirm its voice setting matches Puck; if it differs, I report it before voicing.

## Story, enlarged (7 chapters, ~3.5–4 min)
1. **The moment** — a current Antigua & Barbuda pressure (sourced news, or labelled illustrative).
2. **The stakes** — scattered numbers cost weeks and trust; jobs, revenue, investors.
3. **Every source in plain view** (new) — the country Data screen: all global sources (IMF, World Bank, ECCB, UN, etc.) listed with freshness and coverage. Before vs. with: hunting across websites vs. one sourced list.
4. **Your government decides what counts** (new) — the on/off switch beside each source; narration explains sovereign control: switching a source off keeps it out of every figure and answer.
5. **Saved to the Second Brain** (new) — the Second brain tab with the live BrainConstellation; spotlight moves from a source → its memories → the Chamber outputs, showing data being kept, traceable and reused.
6. **The ledger at work** — existing GDP trajectory, sector and KPI visuals; Finance, line ministry and communications each see their desk.
7. **The decision and result** — handoff to Scenarios, Press and Cabinet; capability outcome, no growth guarantee.

## Production steps
1. Scout current news and Antigua data (read-only), record sources in the script.
2. Rewrite script; pass the quality checklist.
3. Add `data-tour-anchor` IDs to the sources list, a source toggle, and the brain view on `countries.$code.data.tsx` (briefing mode hides edit/delete chrome; toggles shown but never clicked off during capture).
4. Capture all scenes at 1920×1080; fail if any anchor is missing or the brain is empty.
5. Voice every beat in Puck; transcribe for word timing; 2–4 spotlight moves per chapter.
6. Review stills, render v3 MP4 + poster, upload, update `present:chamber-01` (video, chapters, script incl. `voiceover: Puck`).
7. Verify on `/present` by actually opening and playing the tour, seeking chapters.

## Technical details
- Files: `src/routes/_authenticated/admin/countries.$code.data.tsx` (anchors, present-mode chrome), `src/lib/present-tours.ts` if chapter metadata is mirrored there, new asset pointers `chamber_01_v3_*`, skill defaults for voice.
- Temporary admin access for capture is granted and removed in the same run.
