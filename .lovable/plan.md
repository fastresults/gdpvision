# Ask the Ledger and the National Ledger on every proposal

## What changes
- The "Ask the Ledger" side panel from your screenshot appears on all five proposal pages and their client links: the vertical "ASK THE LEDGER" tab on the right edge, opening the same panel with suggested questions, voice input, typed questions, cited answers and clear-conversation.
- Every proposal page gets an "Open the National Ledger" link (in the panel header and on the Chamber 01 slide). It opens the full Antigua & Barbuda ledger page — header, headline figures, graded cells, the GDP visual studio and the same Ask the Ledger tab.
- Both work for anyone viewing the proposal, signed in or not.

## Who sees what
- Anyone on a valid, unexpired proposal link: full use of the tab and the ledger page, with no sign-in. The ledger page opened from a link stays inside that link, so it stops working when the link expires or is revoked.
- Pinning figures and admin-only shortcuts ("Handoff" links into admin tools) are hidden for link viewers.
- Questions per link are capped (default 50) so a shared link cannot run up AI usage; admins can change the cap on the Proposals page.
- Signed-in admins: everything, as today.

## Technical details
- Extract the ledger page body from `admin/countries.$code.ledger.tsx` into `src/components/ledger/LedgerShowcase.tsx` (admin route renders it unchanged, with Handoff).
- New public route `/b/$token/ledger` rendering `LedgerShowcase` for ATG after verifying the link; signed-in `/present/$slot/ledger` for admins.
- `PresentLedgerDrawer` mounted once in `PresentDeck.tsx` (slots 1–5 and `/b/$token` inherit it), reusing `AskTheLedger` with injectable ask/transcribe functions; registers with the single-active-audio rule and sits clear of Back-to-top and the reading tray.
- `src/lib/present/ledger-public.functions.ts`: overview, viz, ask and transcribe functions that verify the signed briefing viewer-pass cookie, fix country to ATG server-side, enforce the per-link cap, and call the same `.server.ts` helpers the admin versions use.
- Migration: `briefing_links.ask_count` and `briefing_proposals.ask_limit` columns (additive, existing grants/RLS).
- Update `src/components/present/AGENTS.md`; run `bun run headers && bun run map`.
- Verify signed-out via a fresh client link (tab, question, ledger page), an expired link (both blocked), and signed-in `/present/1` and `/present/5`.
