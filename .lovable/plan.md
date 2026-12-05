# Minister's Desk section and guided tour on /present

## Recommended approach
Add one new slide to `/present`, placed directly after Chamber 10, built in the exact same pattern as the Chamber slides you selected: eyebrow line, title, italic outcome line, one plain-language purpose sentence, and the same tour player below (expands when playing, shrinks on pause or when another video starts).

Why after Chamber 10: the story then reads "ten Chambers do the work → here is where a minister uses it every morning". It closes the Chamber walk with the human payoff before e-Government and Investment.

## The slide
- Eyebrow: "Minister's Desk · Where the Chambers meet the working day"
- Title: "Minister's Desk"
- Outcome: "Run the ministry from one screen."
- Purpose: "Approvals, Cabinet items, press, diary, your numbers and all ten Chambers in one place, so every decision is one or two clicks away."
- Player with "Open live" pointing to the Antigua Minister's Desk (opens the sign-in for public viewers).
- Added to the Guided Tours index as a same-page jump link and to the side navigation.

## The tour (Puck voice, same five-beat story as the Chamber tours)
1. The moment: a real current Antigua signal from saved P1/P2 stories (e.g. a tourism or budget item), landing on the minister's desk at 8am.
2. The stakes: what is waiting today — approvals, Cabinet paper, a press request — counted from the real saved desk rows.
3. What GDPVision does, in 3–4 plain steps shown in order: Incoming → open detail beside the desk → ask a Chamber → My numbers (KPIs).
4. The decision: sign, delegate or send to Cabinet; Outgoing statement drafted for the press office (a second role benefiting).
5. The result: before = inbox, spreadsheets and phone calls; with GDPVision = one sourced screen for the minister, Chief of Staff and comms team.

Every spoken count appears on screen; any demo figure carries an "Illustrative" label.

## Build order
1. Scout: read Antigua desk data (incoming, outgoing, diary, KPIs) and current P1/P2 stories; pick the ministry with the fullest real desk (default: Finance). Report any empty panels before filming.
2. Add stable tour anchors to the desk panels (Incoming, Outgoing, Diary/To-do, My numbers, Comms, Chambers, Ask bar) and a clean Light-mode presentation view.
3. Write the script and pass the tour quality checklist; share it with you for approval before voicing.
4. Voice with Puck, capture, render review stills and preview, then the final 1080p video with chapters.
5. Register the tour under a new key `present:minister-desk`, add the slide, wire jump links, and verify playback, expand/shrink and chapter seeking in the browser.

## Technical details
- New `MinisterDeskStep` reusing the `ChamberStep` markup/`TourPlayer` props (`cardKey="present:minister-desk"`, `livePath="/console/AG/office/<ministry>"`), inserted after `CHAMBERS.map(...)` in `PresentDeck.tsx`; later slide numbers shift by one.
- Desk is sign-in only, so filming uses an authenticated Playwright session; public viewers see only the recorded video (no private rows exposed on /present).
- `data-tour-anchor` attributes added in the office desk components; no data or logic changes.
- Add `present:minister-desk` to the present-tours test expected keys.
- Update `src/components/present/AGENTS.md` with the slide placement rule.

## Optional ideas
- A shorter 60-second cut for the homepage.
- One tour per ministry desk (Tourism, Health, Education) later, using the same script pattern.
