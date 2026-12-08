# Bring the directive workflow into Ask the Ledger

## Why you saw nothing just now

The directive workflow (spoken confirmation, beep, numbered task cards, approval, live task status, summary, audit trail, time limits) was built into one place only: the **Chief of Staff assistant on the Minister's Desk**. I confirmed this in the code: that panel is the only screen that issues directives.

**Ask the Ledger**, the callout on the National Ledger page you are on now, is a separate question-and-answer drawer. It was never connected to the new workflow, so it still behaves exactly as before: one question, one answer, no bells, no voice, no tasks.

That is my miss. When the specification arrived I left "which chat to convert" as an open assumption, chose the Chief of Staff, and later mentioned Ask the Ledger only as a footnote instead of getting a clear answer from you.

Nothing is broken or lost. The work exists and runs on the Minister's Desk today. It is simply not present where you were looking.

## What I will build

Ask the Ledger gets the same workflow, using the same engine, so both places behave identically.

1. **Two ways to ask, one drawer.** Ask the Ledger keeps its quick answer for simple questions, and gains a **Directive** mode for instructions that need work done. Typed or tap-to-talk, as on the Minister's Desk.
2. **Same experience as the Minister's Desk.** Spoken confirmation in the Puck voice, the beep, numbered task cards you can edit, the exact approval phrase, live task status without reloading, the run summary with links to each output, retry for failed tasks, and the audit trail.
3. **Same limits.** Five minutes per task, everything stopped at 30 minutes, nothing open past 35 minutes. These are enforced in the database, so they apply automatically.
4. **Choose the ministry.** Directives are filed under a ministry, because outputs are saved to that ministry's library and access is checked per ministry. On the Ledger page, a small "For ministry" selector appears in Directive mode, listing only the ministries you can access, and remembers your last choice.
5. **Nothing changes for client links.** Visitors on the five proposal pages and temporary client links keep the question-and-answer drawer only. They can never issue a directive.

## What stays the same

- Quick Ledger questions, citations, confidence, pinning and "Expand this finding".
- The Chief of Staff panel on the Minister's Desk.
- Publication still needs separate ministry sign-off. Approving a plan only starts the work.

## Checks before I report it done

- On the National Ledger page: issue a typed directive, hear-path triggered (confirmation audio and beep requested and played by the page), approve it, watch tasks run live, open an output, see the audit trail.
- Tap-to-talk directive on the same page.
- A signed-out client link still shows question-and-answer only.
- Existing tests plus the build.

I cannot listen to audio myself, so I will confirm the sound is requested and started by the page, and ask you to confirm you hear it.

## Technical details

- Extract the directive body of `ChiefOfStaffPanel` into a shared `DirectiveWorkspace` component taking `{ countryCode, ministryId, ministryName }`, so the Desk and the Ledger render the same code. `ChiefOfStaffPanel` becomes a thin wrapper.
- `AskTheLedger` gains an `allowDirectives` prop (default false). Only `countries.$code.ledger.tsx` passes true; `/b/$token` and `/present/$slot` paths are untouched.
- New protected server fn in `src/lib/office/directives/directives.functions.ts` listing the ministries the signed-in user can issue directives for in a country (via the existing `has_ministry_access` rule), for the selector.
- No schema change: `office_directive*` tables, guard triggers, executor and `enforce_directive_limits()` are reused unchanged.
- Drawer rendering inside Ask the Ledger must not use `DeskDrawer` office tokens; task cards use shared workspace tokens.
- Update `docs/map/chambers.md` (Chamber 01 components) and run `bun run headers && bun run map`.

## Optional ideas

- Country-level directives with no ministry, filed to a national library. This needs a schema and access-rule change, so it is not included.
