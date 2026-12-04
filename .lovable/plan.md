# Outgoing: group campaign versions instead of listing them as duplicates

## Why it happens
The five rows are not true duplicates. Checked the saved data: they are one Chamber 05 response plan (the CBI / EU ultimatum story) that produced seven channel versions — press release, PM statement, X thread, LinkedIn, Cabinet memo, radio 60s, op-ed lede. Each version is its own draft, and all of them share the same title, story and plan. Outgoing shows one row per version and cuts off the title, so they look identical. Also, "127d ago" means nobody has moved them on since July.

## Fix: one campaign card per plan
- Group outgoing items by their shared plan (falling back to the shared story, then to the title).
- One card per campaign: short title, Chamber, overall status ("5 of 7 drafts · 0 sent"), age, and a row of channel chips (Press, X, LinkedIn, Memo, Radio, Op-ed) each coloured by its own status.
- Click a chip to open that version in the side drawer; click the card to open the whole campaign.
- Counts in the filters (All / In progress / Drafts & ready / Sent) count campaigns, with versions shown in brackets.
- Older than 30 days with no movement is flagged "Stale" in amber.

## Campaign drawer (management)
- Channel list with status, audience, last edit, reviewer.
- Actions per version: Open in Chamber 05, Send for approval, Schedule, Mark sent (with link), Archive.
- Bulk actions: Send all for approval, Archive whole campaign, Archive stale drafts.
- "Add channel" creates a missing version from the same plan (approval-gated as today).
- Real duplicates (same plan and same channel twice) shown with a "Keep newest, archive others" button. Archive is soft (reversible), never a hard delete.

## Prevent future true duplicates
- When drafting a channel version, reuse the existing draft for that plan + channel instead of creating another one.

## Technical details
- Grouping is a pure function in `src/lib/office/desk.ts` (`groupOutgoing`), key = `strategy_id ?? signal_id ?? normalized title`; unit tests for grouping, counts, stale flag and duplicate detection.
- `OutgoingColumn.tsx` renders campaign cards; new `CampaignDrawer` inside the existing no-portal `DeskDrawer`.
- Protected server fns in `src/lib/office/office.functions.ts`: `updateOutgoingStatus`, `archiveOutgoing` (sets `deleted_at`), `archiveDuplicateVersions`; office reads already exclude `deleted_at`.
- Comms draft path upserts on (strategy_id, channel) where not deleted — partial unique index added in a migration after checking no live clashes.
- Buttons use `btn-*` utilities.
