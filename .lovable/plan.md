# The Minister's Desk — one working screen

## Why the last passes missed

Each pass added something (charts, a Health ring, a Decisions strip, a Chief of Staff agent) on top of the one before, so the page became a long scroll of panels that you read rather than a desk you work at. A minister's day is not "look at analytics". It is: what has arrived for me, what am I sending out, where do I need to be, what must I sign, what is the press saying, and are my numbers moving. The new design is built around that day, not around the data we happen to have.

## How a minister actually works (design brief)

- Mornings: a 2-minute scan — anything urgent, today's diary, overnight press.
- All day: short gaps between meetings. Every item has to be actionable in one or two clicks.
- Constant flow in and out: papers to sign, Cabinet notes, requests from the PM, press queries; and outgoing statements, briefs, replies, reports.
- Weekly: Cabinet, Parliament, KPI and pledge check-ins.
- They rarely want to go deeper than one level; when they do, it should open beside the desk, not navigate away.

## The new layout (desktop, fits one screen at 1440×900)

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ [photo] Hon. Minister · Finance      Fri 4 Dec      [ Ask or say anything 🎤 ] ☀/☾ │
├──────────────────────────────────────────────────────────────────────────────┤
│  4 Need your signature │ 3 Meetings today │ 2 Press P1 │ 1 KPI off track │ 68% pledges│
├──────────────────────────┬─────────────────────────┬─────────────────────────┤
│ INCOMING                 │ TODAY & THIS WEEK       │ OUTGOING                │
│ [Approvals][Cabinet]     │ 09:00 ▮ Cabinet session │ [Drafts][Sent][Reports] │
│ [Press][Briefs]          │ 11:30 ▮ IMF call        │ • Budget statement  ●   │
│ • Approve PPP note  ▶    │ 14:00 ▮ Pledge review   │   drafting… Chamber 05  │
│ • Cabinet item due Tue ▶ │ ─ To-do ─────────────── │ • Tourism brief  ✓ sent │
│ • Press query: fuel  ▶   │ ☐ Sign Q4 plan (today)  │ • Q3 report  ready ⤓    │
│                          │ ☐ Call PS (Wed)         │                         │
│                          │ Mon Tue Wed Thu Fri     │                         │
│                          │  •   ••   •    •••  •   │                         │
├──────────────────────────┴───────────┬─────────────┴─────────────────────────┤
│ MY NUMBERS (6 KPI tiles: value,       │ COMMS CENTRE                          │
│ sparkline, to target, on/off pace)    │ press tone line · top storyline ·     │
│                                       │ draft queue · [New statement]         │
├───────────────────────────────────────┴───────────────────────────────────────┤
│ TOOLS: [Brief] [Report] [Statement] [Scenario] [Cabinet note] [Investor pack] │
│        Chambers 01 … 10 as small labelled icons                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **Top bar**: who and when, plus an always-visible Ask bar (type or tap the mic). This replaces the large Chief of Staff panel. Whatever the assistant starts appears in Outgoing as "in progress", and anything that needs sign-off appears in Incoming under Approvals.
- **Today strip**: five numbers only, each a filter. Clicking "4 need your signature" filters Incoming to those four.
- **Incoming**: one unified queue with tabs: approvals from the assistant, Cabinet items, P1/P2 press signals, briefs prepared for them. Every row has a single main action (Approve, Open, Respond, Draft reply).
- **Today & This Week**: a day timeline plus a to-do list and a five-day strip. It combines the minister's own appointments and to-dos with dates the app already knows: Cabinet sessions, pledge and deliverable due dates, Cabinet item deadlines. Quick add: "+ Meeting", "+ To-do", or say it to the assistant.
- **Outgoing**: everything leaving the office: drafts, statements, reports, and work the assistant or Chambers are doing, with status (drafting, awaiting approval, sent, ready to download).
- **My Numbers**: six KPI tiles from the current work (sparkline, distance to target, pace, Caribbean rank). A tile opens its trend chart in a side panel.
- **Comms Centre**: the press tone line, the top storyline, the drafts queue for this ministry and a "New statement" button that starts a Chamber 05 draft.
- **Tools**: the six jobs ministers ask for most, plus the ten Chambers, each opening already set up for this ministry.

### Detail without leaving the desk

Clicking any row, tile or diary entry opens a **right-side drawer**: the full brief, the chart, the pledge, the draft with Approve/Edit/Send. Things that currently fill the page — the investment pipeline, the what-if gauge, the full pledge list and the problems/Cabinet tables — move into these drawers or into a "Deep dive" tab, so the desk stays to one screen.

### Look and feel

- Calm, high-contrast, generous spacing; one ministry accent colour; numbers set large in tabular figures; small mono labels.
- Light by default, and the existing Dark ("edit suite") switch stays, restyled for the new panels.
- Coloured dots, never blocks: red means it needs you today, amber means this week, grey is for information.
- Empty states say what to do ("No meetings today — add one or ask the assistant to schedule").
- Mobile/tablet: the same five areas become tabs (In · Today · Out · Numbers · Comms) with the Ask bar fixed at the bottom.

## Build order

1. Diary and to-do storage, plus server functions to add, complete and move items.
2. A combined "desk feed" that assembles Incoming, Outgoing and Today from existing records and the new diary.
3. New desk layout: top bar, Today strip, three columns, Numbers, Comms, Tools.
4. Side drawer for details; move pipeline, what-if, pledges and problems into drawers or Deep dive.
5. Reconnect the Ask bar and voice to the existing assistant, with its results flowing into Incoming and Outgoing.
6. Mobile tabs, both themes, then browser checks at desktop and phone sizes as a signed-in ministry user.

## Technical details

- New table `public.minister_agenda_items` (country_code, ministry_id → ministries, kind `meeting|todo|deadline`, title, notes, starts_at, ends_at, due_on, done_at, created_by). Includes GRANTs to authenticated/service_role, RLS and policies using `has_ministry_access((select auth.uid()), country_code, ministry_id)`, following the pattern of migration 0061.
- `src/lib/office/desk.ts` holds pure functions: `buildIncoming`, `buildOutgoing`, `buildAgenda(dated sources, agenda items, range)`, `todayCounts`. Unit tests cover the rules: sorting by urgency (today/red first), merging Cabinet/pledge dates into the agenda, task status mapped to the In or Out column.
- `src/lib/office/agenda.functions.ts` exposes list/create/complete/delete, protected with `requireSupabaseAuth`, and is called from components with `useServerFn` + `useQuery`.
- Existing `getMinisterOffice` payload, `office_tasks` and `comms_artifacts` are reused, with no change to their shape.
- New components in `src/components/office/desk/`: `DeskTopBar`, `TodayStrip`, `IncomingColumn`, `AgendaColumn`, `OutgoingColumn`, `NumbersWall`, `CommsCentre`, `ToolRail`, `DeskDrawer`. `MinisterOfficeView` becomes the layout shell. Old section components are reused inside drawers where they fit.
- Buttons use `btn-*` utilities; new derived counts get `<Explain>` entries; after the work, run `bun run headers && bun run map`.

## Optional ideas

- Two-way sync with the minister's Google or Outlook calendar, which needs their account connection.
- A "Morning brief" audio summary of the Today strip.
- Delegation: assign an Incoming item to the Permanent Secretary.
