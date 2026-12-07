# Fix: Ask the Ledger breaks for client-link visitors

## What I found

Asking a question on a client link works. It breaks at the next step.

After every grounded answer, the drawer shows five "Expand this finding" buttons: Policy Memo, Executive Brief, Press Release, Cabinet Talking Points and Op-Ed Draft. Pressing any of them runs a second request that still requires a signed-in account. A client-link visitor has no account, so that request is refused and the panel shows an error. You do not see it when testing, because you are signed in as an admin.

Everything else on the public Ledger page already runs through the link's own access check: the charts, sector evidence, capital flows, asking a question, voice dictation and Regenerate. Pin is correctly hidden for visitors.

What I ruled out:
- The question limit. The busiest live link has used 2 of its 50 questions.
- Link expiry. Both live links are inside their 72 hours and not revoked.

Not yet reproduced in a browser as a signed-out visitor; the finding comes from reading the code path and the saved link records. Step 1 below confirms it before anything changes.

## Plan

1. Reproduce on a signed-out client link: ask a question, press each of the five expand buttons, and record the exact refusal.
2. Give visitors a link-scoped version of the expand action, checked the same way as asking a question (valid, unexpired, unrevoked link, or a signed-in admin). Antigua & Barbuda only, like the rest of the public Ledger.
3. Point the five buttons at that version when the Ledger is opened from a client link; signed-in workspaces keep the existing one untouched.
4. Count each generated document against the link's question limit, so a link cannot be used for unlimited AI drafting.
5. Two hardening fixes on the same path:
   - A question that fails (busy AI, timeout) currently still uses up one of the link's questions. Charge only on success.
   - Two questions sent at the same moment can be counted as one. Make the count atomic.
6. When a link expires or hits its limit mid-session, show a plain message ("This briefing link has expired" / "has reached its question limit") instead of a raw error.
7. Verify signed-out on Proposals 1 and 5 and the standalone Ledger page: ask, regenerate, dictate, all five documents, the refine box inside a document, an expired link and a revoked link. Confirm the signed-in workspace Ledger still behaves as before.

## What stays the same

- Pin, hand-off and other save actions remain unavailable to visitors: they write into the government's records.
- Visitors still see only Antigua & Barbuda, and nothing beyond what the public Ledger already shows.
- No change to link length, the 72-hour timer or the admin Proposals page.

## Technical details

- Cause: `ArtifactPanel` calls `expandLedgerAnswer` (`src/lib/ledger.functions.ts`), which uses `requireSupabaseAuth`. `LedgerShowcase` passes briefing overrides for ask/transcribe/viz/evidence/flows but none for expand.
- Add `expandBriefingLedgerAnswer` to `src/lib/present/ledger-public.functions.ts`, guarded by `requireBriefingOrAdminAccess(token)` and the quota; move the shared prompt/generation logic of `expandLedgerAnswer` into a server-only helper both functions call.
- Add an `expandOverride` prop: `LedgerShowcase` -> `AskTheLedger` -> `ArtifactPanel`.
- Quota: replace read-then-write in `consumeBriefingAskQuota` with a single atomic conditional increment (small database function, service-role only), called after a successful answer; pre-check the limit before calling the model.
- Tests: rule test for the quota (limit reached, charged only on success); browser QA script for the signed-out flow.
- Run `bun run headers && bun run map` after adding the server function.
