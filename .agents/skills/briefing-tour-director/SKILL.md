---
name: briefing-tour-director
description: Direct, capture, and render executive-grade 1920x1080 narrated walkthrough tours with live measured element framing, word-timed camera moves, and briefing-view charts. Use when producing or upgrading high-stakes national or executive product tours.
---

# Briefing Tour Director

Produce polished, executive-ready 1920×1080 narrated screen-capture walkthroughs where every highlight frame is measured from live DOM anchors, every camera move lands on the exact spoken phrase, and every scene shows real data and visuals.

## Non-negotiable standards

1. **Data & visual readiness audit (before filming)**
   Reject and fix any screen that shows:
   - Empty states, zero counts, or loading skeletons
   - Flat or single-point charts with no visible trend
   - Unfilled tables leaving half the viewport blank
   - Editing or admin chrome (`Add project`, `Remove sample`, `Delete`, `Reset`, QA dock)
   Always film in clean briefing mode (`?present=1`) and label showcase/demo figures clearly as illustrative.

2. **Required visual per scene**
   Every recorded scene must include at least one readable chart, trend, bar, waterfall, heat strip, or funnel alongside its summary metrics — never a bare table or wall of text.

3. **Element-anchored beats (never hand-typed boxes)**
   - Add stable `data-tour-anchor="<id>"` attributes to every panel, chart, metric strip, and card the narrator will reference.
   - Measure every anchor live in Playwright (`scripts/capture_anchors.py`).
   - Abort capture immediately if any required anchor is `null`, zero-sized, or off-screen.

4. **Word-timed multi-move framing**
   - Split each scene's narration into 2–4 short phrases, each paired with a measured `data-tour-anchor` ID.
   - Transcribe each rendered voice beat to get word timestamps (or align phrase start times proportionally when word timestamps are unavailable).
   - Drive `scripts/render_synced_tour.py` with one keyframe per phrase so the highlight box and gentle zoom (1.00–1.18×) glide smoothly as each phrase is spoken. Never leave a highlight box static on empty space.

5. **Pre-render review stills**
   - Run `render_synced_tour.py --check-only` first to emit one annotated PNG per camera move with the exact spotlight box drawn.
   - Visually inspect the review stills with `code--view` before rendering the full MP4.

6. **Number-on-screen rule**
   - Every figure, percentage, currency value, or count spoken by the narrator must be visibly present inside the highlighted region at that moment.

7. **Voice & delivery**
   - Upbeat, confident, natural human narrator (e.g. `google/gemini-2.5-pro-tts` `Kore`/`Puck` or `openai/gpt-4o-mini-tts` `marin`/`coral`), 1920×1080 24fps H.264 (`yuv420p`, `+faststart`), AAC 48kHz stereo with ducked instrumental bed.

## Workflow

1. Copy `scripts/capture_anchors.py` and `scripts/render_synced_tour.py` into `/tmp/browser/tour-<slug>/`.
2. Write `capture_spec.json` listing each scene's URL (`?present=1`), optional click/scroll action, and required `anchors: ["anchor-a", "anchor-b", ...]`.
3. Run `capture_anchors.py --spec capture_spec.json --out frames` and confirm zero missing anchors.
4. Voice each beat, transcribe for word timings, and build `plan.json` mapping each phrase's timestamp to its measured anchor rect from `frames/meta.json`.
5. Run `render_synced_tour.py --plan plan.json --check-only` and inspect the generated `check_frames/*.png` with `code--view`.
6. Run `render_synced_tour.py --plan plan.json` to render the final 1080p MP4, poster JPEG, and `chapters.json`.
7. Upload via `lovable-assets`, register in the app & database, and verify live playback in Playwright.