---
name: briefing-tour-director
description: Direct, scout, script, capture, and render executive-grade 1920x1080 narrated walkthrough tours for whole-administration audiences, grounded in current national news and live data, with story-first value framing, measured element anchors, word-timed camera moves, and briefing-view charts. Use when producing or upgrading national or executive product tours.
---

# Briefing Tour Director

Produce polished, executive-ready 1920×1080 narrated screen-capture walkthroughs that tell one relatable national story, make GDPVision's value and innovation unmistakable, tie directly to current national events and live data, and speak to the whole administration — with every highlight frame measured from live DOM anchors and every camera move landing on the exact spoken phrase.

## References

- `references/narrative-playbook.md` — 5-beat story arc, value contrasts, innovation callouts, multi-role administration lines, and example openers.
- `references/script-checklist.md` — mandatory pre-voicing quality gate.

## Non-negotiable standards

1. **Story-first narrative arc**
   Every tour tells one coherent national story across five beats (see `references/narrative-playbook.md`):
   1. **The moment** — a real, current situation (hurricane season or landfall, a fading GDP driver, a tourism dip, a public-information need, a financing deadline).
   2. **The stakes** — what it means for jobs, revenue, households, and investors, in plain words.
   3. **What GDPVision does** — the specific Chamber(s) that act, shown on screen with data and charts.
   4. **The decision** — what the administration can now decide, and how fast.
   5. **The result** — what changes for the country, framed as capability, never guaranteed growth.

2. **Value and innovation language**
   - Position GDPVision as the **Economic Growth & Development Engine** — the most capable, transformational partner a government can use to strengthen its economy.
   - Every scene includes one concrete **"before vs. with GDPVision"** contrast (e.g., weeks to minutes, scattered spreadsheets to one trusted record, guesswork to sourced scenarios).
   - Name the core innovations explicitly at least once per tour: **Second Brain 2.0**, **sovereign control of data**, **alignment with global measuring bodies**, **live scenario modelling**, and **traceable sources**.
   - Use plain words only: no academic jargon, no guaranteed-growth claims.

3. **Current-events and data scouting (before scripting)**
   - Read the country's latest high-priority press signals already in GDPVision (`intake_items` — P1/P2 GDP and political stories) and current `country_kpis` / index data (read-only).
   - Run a web search for current national context (weather events, sector news, budget or election timing).
   - Pick the single most relevant moment and the Chamber(s) that best answer it, and record sources in the tour script JSON.
   - If nothing timely exists, use a clearly labelled plausible scenario (e.g., *"If a Category 4 hurricane struck tomorrow…"*).
   - Never invent facts presented as real; illustrative figures must carry an on-screen `"Illustrative"` label.

4. **Whole-administration audience**
   - Address **"your government"**, **"your ministries"**, **"your team"** — never only "Prime Minister".
   - Include at least one beat showing a different role benefiting: Cabinet, Finance, the line ministry, communications/press office, or investment agency.
   - Write for a room of officials watching together so every viewer sees their own desk in the story.

5. **Script quality gate (before voicing)**
   Pass every check in `references/script-checklist.md` before recording audio: complete 5-beat arc, one value contrast per scene, current moment sourced or labelled illustrative, multi-role audience, every spoken number visible on screen, no banned words or growth guarantees.

6. **Data & visual readiness audit (before filming)**
   Reject and fix any screen that shows:
   - Empty states, zero counts, or loading skeletons
   - Flat or single-point charts with no visible trend
   - Unfilled tables leaving half the viewport blank
   - Editing or admin chrome (`Add project`, `Remove sample`, `Delete`, `Reset`, QA dock)
   Always film in clean briefing mode (`?present=1`) and label showcase/demo figures clearly as illustrative.

7. **Required visual per scene**
   Every recorded scene must include at least one readable chart, trend, bar, waterfall, heat strip, or funnel alongside its summary metrics — never a bare table or wall of text.

