# Chamber 09 v4 — "The 2030 Promise"

## Why the current tour fails
The v3 tour opens with abstract claims ("paper queues to sovereign blueprint"), then jumps through charts and numbers. It never says, in plain words, what Chamber 09 is, who uses it, or what problem it solves. There is no main character, no problem that gets solved, and features are named without being shown working.

## The real story (current, sourced)
- UN E-Government Survey 2026 (19 Nov 2026): Antigua & Barbuda ranked 129th in the world, behind nine Caribbean neighbours. Online services score 0.39, against 0.64 for telecoms and 0.72 for skills. The country has the people and the networks; the services are not online yet.
- 26 Nov 2026: The Prime Minister set a 2030 deadline to put every government service online. The ICT Minister said each ministry needs a clear roadmap, government databases must share information, and he will set it out in the coming budget.
- 27 Oct 2026: Digital Transformation Strategy launched with the UN: 10 priority projects by 2030.

This is exactly the problem Chamber 09 exists to solve, and it is happening right now.

## What Chamber 09 is (said plainly in the first 45 seconds)
"Chamber 09 writes your country's digital government plan from your own trusted data, gets it approved by two named officials, and connects it to a live national website that stays accurate by itself."

## Story structure: six chapters, about 5 minutes, Puck voice
Each chapter follows the same easy rhythm so viewers never get lost:
1. Story card (10–15s): what is happening and who is worried.
2. "What Chamber 09 does here" label + the feature working on screen (35–60s), at most 3 smooth highlight moves timed to Puck's words.
3. Before / with GDPVision line and a 2.5s pause with music up.

| # | Chapter | The problem in the story | Chamber 09 feature shown |
|---|---------|--------------------------|--------------------------|
| 1 | The ranking | 129th; online services are the weak spot; 2030 deadline is set | Plain intro of Chamber 09 + simple diagram: Second Brain → plan → approval → live website |
| 2 | Where do we start? | Every ministry needs a roadmap; consultants take months | New plan setup: pick audiences (citizens, businesses, diaspora, investors, civil servants, ministers) and priority services |
| 3 | A plan built on our own facts | Plans usually contradict each other and go out of date | Each plan section drafted from Second Brain with clickable sources; missing evidence shown honestly as a gap; out-of-date sections flag themselves |
| 4 | Who signs off? | Nobody trusts a plan nobody owns | Two-person approval, history of every change, the country's own branding (flag, colours) |
| 5 | Databases that talk | The Minister's example: Trade should see Customs poultry import figures without asking twice | Secure connection keys that let the national website read only approved figures; data stays under government control |
| 6 | The live front door | Citizens and investors need one place to go | Walk through atg.gdpvision.com: figures from GDPVision, the six audience journeys, the first priority services. Close on what the whole administration can now do (capability, never guaranteed growth) |

Every role sees its desk: Cabinet (deadline and approval), Finance (budget roadmap), ICT ministry (connections), line ministries (their services), press office (one public source of truth).

## Visual plan
- Light mode only, filmed in clean briefing mode.
- New story cards: ranking chart (Antigua vs. nine Caribbean neighbours, labelled with the UN source), the three-score bar (0.39 / 0.64 / 0.72), a 2026 → 2030 countdown strip, and the "poultry question" diagram (Customs → shared record → Trade).
- A simple "How Chamber 09 works" four-step diagram reused as a chapter marker so viewers always know where they are.
- Real Chamber 09 screens for every feature, each with a short "What this does" label; nothing shown that is not explained.
- Composite officials' quotes marked "Illustrative"; every number spoken is visible on screen.

## Quality gate before release
- Script passes the tour checklist: complete story arc, one before/with line per chapter, sources recorded, no jargon, no growth promises.
- Every screen checked for blank, empty or loading states before filming.
- Highlights timed to Puck's actual words; review stills and motion previews inspected for every move.
- Playback and chapter jumps checked on both the homepage Chamber 09 card and the presentation page.

## Technical details
- Scout: re-read ATG `intake_items` (P1/P2) and `country_kpis` read-only; record the three sources above in `story.json`. No scans started.
- Verify the saved ATG plan's section count and stage labels from `egov_prd_sections` before the script names a number (stages.ts lists 11).
- Rewrite `src/components/egov/EgovStoryCards.tsx` beats; add `EgovRankingCard`, `EgovCountdownStrip`, `EgovDataExchangeDiagram`, `EgovHowItWorks` (present-mode only, `data-tour-anchor` on each).
- Add anchors where missing on `NewPrdPanel`, `SectionEditor` provenance/gap list, `ApprovalPanel`, `BrandPreview`, `ConnectionPanel`.
- Script in `docs/tours/chamber-09-v4.md`; Puck via `google/gemini-2.5-pro-tts` with the working `generationConfig` setting; word timing via faster-whisper; render with `render_synced_tour.py` (zoom ≤1.1×, holds ≥2.5s).
- Upload new MP4/poster, update `present:chamber-09` in `card_tours` and asset pointers, keep the v3 assets.
