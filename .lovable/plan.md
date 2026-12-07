# Chief of Staff as a command interface

One directive in, a confirmed task plan, every task run on the server through the existing Chambers, every output filed and reported.

## Starting point (confirmed in the code)

The closest existing chat is the Chief of Staff panel on the Minister's Desk. It already takes a request, calls tools and writes to the Work Board, but it works one message at a time, runs inside the open page, and writes its own drafts instead of calling the Chambers. This plan converts that panel. Ask the Ledger, the Country console Ask page and the proposal pages are left as they are.

## Existing functions to wrap as tools (not rebuilt)

| Tool the agent calls | Existing function | Used for |
| --- | --- | --- |
| Search the Second Brain and corpus | corpus gateway searchers, `memory_objects`, KPIs | Retrieval |
| Ask the Ledger | `askCounsel`, `askCounselDeepResearch` | Cited analysis and numbers |
| Expand a finding | `expoundCounsel` | Policy memo, executive brief, press release, talking points, op-ed |
| Run a scenario | `askAndCreateScenario` (Chamber 03) | Impact modelling, sector shift |
| Ask the ministry brain | `askMinisterBrain` | Ministry-specific questions |
| Draft a ministry document | `generateMinisterArtifact` | Comms drafts |
| Build the growth plan | `generateMinisterPlan` | Response plans |
| Work Board | `office_tasks`, `office_task_events` | Approval items, history |
| File to the library | `ministry_assets`, `ministry_asset_events` | Digital Asset Manager |
| Transcribe | `transcribeAudio` | Voice directives |
| Minister priorities | `src/lib/office/priorities.ts` | Planning context |

Phase 1 begins by reading each function's exact inputs and outputs and fixing this list; any that cannot be called without a signed-in page gets its core moved into a shared server helper, with the original function left behaving the same.

## Conflicts with the current build

1. **"Edge function" executor.** This project runs server code as app server routes, not edge functions, and each call has a time limit. Proposed instead: tasks are rows in the database; a server route claims and runs one ready task per call, then triggers itself for the next. Starting on confirm, it keeps going with the tab closed. A safety sweep restarts stalled runs; its frequency is your decision (every 5 minutes = 288 checks a day; I recommend that).
2. **Signed-in checks.** Existing functions require the user's live session. A background run has none, so the executor records who approved the plan and re-checks that person's country and ministry access before every task.
3. **Voice.** The panel currently holds a live two-way spoken conversation. The spec asks for tap-to-talk with an editable transcript. Proposed: tap-to-talk becomes the composer's microphone; live conversation is removed from this panel. Say if you want both.
4. **Approval of outgoing actions.** Today press statements, Cabinet notes and external actions wait on the Work Board for a separate approval. Proposed: confirming the plan approves drafting and filing only; publishing or submitting still needs that separate approval.
5. **Digital Asset Manager is per ministry, not per person,** and holds uploaded files. Outputs will be saved as documents in the library of the ministry the user is working in, grouped under the directive. A Prime Minister or user with no ministry has no library today; proposed: file under the ministry the desk is opened for, and block filing with a clear message when there is none.
6. **Figures.** The current agent may label figures as illustrative. The spec forbids uncited numbers, so analysis tasks will be rejected and marked "data missing" when a number has no source.
7. **Live status.** Nothing in the app uses live database updates yet; this adds the first use.
8. **Task statuses.** The Work Board uses proposed / awaiting approval / running / done. Directive tasks get their own tables and statuses (queued, running, complete, failed, cancelled, blocked) rather than changing the Work Board.
9. **Audio is not stored today.** Voice directives need a new private storage area for the recordings.

## Phases (stop for review after each)

**Phase 1 — Data model and planner**
- Tables: directives (verbatim text, user, role, ministry, country, audio reference, transcript), plans (versioned, approved by/at), tasks (title, description, tool, inputs, dependencies, expected output, status, attempts, failure reason), outputs, events (audit log). Access limited to the country and ministry the user can already open.
- Planner: loads role, profile, priorities, Second Brain and corpus context; returns structured tasks only; checked against a strict schema, cycle-free, tools limited to the list above; one retry, then an error. Asks one clarifying question when a required input is missing.
- Pure ordering rule: dependencies first, then retrieval → analysis → synthesis → communications → filing. Tests use the spec's example directive and expect its seven tasks in order, including the implied filing task.

**Phase 2 — Task cards and confirmation gate**
- Composer with keyboard and tap-to-talk; transcript editable before sending.
- Numbered task cards: approve, edit, remove, reorder (keyboard and voice commands).
- Beep, then the spoken and written prompt "Thank you. As I see it, these are your tasks and this is the sequence. Would you like me to proceed?" Spoken only for voice directives, in the Puck voice, registered with the single-audio rule.
- Nothing runs until Proceed or "Yes, proceed".

**Phase 3 — Server executor and live status**
- "Stand by for confirmation of task completion."
- Runs in dependency order, passes outputs forward, independent tasks in parallel.
- Per task: time limit, 2 automatic retries, readable failure reason; a failure blocks only its dependents.
- Cards update live from the database; reloading the page restores the run.

**Phase 4 — Filing, audit, retry, cancel**
- Every output saved to the library under the directive with title, type and time; one saved document per task, so a retry never duplicates.
- Completion beep, short summary, links to every output.
- "Retry failed tasks", cancel a run in progress, full audit trail view.

## Technical details

- New files under `src/lib/office/directives/` (`*.functions.ts`, `*.server.ts`, pure `plan-rules.ts` + tests); executor route under `src/routes/api/public/hooks/`, authenticated by the existing hook secret.
- Planner uses `streamResponse` with strict `json_schema` output on the existing agent model; schema re-validated with zod.
- Idempotency: unique key on (task id) for outputs and assets; task claim by atomic status update.
- Realtime via the doorbell trigger pattern only.
- Migration includes GRANTs, RLS (`has_ministry_access` / `has_country_access`) and policies; then `bun run headers && bun run map`.
- `runChiefOfStaffTurn` stays until Phase 3 replaces it.

## Open choices for you

- Convert the Chief of Staff panel (assumed), or a different chat.
- Keep live spoken conversation alongside tap-to-talk, or replace it (assumed: replace).
- Safety sweep frequency (assumed: every 5 minutes).
