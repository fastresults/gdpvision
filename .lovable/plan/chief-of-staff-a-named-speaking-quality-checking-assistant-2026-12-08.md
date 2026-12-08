# Chief of Staff: a named, speaking, quality-checking assistant

## What I found when I went back

I re-read your original specification line by line against what is built.

What the specification asked for and is built: one directive, a numbered task plan, your approval before anything runs, server-side execution, live task status, filing to the library, retry, cancel, audit trail, time limits.

Where I missed your purpose:

1. **Wrong home.** You were converting the chat you use, Ask the Ledger. I built it on the Minister's Desk and only connected Ask the Ledger today.
2. **Wrong name.** It still says "Ask the Ledger" with a "Directive" tab. It should simply be the Chief of Staff.
3. **A mechanism, not a person.** She has no character. Today she is a form that produces task cards.
4. **Almost silent.** The voice plays only when you speak a directive. Typed directives get a short electronic beep and nothing else. That is why you heard no voice and no bell.
5. **Not interactive once work starts.** She can ask one question before planning. During the work she cannot stop, ask you, and wait. If evidence is missing she writes "data missing" and carries on.
6. **No quality control.** Nothing checks a draft before it is filed.
7. **The voice is male.** The recorded prompts use the tour narrator voice.

Items 3 to 7 were not written in the specification, but they are clearly what you meant, and I should have asked instead of building the literal reading.

## What I will build

### 1. She is called Chief of Staff, everywhere you work
- On every signed-in page, the "Ask the Ledger" callout, its side tab, heading and buttons become **Chief of Staff**.
- One conversation, no "Quick answer / Directive" tabs. You speak or type; she decides: a simple question gets a cited answer straight away, an instruction becomes a task plan for your approval.
- Proposal pages and client links keep the visitor question-and-answer drawer under its current name, with no directives. Tell me if you want those renamed too.

### 2. A defined character
One written character brief that every part of her uses (planning, questions, summaries, spoken lines):
- Highly organised: numbered, ordered, nothing left hanging.
- Exacting: will not pass work she has not checked.
- The best-informed person in the country: answers from the national record first, and says plainly what the record does not hold.
- Direct and courteous, short sentences, addresses you by role.
- Never invents a figure. Never claims work is done that is not.

### 3. Quality control before anything is filed
Every analysis and draft passes her review before it is saved:
- Every figure carries a source from the national record.
- The work answers the task as you approved it.
- Dates, names and numbers agree across the documents in the same directive.
- Gaps and weak evidence are listed, not buried.

If a draft fails, she sends it back once for correction. If it still fails, it is filed marked **Needs your attention** with her reasons. Passed work is marked **Checked by Chief of Staff**. The summary shows which is which.

### 4. She stops and asks, then waits for you
When she meets a gap that only you can close (which programme, which year, which audience, a figure the record does not hold), she:
1. Pauses that task. Other tasks that do not depend on it keep running.
2. Rings the bell and asks one precise question aloud and on screen, with the reason she needs it.
3. Waits for your typed or spoken answer, then continues with it and records it in the audit trail.

She asks only when the record cannot answer. Anything she can find herself, she finds.

### 5. A natural female voice, every time
- All her lines are spoken, for typed and spoken directives alike: plan ready, questions, stand-by, completion summary.
- Questions and summaries are generated as speech at the moment they are needed, so she says the actual question, not a stock phrase.
- First step of the build: I produce three short samples of female voices saying her opening line, and you choose one before it goes in.
- A mute button for meetings. Muted, the bell and on-screen text still appear.
- The tour narrator voice stays as it is for tours and walkthroughs; this voice is hers alone.

### 6. A bell whenever you are needed
A clear bell (replacing the electronic beep) rings when:
- the plan is ready for approval,
- she has a question,
- the work is finished,
- something failed or was stopped.

It rings on any signed-in page where her panel is open, and the side tab shows a marker so you see it if you were looking elsewhere.

### 7. Time limits, kept
Your limits stay: 5 minutes per task, all work stopped at 30 minutes, nothing open past 35 minutes.
- While a task waits for your answer, its 5-minute clock is paused.
- She waits up to 3 minutes for an answer. With no answer she continues, states the gap in the work, and marks it Needs your attention.
- The 30 and 35 minute limits do not pause.

## Order of work
1. Voice samples for you to choose; bell sound.
2. Rename and single conversation on all signed-in pages; she speaks every line; bell on every attention moment.
3. Character brief applied to planning, answers and summaries.
4. Mid-work questions: pause, ask, wait, continue.
5. Quality control review and the Checked / Needs your attention marks.
6. Full run-through from the National Ledger page: typed and spoken directive, a question mid-work answered, one left unanswered, a draft sent back by her review.

I cannot hear audio myself. I will confirm each sound is produced and played by the page and ask you to confirm how it sounds.

## Technical details
- Naming: `AskTheLedger` gains a `persona` label used when `allowDirectives` is set; visitor paths (`/present`, `/b/$token`) untouched. Tabs removed; an intent router (pure rule plus the planner's existing clarification path) sends input to `askTheLedger` or `issueDirective`. The Minister's Desk `ChiefOfStaffPanel` shares the same component.
- Character brief: one constant in `src/lib/office/directives/persona.ts`, injected into planner, tool prompts, reviewer and summary prompts.
- Mid-run questions: migration adds task status `needs_input` plus `question`, `question_reason`, `answer`, `asked_at`, `answered_at` on `office_directive_tasks`; the guard trigger allows only `needs_input → queued` by a signed-in user with an answer. Tools may return a typed "need input" result; `run-rules.ts` treats `needs_input` as non-terminal and non-blocking for independent tasks. `enforce_directive_limits()` excludes paused time from the 5-minute budget and releases a question after 3 minutes with the gap recorded. New fn `answerDirectiveTaskQuestion`; events `task_question_asked`, `task_question_answered`, `task_question_timed_out` worded in `audit.ts`.
- Quality control: `review.server.ts` with pure checks (uncited figures, missing sections, cross-document mismatches) in `review-rules.ts` plus one model review against the approved task; one revision attempt inside the same task budget; `qc_status` and `qc_notes` on `office_directive_outputs`; filed asset tagged accordingly.
- Voice: runtime speech through the Lovable AI Gateway in a protected server fn (`speak.functions.ts`), text capped and cached per text hash in private storage; stock lines pre-generated as assets. Client plays through `cues.ts` under the single-active-audio rule. Bell is a short recorded asset.
- Tests for each new pure rule (intent routing, needs-input ordering, pause accounting, review checks, audit wording). `bun run headers && bun run map` after new fns and migration.
- Memory: record that the Chief of Staff uses her own female voice, separate from the tour narrator rule.
