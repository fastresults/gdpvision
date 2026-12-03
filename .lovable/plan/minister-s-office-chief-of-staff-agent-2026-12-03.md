# Minister's Office → "Chief of Staff" agent

## The idea
Turn each minister dashboard from a page of charts into a working agent. The minister talks (or types) to a Chief of Staff. It understands the request, chooses the right Chambers, does the work, and keeps a visible record of what is in flight, waiting on them, and done. The charts stay, but as evidence beside the conversation, not as the main event.

## What the minister sees

```text
┌───────────────────────────────────────────────────────────────┐
│ Good morning, Minister · Finance        [● Talk]  [Light/Dark]│
├──────────────────────────────┬────────────────────────────────┤
│  CHIEF OF STAFF              │  WORK BOARD                    │
│  "Prepare a Cabinet note on  │  Needs you (2)  In flight (3)  │
│   the airlift shortfall and  │  Done this week (7)            │
│   a press line."             │  ▸ Cabinet note · Ch06 · 60%   │
│                              │  ▸ Shock test · Ch03 · running │
│  Plan:                       │  ▸ Press line · Ch05 · awaiting│
│   1 Ch03 stress-test   ✓     │    your approval [Approve]     │
│   2 Ch06 Cabinet note  …     │                                │
│   3 Ch05 press line    ○     │  CHAMBER DOCK  01 02 … 10      │
│  [Approve plan] [Change]     │  (each opens its tool,         │
│                              │   pre-filled for this ministry)│
├──────────────────────────────┴────────────────────────────────┤
│ Evidence: KPIs · pledges · pipeline · press pulse (existing)  │
└───────────────────────────────────────────────────────────────┘
```

1. **Talk button** — one press starts a live spoken conversation. The agent speaks first ("Good morning, Minister. Two things need you today…"), can be interrupted, and shows live captions. Typing works the same way.
2. **Agent plan cards** — for each request the agent shows which Chambers it will use and why, then runs them step by step with progress.
3. **Work Board** — three columns: Needs you, In flight, Done. Every item names its Chamber, owner, date and output link. Voice works on it: "What's still open?", "Approve the press line", "Cancel the investor brief".
4. **Chamber Dock** — ten Chamber shortcuts, each opening that Chamber already scoped to this ministry.
5. **Morning brief** — the existing weekly decisions become the agent's spoken opener and the "Needs you" column.

## Rules the agent follows
- Reading, analysing and drafting happen immediately.
- Anything that changes records or goes outside (approving, sending to Cabinet, publishing a statement, changing a pledge) needs an on-screen confirmation, even when asked by voice; existing two-official approvals stay as they are.
- Every answer cites the Second Brain or says it has no evidence; illustrative figures stay labelled.
- The minister only sees and acts on their own ministry; super-admins keep view-as.

## Build order
1. Work Board data and screen (task log, statuses, Chamber links) — useful even before voice.
2. Typed agent: plan → Chamber tools → results on the board, with confirmations.
3. Live voice on the same agent, speaking first with the morning brief.
4. Chamber Dock and dashboard re-layout (conversation + board up top, charts as evidence below), both themes.
5. Browser checks of a real spoken exchange, an approval, a cancel, and desktop/mobile layout.

## Technical details
- New table `office_tasks` (country_code, ministry_id, chamber, kind, title, status: proposed/awaiting_approval/running/done/failed/cancelled, request text, output ref, created_by, timestamps) and `office_task_events` audit log; RLS via existing ministry assignment + `has_country_access`, GRANTs in the same migration.
- Agent: server-side tool-calling loop with `streamResponse` from `@lovable.dev/ai-gateway` (default `openai/gpt-6-astra`); tools wrap existing server fns — ask Second Brain, KPI/pledge reads, Ch03 scenario run, Ch06 Cabinet note, Ch05 comms draft (into existing approval queue), Ch04 investor brief, Ch08 pledge status, Ch02 sector briefing. Write tools return "awaiting_approval" and only execute on a signed-in confirm call.
- Voice: GPT Live (`openai/gpt-live-1.1`) via `connectLive` with client delegation to the same agent loop, following the live-voice skill (relay, hook, Vite adapter, heartbeats, Stop cleanup). Requires signed-in user; one session per press.
- Replace the current `MinisterWorkbench` generate/ask calls (old `ai` SDK) with the new agent; keep existing dashboard sections as the evidence row.
- Unit tests: task status transitions, write-tool confirmation gate, ministry scoping.

## Optional ideas
- Daily scheduled brief prepared before the minister logs in.
- Delegation of tasks to named ministry staff with due dates.
