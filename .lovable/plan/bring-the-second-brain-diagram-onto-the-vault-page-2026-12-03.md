# Bring the Second Brain diagram onto the Vault page

## Recommendation
Reuse the exact diagram already shown on the briefing page (public sources → dashed boundary → Second Brain → Chamber 01–10 outputs → Vault, with private government feeds) rather than redrawing it. One shared drawing means both pages always stay in step, and its tooltips and animation come along for free.

## Where it goes on the Vault page
Give it its own full-width section directly after the opening ("Your data never leaves home") and before "A secure foundation for better national decisions". It answers the visitor's first question visually: what comes in from outside, where the line is, and what stays inside government.

- Short heading above it: "Public knowledge in. Government records stay home."
- One plain sentence under it: public sources feed the Second Brain; ministry records stay on government premises; the Chambers turn both into approved reports.
- The existing opening circuit animation stays where it is.

## Small adjustments for the Vault context
- On the Vault page the "Vault" box in the diagram becomes the highlighted "You are here" element instead of a link back to the same page.
- The Second Brain still links to the live brain page.
- Animation pauses for visitors who prefer reduced motion (already supported).
- On phones it stacks top-to-bottom instead of shrinking illegibly.

## Technical details
- `src/components/present/SecondBrainFeed.tsx` already exports `SecondBrainFeed`; add an optional `context?: "present" | "vault"` prop that swaps the Vault `<Link to="/vault">` for a non-link highlighted block when `context="vault"`.
- Render `<SecondBrainFeed context="vault" />` in a new section in `src/routes/vault.tsx` after the hero, with `data-tour-anchor="vault-feed"` so the Vault tour can frame it later.
- Check horizontal overflow at 375px and 1280px; no data/server changes needed (diagram uses static copy only).

## Optional ideas
- Re-record one Vault tour chapter to include the new diagram.