8. **Element-anchored beats (never hand-typed boxes)**
   - Add stable `data-tour-anchor="<id>"` attributes to every panel, chart, metric strip, and card the narrator will reference.
   - Measure every anchor live in Playwright (`scripts/capture_anchors.py`).
   - Abort capture immediately if any required anchor is `null`, zero-sized, or off-screen.

9. **Word-timed multi-move framing**
   - Split each scene's narration into 2–4 short phrases, each paired with a measured `data-tour-anchor` ID.
   - Reuse selected Puck audio when only motion changes. Obtain actual word timestamps; if the gateway returns text only, use a local word-timing engine and inspect uncertain alignments. Proportional timing is an explicitly flagged fallback, never an unreported claim of word synchronization.
   - Store beats with `at` (arrival seconds), `spokenAt`, `anchor`, measured `rect`, and `zoom`. Start the one-second glide before the phrase and arrive no later than the named chart or spoken number. Hold still for at least 1.2 seconds between glides and for the entire relevant explanation.
   - Derive camera and overlay from the same eased rectangle. Fit the complete chart, legend, axis labels, and cited figures; cap zoom at 1.15× and reduce it to 1× for full-height panels.
   - Keep outside dimming at a steady 25%, with 0.5-second entrance/exit fades. Leave target content unobscured; soften and supersample the cutout, and let the outline recede during transit instead of dragging an emphatic box across unrelated content.
   - Reject missing, zero-sized or off-screen anchors, late arrivals, short holds, and clipped transformed boxes before rendering. Use separate captures for content not simultaneously visible; never invent a rectangle or crop off a spoken figure.

10. **Pre-render review stills**
   - Run `render_synced_tour.py --check-only` first to emit one annotated PNG per camera move with the exact spotlight box drawn.
   - Visually inspect the review stills with `code--view` before rendering the full MP4.
   - Run `--preview` to review narrated 480p clips around every glide and its neighboring holds. Inspect actual transition frames as well as arrivals; stills alone cannot approve smooth motion.

11. **Number-on-screen rule**
   - Every figure, percentage, currency value, or count spoken by the narrator must be visibly present inside the highlighted region at that moment.

12. **Voice & delivery**
   - GDPVision uses `google/gemini-2.5-pro-tts`, **Puck · Bright & energetic**, a male, upbeat, confident narrator. Never substitute a different voice without the user's explicit request. Deliver 1920×1080 24fps H.264 (`yuv420p`, `+faststart`), AAC 48kHz stereo with ducked instrumental bed.

## Workflow

1. **Scout news & live data**: query `intake_items` (P1/P2 GDP & political signals) and `country_kpis` read-only, plus web search for current national context. Choose the single most relevant moment and matching Chamber(s), and record sources.
2. **Draft & gate the script**: write the 5-beat story using `references/narrative-playbook.md` and pass every check in `references/script-checklist.md`. Save sources in the tour script JSON.
3. **Prepare capture workspace**: copy `scripts/capture_anchors.py` and `scripts/render_synced_tour.py` into `/tmp/browser/tour-<slug>/`.
4. **Write `capture_spec.json`**: list each scene's URL (`?present=1`), optional click/scroll action, and required `anchors: ["anchor-a", "anchor-b", ...]`.
5. **Capture & verify anchors**: run `capture_anchors.py --spec capture_spec.json --out frames` and confirm zero missing anchors and full data/chart readiness.
6. **Voice & align**: voice each beat, transcribe for word timings, and build `plan.json` mapping each phrase's timestamp to its measured anchor rect from `frames/meta.json`.
7. **Review stills**: run `render_synced_tour.py --plan plan.json --check-only` and inspect `check_frames/*.png` with `code--view`.
8. **Render final assets**: run `render_synced_tour.py --plan plan.json` to render the final 1080p MP4, poster JPEG, and `chapters.json`.
9. **Publish & verify**: upload via `lovable-assets`, register in the app & database, and verify live playback in Playwright.