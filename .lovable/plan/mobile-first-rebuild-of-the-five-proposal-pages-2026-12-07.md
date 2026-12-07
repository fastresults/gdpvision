# Mobile-first rebuild of the five proposal pages

All five proposals and every client link share one deck, so this work is done once and applies to all of them.

## Approach (recommended): mobile-first rebuild of each section, not patches

Design every section for a 390px phone first, then enlarge it for tablet and desktop. Big diagrams get their own phone layout instead of being shrunk.

## Phase 1: Audit on real phone sizes
- Capture every section of `/present/1` and a client link at 360, 390 and 430 wide, plus tablet (768) and desktop (1440).
- List what breaks: sideways scrolling, tiny text, hard-to-tap controls, clipped diagrams, overlapping players, drawers covering content.

## Phase 2: Shared phone foundation
- One spacing and type scale for the deck: body text at least 16px, headings that scale with screen width, line lengths that stay readable.
- Every tap target at least 44×44px, with space between targets.
- Safe-area padding for notched iPhones. Full-height panels use `dvh` so the browser bar doesn't cut them off.
- No sideways scrolling anywhere; wide content gets its own scroll area with a visible cue.

## Phase 3: Phone layouts for each section
- **Cover and rollout tabs**: stacked layout; tabs become a swipeable segmented row.
- **Personal briefing note**: the four columns become two stacked cards (recipient, then presenter), each with its photo, message and audio player.
- **Foundation**: the carousel becomes one card at a time with swipe; the quote sits under the carousel; the maturity ladder becomes a vertical accordion with the "You are here" rung open.
- **Platform wiring and enterprise map**: on phones, the hub-and-spoke diagram becomes a tappable vertical list running Data → Second Brain → Chambers → Minister's Desk → Ministry OS → e-Government → Activation, with connectors drawn vertically. Tapping a layer opens its detail in a bottom sheet. Desktop keeps the full map.
- **Trust → Growth chain, government shifts**: one column, with the icon spine kept.
- **Ten Chambers and Ministry OS tiles**: a single-column list of cards, or a swipeable row with page dots; each circuit animation is simplified to fit a phone.
- **Second Brain**: the real brain fits the screen width at a fixed aspect ratio, pinch-safe, with the counts underneath.
- **Data & Decision Flow, By Chamber, Vault examples**: the native stacked flow, with `PlaybackStrip` pinned to the bottom of the example.
- **Minister's Desk and Chamber steps**: stacked layout.

## Phase 4: Tours and video
- On phones, "expand" means fullscreen or landscape-friendly playback rather than a wider card, and the chapter list moves into a sheet.
- Play controls stay amber and large. Single-active-audio rules don't change.

## Phase 5: Floating controls
- Ask the Ledger opens as a full-height bottom sheet on phones, and the input stays visible above the keyboard.
- "Back to top" moves so it never overlaps the Ledger tab or the player controls; reading trays become bottom sheets.

## Phase 6: Proof it's bulletproof
- Automated phone checks at 360, 390 and 430 for slot 1 and a client link: no sideways scroll, no tap target under 44px, no text under 14px, no page errors. These are kept as a repeatable script.
- Screenshot every section at phone and desktop sizes for your review.
- Check reduced motion and landscape orientation.

## Technical details
- Tailwind base classes target phones, with `sm:`, `md:` and `lg:` added upward. Remove desktop-first `max-*` overrides.
- A `useIsPhone` / container query split for `EcosystemMap`, `PortfolioFan` and `DataDecisionFlow` renders a separate phone component from the same data in `platform-wiring.ts` and `portfolio-services.ts`, so the content can't drift.
- Bottom-sheet primitive without a portal (the theme tokens still apply).
- Playwright script lives at `scripts/qa/present-mobile.ts`.
- Rule added to `src/components/present/AGENTS.md`: every new deck section ships with a phone layout and passes the mobile check.

## Delivery order
Phases 1–2, then the sections in the order they appear in the deck, then tours, floating controls and QA. Screenshots after each group of sections.
