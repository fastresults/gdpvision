# Full Enterprise Map tour, rebuilt (v2)

## What the logs show
There are no playback or page errors. The problem is the production itself. The current 2m 11s tour has 9 chapters and one short sentence per card. The camera mostly sits on a whole card while Puck talks in general terms. It never follows the connector lines, never names what sits inside a card and never shows a "before vs. with GDPVision" picture. It also does not explain why each link matters to someone in your government.

## Goal
A tour of about 4 to 5 minutes that a new minister can watch once and then explain to someone else. Each sentence lands on exactly what is lit up on screen, and the camera moves along the flows rather than jumping from box to box.

## Step 1 — Research before writing
- Read Antigua's real current numbers: Second Brain source and record counts, the 10 ministries and their Ministry OS, the 9 GDP Events, the live Chamber states, and the latest P1 GDP and political stories.
- Run a web search for current Antigua and Caribbean context, such as budget timing, tourism and the hurricane season. This gives the tour one real opening moment. If nothing current fits, the opening uses a clearly labelled "what if" scenario.
- Save every source with the script. Every number Puck says must be visible inside the highlight at that moment.

## Step 2 — A story, not a list (about 14 short segments in 5 beats)
1. **The moment**: a real current pressure, such as a storm forecast or a budget deadline, and how today's scattered figures slow the government's answer.
2. **The stakes**: what a slow answer costs in jobs, revenue and investor confidence.
3. **How it works**, following the map's own lines:
   - national and global measuring-body data flowing into the Brain (the camera follows that line)
   - local ministry records flowing in (the camera follows that line too)
   - Second Brain 2.0 behind the sovereign firewall: what stays inside and why
   - the Ten Chambers, with three of them named individually by zooming into their rows: 01 growth figure, 04 FDI, 09 Cabinet
   - the Minister's Desk: what a Finance officer sees on Monday morning
   - Ministry OS: one portfolio's six workspaces, then the jump to e-government and the citizen
   - Activation: the National, Regional and Global tiers, following the Verified brief → Event → Investor lead → Pledge → FDI flow strip step by step (9 live regional summits; National and Global shown as planned)
   - communications and the feedback loop back into the Brain (the camera traces the return line)
4. **The decision**: the same opening pressure, now answered in minutes, with which office acts at each point (Cabinet, Finance, the line ministry, the press office, the investment agency).
5. **The result**: a slow pull-back to the whole map. The tour describes capability and never promises growth.

Each segment contains one "before vs. with" contrast. The innovations are named: Second Brain 2.0, sovereign control, alignment with global measuring bodies, live scenario modelling and traceable sources. Short pauses between segments let each picture land.

## Step 3 — Movement tied to the words
- Each segment has 2 to 4 camera moves, each tied to a spoken phrase.
- During the tour the map lights up the flow being described (the same highlight as clicking a card), so the lines visibly carry meaning.
- Camera moves are timed from real word timestamps, not estimates.

## Step 4 — Review before release
- Before the final render: a still image for every camera move, plus short preview clips around each move.
- Quality gates: the script checklist, every spoken number visible on screen, no empty or clipped panels, and Light mode only.
- The new video replaces the current one in the same player under the map, keeping the Puck voice and the same pause-to-shrink behaviour. The old video is kept as a backup.
- Playback is checked in the browser: play, jump to chapters, pause.

## Technical details
- Add finer `data-tour-anchor`s in `EcosystemMap.tsx`: each connector path (`wiring-edge-<from>-<to>`), the individual Chamber rows, the firewall boundary, each activation tier, and the FDI flow-strip steps.
- Add a tour-driven highlight hook (for example a `?tourFocus=<groupId>` param, or a capture-time click) so the selected-flow state is captured per segment.
- Capture with `capture_anchors.py` under `/tmp/browser/tour-platform-wiring-v2/` using `?present=1`. Voice each segment with `google/gemini-2.5-pro-tts` Puck. Take word timings from faster-whisper and save them in `timing-evidence.json`, then render with `render_synced_tour.py` (`--check-only` first, then `--preview`).
- Update the `present:platform-wiring` script in `src/lib/present-tours.ts` and the matching `card_tours` row (video, poster, chapters grouped into 6–8). Upload with `lovable-assets`.
