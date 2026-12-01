# Chamber 01 — synchronized chart framing

This is a motion-only refinement of the 11-chapter v5 Charts Tour. Puck's existing narration, source captures, and illustrative labels are preserved; no additional growth claims or data changes are introduced.

## Verified diagnosis
- The old renderer interpolated across whole phrases, without stationary explanation holds.
- The dim layer switched on/off when a spotlight appeared/disappeared.
- The old camera and overlay actually shared a crop transform; edge clamping alone did **not** explain misalignment. However, full-height chart rectangles were zoomed beyond the available viewport, clipping their bounds.
- The final Second Brain rectangle was hand-entered and excluded its counts. It is now measured from `record-brain-with-counts` and includes the graphic and all three totals.
- The gateway transcription returned text without word timestamps. Local `faster-whisper/base.en` supplied actual word timestamps; the saved evidence is in `puck-word-timings.json`. No proportional fallback was used.

## Motion contract
- Start each chapter on its relevant chart.
- Hold the chart completely still while it is described; do not animate just to fill time.
- Where the narration changes targets, glide for exactly one second and land by the named phrase. Retain at least 1.2 seconds of stillness between moves.
- Keep dimming at 25% outside the target, clear inside; fade in/out over 0.5 seconds at chapter edges.
- Derive image and overlay from the same floating-point transform; reduce zoom to fit complete target rectangles and cap it at 1.15×.
- Supersample soft-edged outlines and cutouts; reduce the outline emphasis during travel.
- Validate all frames, arrivals, anchor dimensions, and dwell intervals before rendering.

## Reproduction
Place the original `frames/` and `audio/` beside `plan.json`. Run the renderer bundled with Briefing Tour Director:

```text
python render_synced_tour.py --plan plan.json --check-only
python render_synced_tour.py --plan plan.json --preview
python render_synced_tour.py --plan plan.json
python -m unittest discover -s scripts -p 'test_*.py'
```

The preview mode emits short narrated 480p reels containing every transition plus adjacent holds. Final delivery is 1920×1080, 24fps, H.264 yuv420p, faststart, AAC 48kHz stereo, with a ducked instrumental bed.

## Scope
Only Chamber 01's produced tour is replaced. Other tour productions on the series roadmap remain separate work. The refreshed reusable skill is the standard for future tour requests.
