# Keep the page in place when a tour is played

## What I found

I reproduced the problem on Proposal 1 at your screen size by pressing play and pause on several tours and recording where the page ended up.

1. **Play, then pause, does not return you to where you were.** On Chamber 03, Chamber 07 and the Minister's Desk the page ended up 220–250 px lower than where it started, with the section's heading cut off the top. While the tour played, the player grew to about 1,200 px tall on a 985 px screen, so its top and its controls could not both be seen.
2. **Starting a second tour while one is playing lands you in the wrong section.** With Chamber 03 playing, pressing play on Chamber 04 left the screen showing Chamber 03; Chamber 04's player was pushed almost entirely off the bottom of the screen. This is the "jumps to another part of the page" your users describe.

## Why it happens

- When a tour plays, its section is rebuilt: the heading and description are hidden and the player is enlarged. That changes the height of the whole page (by roughly 280–340 px per playing tour), so everything below it moves.
- Three separate, uncoordinated instructions move the page: one when the player enlarges, one when it shrinks back, and — when another tour starts — a third when the first tour shrinks and the page above the new tour gets shorter. They run as slow animated scrolls that overlap, with a 0.3 second delay on the shrink, so the result depends on timing. That is why it happens "sometimes".
- Nothing remembers where the viewer was when they pressed play, so there is nothing to return to.

## Recommended fix

Stop changing the page at all while a tour plays, and return to a remembered position when it stops.

1. **The tour opens over the page, not inside it.** Pressing play lifts the player into a large centred viewing window above a dimmed page — the same behaviour you approved for "Play tour" on the homepage Chamber cards. The section underneath keeps its exact size and layout, so nothing above or below can shift. The player still visibly grows on play and returns to its small size on pause, end, Close or Escape.
2. **The page remembers the exact spot.** At the moment play is pressed, the position is saved. When the tour pauses, ends or is closed, the page is put back to that position instantly — no animated scroll — and the page is held still while the window is open.
3. **One conductor for all tours.** A single shared controller decides which tour is open. Starting another tour closes the first without moving the page. All of the player's own scroll instructions are removed, so there is only ever one thing in charge of position.
4. **"Walk me through it" and "Begin the tour"** go through the same controller, so they obey the same rule. I found no scroll instructions in the diagram tours (Data & Decision Flow, By Chamber, Vault), but they will be covered by the same check below to prove it.
5. **Phones (admin preview)** keep their existing full-screen player, now using the same remembered-position rule.

## Hardening so it cannot come back

- An automated check added to the presentation's repeatable test: for every tour on the page it presses play then pause, play then lets it finish, play then Escape, and play on one tour while another is playing. After each, the page must be within 2 px of where it started and still showing the same section. Any tour that fails names itself.
- The check runs at your screen size, a smaller laptop size and a large monitor size, with and without reduced motion.
- A written rule for the presentation: tour players never move the page themselves and never change their section's layout.

## Technical details

- New `TourStageProvider` / `useTourStage()` in `src/components/present/`: holds `activeKey`, the saved `scrollY` plus anchor (section id and offset, to survive late image loads), and `open(key)` / `close(key)`. Mounted in `PresentDeck` and `BriefingKit`.
- `TourPlayer`: remove the `wide`-change `scrollIntoView` effect, the `playFromStart` `scrollIntoView`, and the 300 ms delayed collapse; expanded state becomes a `position: fixed` overlay (native `<dialog>` / existing phone full-screen path generalised) with a same-size placeholder left in the flow; close restores via `window.scrollTo({ top, behavior: "instant" })` with `scroll-behavior` temporarily overridden on `.prs-deck`, and body scroll locked while open. Seeking must not close.
- Remove per-section `wide` layout switching (`wide && "hidden"`, `lg:px-8`, grid changes) in `ChamberStep`, `MinisterDeskStep`, `AntiguaBrainStep`, `SovereignCorpusStep`, `PlatformWiringStep`; `onPlaybackChange` now only informs the stage. `LiveFrame` (external sites) keeps its manual enlarge but uses the same save/restore helper.
- Keep the single-active-audio guard (`now-playing.ts`) as is; the stage listens to it so a tour paused by another sound closes without scrolling.
- Homepage `ChamberPanel` already opens its tour in a full-screen window; leave it unchanged.
- Extend `scripts/qa/present-mobile.py` with the position check (reusing the reproduction script) and document the rule in `src/components/present/AGENTS.md`.
- Verify with the reproduction used above: all four measured cases must return to the starting position.

## One thing to confirm

Opening the tour in a window over the page is the reliable way to guarantee nothing moves. If you would rather the player keep enlarging inside its section, I can instead hold the page steady by compensating for the size change — it works, but it is more fragile and the heading still disappears during playback.
