# Foundation quote in the right-column white space

The "02 · The foundation" section has a long left column (copy + measuring-bodies carousel) and a shorter right column (Data Maturity Ladder), leaving white space under the ladder. Fill it with a pull quote on the same light-grey page, using ink type and a restrained gold rule.

## Recommended quote (original, attributed to GDPVision — not a fabricated quote from a real person)

> "Growth is not declared. It is decided — one evidence-backed decision at a time. When the record is trusted, Cabinet moves with confidence, investors commit with conviction, and the economy follows."
>
> — The GDPVision principle

Alternatives (pick one if preferred):
1. "Every decision is only as strong as the data beneath it. Trusted data makes confident government; confident government makes growth possible."
2. "Nations do not grow on opinion. They grow on evidence the world can verify."
3. "Reliable data is the first public good of a growing economy: it turns policy into decisions, and decisions into growth."

## Design
- Sits directly below the ladder in the right column, sticky-free, aligned to the bottom of the left column on desktop.
- Large serif italic quote (matches the H2 italic accent), thin gold rule above, small mono uppercase attribution.
- Fades in with the existing `Reveal` animation; respects reduced motion.
- On mobile it stacks after the ladder.
- No new illustration (section already has its artwork); applies to all five proposal pages and client links automatically since they share the deck.

## Technical details
- `src/components/present/PresentDeck.tsx`: wrap the right column in a flex column (`flex flex-col gap-10 h-full`), keep `DataMaturityLadder`, add a `<figure>` with `<blockquote>` + `<figcaption>` beneath it, using `mt-auto` so it settles into the bottom white space on lg screens.
- Only existing tokens (`ink-*`, `gold-500`, `line-200`).
- Verify in browser at 1399px and mobile that the gap is filled without overlap.
