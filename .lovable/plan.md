# Copyright and ownership notice for GDPVision

Current state: a search of the app found no copyright line, "All rights reserved" or ownership notice anywhere, and no shared site footer.

## Recommended placements (clear, never loud)

1. **Site-wide footer line** on every public page (homepage, /record, Vault, Events, legal pages):
   "© 2026 Adam Anderson. GDPVision™ and all platform content, methods and designs are the intellectual property of Adam Anderson, founder and creator of GDPVision.com. All rights reserved."
   Small mono text, ink-600, thin top rule, light-grey canvas.
2. **Proposal decks and client links** (/present/1–5, /b/<token>): the same line under the closing slide, plus a tiny fixed-free note beside the "Back to top" area is NOT added (keeps it calm). Closing slide also gets "Confidential — prepared for {client}. Not for redistribution."
3. **Tour videos and players**: a one-line caption under each tour player: "Narrated tour © Adam Anderson / GDPVision." (No change to the rendered video files.)
4. **Printed and exported documents** (briefs, PDFs, print views): footer on every page with the same notice.
5. **Signed-in workspace**: one line at the bottom of the side rail, "© Adam Anderson · GDPVision", so it is present but out of the way.
6. **Page metadata**: author and copyright tags in the shared page head, so shared links and search results credit Adam Anderson.

## What it will not do
No banners, pop-ups, watermarks across content, or notices on every card.

## Technical details
- New `src/components/legal/OwnershipNotice.tsx` with `variant="footer" | "compact" | "print"`; year computed at render.
- Mount in `__root.tsx` public shell (excluding signed-in and kiosk routes), `PresentDeck.tsx` closing slide, `TourPlayer.tsx` caption, `WorkspaceRail`, and print stylesheet/document templates.
- Add `meta name="author"` and `copyright` in root head.
- Save the owner name and wording to project memory; add an AGENTS.md rule that ownership text comes only from `OwnershipNotice`.

## Optional ideas
- A short /legal page (terms of use and IP statement) linked from the footer line.
- "GDPVision™" mark next to the wordmark in the header.
