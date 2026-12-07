# Organize the admin navigation

## What's wrong today
- The side menu has 4 vague groups (Work, Content & Data, People & Access, System) with 16 links. Some links sit in the wrong place (Proposals under People & Access, Tours under Content).
- Several working admin pages aren't in the menu at all: Corpus audit, Ledger QA, Scorecards, Documents, Keying audit, Events.
- Each country's 10 Chambers, Minister's Desk, Ledger, Personas, Narrative, Studio and so on (over 60 pages) are only reachable by going into Countries first. There's no menu for them.
- "Users" is the admin home page, so landing on Admin drops you into a list of users instead of an overview.
- There's no search and no recently visited list.

## Recommended approach: task-based menu + country switcher + quick search

```text
┌ Admin ──────────────────────────────┐
│ [ Search admin…            ⌘K ]     │
│ Country: [ Antigua & Barbuda ▾ ]     │
│                                      │
│ Overview            (new home page)   │
│                                      │
│ COUNTRY WORKSPACE  (follows switcher)│
│  Brief · Onboarding · Ledger         │
│  Chambers 01–10 ▸                    │
│  Minister's Desk / Portfolios        │
│  Narrative · Reputation · Personas   │
│  Studio · Scenarios · Investments    │
│                                      │
│ SELL & PRESENT                        │
│  Proposals (1–5) · Tours · Pro forma │
│                                      │
│ ACTIVATION & MEDIA                    │
│  Events Admin · PR & Media · Media scan
│                                      │
│ KNOWLEDGE & DATA                      │
│  Second Brain · Caribbean Indices    │
│  Documents · Scorecards              │
│                                      │
│ QUALITY & AUDIT                       │
│  Corpus audit · Ledger QA            │
│  Keying audit · Audit log · Activity │
│                                      │
│ PEOPLE & ACCESS                       │
│  Users · Invitations · Partner keys  │
│                                      │
│ SETTINGS                              │
│  Configuration · GitHub              │
│                                      │
│ Recent: last 5 pages                 │
└──────────────────────────────────────┘
```

1. **Groups named by what you're trying to do**, each with at most 6 links. Every existing admin page gets exactly one place.
2. **Country switcher at the top.** Pick a country once; the Country Workspace group links straight to that country's Chambers and tools. Chambers 01–10 open as a small sub-list with their numbers.
3. **Quick search (Ctrl/⌘ + K).** Type "ledger", "proposal 3" or "chamber 7" and jump straight there. It searches the same list as the menu, so they never disagree.
4. **New Admin Overview page** as the landing page: a tile per group with short descriptions and a few live counts (pending invitations, active proposal links, events). Users moves to its own page.
5. **Recent pages** list under the menu (kept on this device only) and the current group opens automatically.
6. **Breadcrumbs** on every page show Group › Page (› Country › Chamber).

## Alternatives considered
- **Just rename the groups:** quick but leaves 60+ country pages and the hidden pages unreachable.
- **Top tab bar:** too many sections to fit; worse on laptops.

## Technical details
- One shared admin navigation catalogue (`src/lib/admin/nav.ts`) holding groups, links, keywords and country-scoped routes; the side menu, search, overview tiles and breadcrumbs all read from it.
- Selected country kept in the URL path where present, otherwise remembered locally; country-scoped links built with params.
- Search via the existing `cmdk` command dialog component.
- Move the Users page from `admin/index.tsx` to `admin/users.tsx`; `admin/index.tsx` becomes Overview. Update the "Users" link.
- Add a test that every admin route file appears in the catalogue (or an explicit hidden list), so new pages can't go missing again.
- Fix the inline-styled buttons in `SituationHero.tsx` only if you want (they break the button style rule); not part of this change unless asked.
- Run `bun run headers && bun run map` after route changes.
