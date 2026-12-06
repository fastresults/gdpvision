# Five proposal pages (Proposal 1–5), each with its own messages, timer and links

## Recommended approach
Keep one presentation, not five copies. Add five "proposal slots" that all render the same deck, so every feature stays identical automatically and any future improvement reaches all five at once. What differs per proposal is only its data: client name, personal messages, link timer and sent links.

```text
Admin → Proposals hub
  ├── Proposal 1  /present/1  ── messages ── links (/b/<code>) ── timer
  ├── Proposal 2  /present/2  ── ...
  └── ... up to 5
          │
          ▼
   Same presentation deck (all features identical)
```

## What the admin gets
- A new **Proposals** page in Admin listing five cards: client/proposal name, status (draft, live, expired), active links and time left.
- Per proposal: open its preview page (`/present/1` … `/present/5`), edit its own personal briefing note (both photos, recordings, transcripts, Enhance with AI), set the link duration, generate/copy/revoke its links.
- **Timer per proposal**: choose a duration (default 72 hours; options such as 24h, 48h, 72h, 7 days, or a custom date/time). Each generated link records its own expiry; changing the setting only affects new links.
- Client links stay short (`gdpvision.com/b/<code>`); the code knows which proposal it belongs to, so the client sees that proposal's messages.
- Existing `/present` stays and becomes Proposal 1, so nothing you've already recorded is lost.

## Alternatives considered
- Five copied pages: fast to start, but features drift apart and every fix must be made five times. Not recommended.
- Message per link (no proposals): flexible but you'd re-record for every link to the same client.

## Technical details
- New table `briefing_proposals` (slot 1–5, label, client_name, link_ttl_hours, timestamps) with GRANTs, RLS, super-admin policy; seed five rows.
- `briefing_messages`: add `proposal_slot` (default 1, backfill existing rows), new unique key (proposal_slot, slot); old single-column primary key replaced via additive new id + unique index.
- `briefing_links`: add nullable `proposal_slot` (backfill 1); `createBriefingLink` takes slot + TTL from the proposal; rules.ts gains a validated TTL range (1h–30 days) with tests replacing the fixed 72h constant default.
- Routes: `_authenticated/present.$slot.tsx` (super-admin guard, slot 1–5), `/present` redirects to `/present/1`; `/b/$token` loads the linked proposal's messages.
- `PresentDeck` / `PersonalMessageStep` receive `proposalSlot`; all message server fns take it.
- Admin page `/admin/proposals` (absorbs current Briefing links page; old route redirects). Update AGENTS.md briefing-links rule, run `bun run headers && bun run map`.
- Verify: generate links on two proposals, open both signed out, confirm different messages and expiry.
