# Add the measuring-bodies carousel under "The foundation" text

## Goal
On every Present page (`/present/1`–`/present/5` and client links), place the measuring-bodies card row (IMF, UNDP, WHO, UNODC… with their indexes) directly under the three paragraphs in the left column of "02 · The foundation", beside the Data Maturity Ladder.

## Recommended approach
Reuse the homepage carousel in a compact "embedded" form rather than copying it, so logos, indexes and sources stay in one place.

- Keep: the ten cards, official logos, index links, "In GDPVision: …" footers, and the round previous/next arrows.
- Drop in this spot: the big section heading and paragraph ("Ten bodies set the measures…") — the foundation copy above already says this, and a second heading would compete with "Growth starts with data the world trusts."
- Replace with one small label: "Built on the world's trusted frameworks", with the arrows aligned to its right.
- Cards sized slightly narrower (~260px) so about two show at once in the left column; visitors scroll or use arrows. No auto-scroll.
- Fades in with the same reveal timing as the paragraphs above.
- On mobile it stacks naturally under the text, before the ladder.

## Technical details
- `src/components/marketing/IndexBand.tsx`: add an `embedded?: boolean` prop. When true, render a `<div>` (not the full-width `<section id="measures">`, avoiding a duplicate id), skip the outer padding/max-width and the large heading/paragraph, show the mono label + arrows, and use `sm:w-[260px]` cards. Homepage and Present2 stay unchanged (default false).
- `src/components/present/PresentDeck.tsx` (#why left column, after the governance paragraph): `<Reveal delay={620}><div className="mt-10 min-w-0"><IndexBand embedded /></div></Reveal>`. `min-w-0` keeps the scroll row inside the grid column.
- Verify on `/present/1` at desktop and mobile widths: row stays within the left column, arrows work, no page errors.
