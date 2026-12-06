# Antigua National Ledger inside every proposal

## What changes
- A new "Antigua National Ledger" slide appears on all five proposal pages (and their client links), directly after the Chamber 01 slide.
- It shows the same live ledger as the admin page: the country header with headline GDP figure and graded answer cells, the GDP visual studio, and Ask the Ledger.
- A clear "Open the full National Ledger" button on the slide, plus a "National Ledger" link in the proposal's on-page navigation, jump to it. Signed-in admins also get "Open live" to the real admin ledger page.

## Who sees what
- Signed-in admins: everything live, including Ask the Ledger.
- Clients opening a proposal link: the same figures and studio, read-only, checked against their valid link. Ask the Ledger shows a short "Ask during your briefing" note instead of running questions, so clients cannot spend AI credit or pin figures.
- Expired or revoked links show nothing from the ledger.

## Technical details
- Extract the header/studio/ask sections from `admin/countries.$code.ledger.tsx` into `src/components/ledger/LedgerShowcase.tsx`; the admin route renders it unchanged.
- Add `LedgerStep` to `PresentDeck.tsx` after `ChamberStep` for 01 (`id="national-ledger"`), country fixed to ATG; shared deck means all slots 1–5 and `/b/$token` inherit it.
- Add public read functions in `src/lib/present/ledger-showcase.functions.ts` that verify the signed briefing viewer-pass cookie before returning overview/viz data; admins keep existing protected functions.
- Update `src/components/present/AGENTS.md`, run `bun run headers && bun run map`.
- Verify signed-in on `/present/1` and `/present/5`, and signed-out through a fresh client link and an expired one.
