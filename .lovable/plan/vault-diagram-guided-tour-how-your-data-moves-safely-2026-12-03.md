# Vault Diagram Guided Tour — "How Your Data Moves, Safely"

## Recommendation
Build a **live, in-diagram guided tour**, not a video. A gold **Begin the tour** button sits above the diagram on `/vault`. When pressed, Puck narrates step by step while the diagram itself lights up the exact part he is describing — the real shapes, lines and gates the viewer is already looking at. This is clearer than a filmed tour because the viewer stays in place, can pause, go back, or step forward, and everything is always pixel-perfect in sync.

It reuses the same approach already proven on the Data & Decision Flow map: audio-paced steps (each step advances only when Puck finishes speaking, plus a short breathing pause), Begin / Stop, Back / Next, and Replay.

## The story (seven steps, about 3 minutes)
1. **The promise** — "Your data never leaves home." Whole diagram shown, the government firewall outline glows gold.
2. **Public world data arrives** — World Bank, IMF and the other global bodies light up; one-way arrows animate inward only. Point: the country takes in the world's best data without sending anything back.
3. **The firewall** — the perimeter is traced. Everything inside runs on the government's own server, in country.
4. **Private sovereign data joins** — ministry, statistics and revenue feeds light up inside the wall. Point: these records never cross the line.
5. **The Second Brain thinks locally** — brain, local AI and calculations pulse. Methods, models and raw rows stay inside. Before vs. with: scattered spreadsheets and outside consultants holding your data → one trusted record your government owns.
6. **Chambers 01–10 produce answers** — outputs light up one by one; each role (Cabinet, Finance, line ministries, press office, investment agency) sees its desk.
7. **The release gate** — two named officials approve; only cleared findings pass outward, and the blocked items (raw rows, models, methods) are shown stopped. Close: why this is unrivalled — world-standard data, sovereign control, local intelligence and accountable release in one place — framed as capability, never guaranteed growth.

Each step: dim everything else to a steady 25%, highlight the active group, show a short caption card ("Step 3 of 7 — The firewall") so the flow sequence is readable even with sound off.

## Truthfulness
Narration describes the system's design. Where installation depends on a country's deployment (e.g. on-premise server), the wording says "designed to run on your government's own server" rather than claiming it is installed today, as the Vault tour already does.

## Technical details
- `SovereignVaultDiagram.tsx`: add `activeStep` prop; group existing SVG elements (sources, firewall, private feeds, brain, chambers, gate, blocked items) with ids; apply highlight/dim classes and inward-flow animation per step. Respect reduced motion (static highlight, no travelling dots).
- New `VaultDiagramTour` wrapper using `PlaybackStrip` for Begin/Stop/Back/Next/Replay; gold `btn-accent` button. Manual navigation pauses narration; audio errors fall back to timed steps.
- Generate 7 Puck clips (`google/gemini-2.5-pro-tts`, Puck · Bright & energetic), upload via lovable-assets, store pointers under `src/assets/tours/vault-diagram/`. Transcribe each to check no stage directions leaked.
- Script saved to `docs/tours/vault-diagram-tour.md`, passed through the skill's script checklist first.
- Update the decision-playback rule in `AGENTS.md` to include the Vault diagram.
- Verify in the browser: Begin plays through, each step highlights the right group, Stop/Back/Next/Replay work, mobile layout fits, zero page errors.

## Optional ideas
- A filmed 1080p version of the same tour for the `/present` tours index.
