# Ask the Ledger on every proposal page

## What changes
- The "Ask the Ledger" side panel from your screenshot appears on all five proposal pages and their client links: the vertical "ASK THE LEDGER" tab on the right edge, opening the same panel with suggested questions, voice input, typed questions, cited answers and clear-conversation.
- It answers about Antigua & Barbuda, using the same Second Brain source order as the admin page (corpus first, country context second, live research third).
- A "Open the National Ledger" link sits in the panel header and in the Chamber 01 slide, going to the full Antigua ledger page. Clients without an account see it as "Available in your sign-in workspace" instead of a broken link.

## Who sees what
- Signed-in admins: full panel, including pinning figures.
- Clients on a valid proposal link: can ask questions and hear voice input transcribed; pinning is hidden. Questions per link are capped (default 25) so a shared link cannot run up AI usage. Expired or revoked links show the tab disabled.

## Technical details
- Reuse `AskTheLedger` (`src/components/ledger/AskTheLedger.tsx`) inside a new `PresentLedgerDrawer` mounted once in `PresentDeck.tsx`, so slots 1–5 and `/b/$token` inherit it; it registers with the single-active-audio rule and sits clear of the Back-to-top button and reading tray.
- Add `askLedgerForBriefing` / `transcribeForBriefing` in `src/lib/present/ledger-ask.functions.ts` that verify the signed briefing viewer-pass cookie, enforce the per-link cap (new `briefing_links.ask_count` column, migration with existing grants/RLS), then call the same `.server.ts` helpers the admin ask uses; country fixed to ATG server-side.
- Admins keep the existing protected functions.
- Update `src/components/present/AGENTS.md`; run `bun run headers && bun run map`.
- Verify signed-in on `/present/1` and `/present/5`, and signed-out via a fresh client link and an expired one.
