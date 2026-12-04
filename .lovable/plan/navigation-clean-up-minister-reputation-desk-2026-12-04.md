# Navigation clean-up + Minister Reputation Desk

## Part 1 — What I found

- **Public site**: 4 top groups (Platform, Record & Proof, Insights, GDP Events). GDP Events alone holds 12 links, including 9 individual summits, so it dominates the menu. "How it works", "Second Brain", "Sovereignty", "Provenance" and "Measuring bodies" are all jumps to sections of the homepage, spread across two groups.
- **Super Admin**: one flat strip of 16 equal links (Home, Countries, Second brain, Partner API, Caribbean Indices, PR, Media scan, Events Admin, Tours, Pro forma, Users, Invitations, Activity, Configuration, Audit log, GitHub). Daily work and rarely-used system settings sit side by side.
- **Country console**: Brief / Study / Ask / Send, plus the Minister's Office reached separately. Country admin pages (60+ screens across ten Chambers) are reached mainly through the Chambers launcher, not a consistent side menu.

## Part 2 — Recommended structure

One principle everywhere: **group by the job the person is doing**, at most 5 top items, at most ~7 links per panel, rare items pushed into "More" or settings.

### Public top bar (5 items + one action)
```text
Platform        Proof           Insights        GDP Events        Briefing   [Sign in]
 How it works    National Record Business case   Upcoming (next 3)
 Second Brain    Measuring bodies Decision Brief Live summits
 Sovereignty     Provenance      Value calculator All summits →
 The Vault                       Op-eds          Host an event
```
- GDP Events shows only the next three summits plus "All summits"; the full list lives on /events.
- "Briefing" (/present) becomes its own direct link instead of a featured card.

### Super Admin — left side menu in 4 clusters
```text
WORK            CONTENT & DATA      PEOPLE & ACCESS     SYSTEM
 Countries       Second Brain        Users               Configuration
 PR & Media      Caribbean Indices   Invitations         Audit log
 (PR + Media     Tours               Partner API keys    Activity
  scan merged)   Pro forma                               GitHub
 Events Admin
```
- Cluster headings collapse; the current page's cluster opens by default.
- "Home" moves to the logo (already the rule).

### Country workspace — one consistent side menu
```text
Overview (Brief, Minister's Office)
Know        → Ledger, Second Brain/Data, Sovereign Eye, Standards, Global
Plan        → Scenarios, Sector studio, Digital Government, Mandate compact
Invest      → Investments, Investors, Portfolio
Decide      → Cabinet, Executive, Persona Lab
Communicate → Narrative signals, Library, Opposition, Reputation (new)
Settings    → Onboarding, Visuals
```
The same five verbs (Know, Plan, Invest, Decide, Communicate) label Chamber groups on the homepage cards, so public and admin speak the same language.

## Part 3 — Minister Reputation Desk (new)

A "Reputation" panel on the Minister's Desk plus a full page under Communicate.

1. **Mentions feed** — every press story and public social post or comment naming the minister (name plus aliases and title variants), not only the ministry's own accounts. Scored and triaged the same way as Chamber 05's Signal Radar: P1–P4 priority, S1–S5 source tier, reach, sentiment, risk, and a **recommended action** (Respond, Correct the record, Amplify, Brief the minister, Monitor, Ignore), each with a one-line reason.
2. **AI-first replies** — for each mention the AI drafts a reply in the ministry's approved voice, using the Second Brain for facts. Three modes per channel: *Suggest* (draft only), *Approve to send* (default), *Auto-send* only for low-risk categories (thanks, event info, service links). Anything negative, political, legal or about a crisis always needs a named official's approval. Every reply is logged.
3. **Reputation score (0–100)** plus a **Net Sentiment score (−100 to +100)**, NPS-style: share of positive mentions minus share of negative, weighted by source reach and tier (S1–S5). Shown as a dial, a 30-day trend, top drivers (topics lifting or hurting the score) and comparison with the previous period. Each figure opens an Explain panel showing how it was calculated.
4. **Alerts** — a sudden negative spike goes to "Needs you" on the Desk.

### What it depends on
- **Press**: already available, but automatic scanning stays **off** as you asked; the feed fills only when you run or enable scans.
- **Social media (all public mentions)**: X public search is available through a connector (read-only; posting replies on X needs a separate account connection). Facebook/Instagram/TikTok don't offer open search of all public posts, so full coverage there needs a social listening service (e.g. Meltwater, Brandwatch, Talkwalker) with its own subscription. Recommendation: press + X search first, then add one listening service for the other networks; the feed and scoring are built to accept any source.
- **Sending replies** works only on accounts the ministry connects; for other mentions the AI prepares the reply for staff to post.

## Build order
1. Public menu regroup.
2. Super Admin clustered side menu.
3. Country workspace side menu.
4. Reputation data, scoring rules + tests.
5. Mentions feed + score on the Desk.
6. AI reply drafts with approval flow.
7. Connect X search, then a listening service and ministry accounts for sending.

## Technical details
- `NAV_GROUPS` in `src/components/marketing/navigation.ts` stays the single source; events group derives "next 3" from published editions.
- `SuperAdminShell.tsx` nav array becomes grouped `{ cluster, links[] }`.
- New `src/components/country/CountryNav.tsx` driven by a shared chamber-to-verb map also used by `ChamberPanel`.
- Tables: `minister_aliases`, `reputation_mentions` (source, channel, url, reach, tier, sentiment, risk, status; upsert on normalized url), `reputation_replies` (draft, mode, approver, sent_at), `reputation_channel_settings`. GRANTs + ministry-scoped RLS via existing access helpers.
- Priority and recommended-action rules reuse Chamber 05 signal scoring (source tiers, weighted score) rather than a new formula.
- Pure scoring in `src/lib/office/reputation.ts` with unit tests; registered Explain rationale.
- Sentiment/reply drafting via Lovable AI Gateway default model, server-side only; sending via connectors with approval check server-side.

## Optional ideas
- Weekly reputation PDF for the minister.
- Benchmark sentiment against peer ministers in the region.
