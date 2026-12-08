# Chief of Staff: answer like a colleague, no buttons

## What went wrong (from the logs and saved records)

Your last message, at 01:09, was spoken: "I need verification that this has been done." Three things then got in the way:

1. Your spoken words were placed in the text box and waited for you to press Send. Speech is never sent on its own today.
2. Because the sentence contained "I need", she filed it as a new work order instead of a question, and stopped to ask you for clarification. The saved record shows it sitting at "needs clarification" with no tasks.
3. She has no memory of the conversation, so "this" meant nothing to her. She could not look at the work she had just finished and tell you.

Also confirmed in the code: her direct answers appear as text only. Her voice is used for plans, mid-task questions and closing summaries, not for answers.

## What you will get

You speak or type. She answers, aloud and on screen, in her own voice. No tabs, no Send for speech, no forms.

```text
You speak or type
      |
She works out what you want, using the conversation so far
      |
      +-- A question, a check, "has this been done?", "what did you find?"
      |       She looks it up herself (national record, KPIs, ministry
      |       library, her own finished and running work), checks her
      |       answer against the sources, and replies. No approval.
      |
      +-- Unclear
      |       She asks one short question aloud and listens for the reply.
      |
      +-- Work that produces and files documents
              She says in one or two sentences what she will do and asks
              "Shall I go ahead?" You say yes. She starts, and rings the
              bell when it is done or when she needs you.
```

### 1. Speech sends itself
- One tap on the microphone starts listening. She detects when you stop talking and takes it from there. No Stop, no Send.
- After she finishes speaking, the microphone reopens for your reply for a few seconds, so a back-and-forth needs no further taps. A visible "Listening" state and the mute toggle stay.
- Typing still works; Enter sends.

### 2. She understands what you mean, not which words you used
- The keyword rule that mistook "I need verification…" for a work order is replaced by her own judgement of each message, read together with the last several turns.
- "This", "that", "the note", "the second one" resolve to what was just discussed or produced.

### 3. She checks things herself and answers
- Any question or check is answered straight away. She may make several look-ups in a row before replying: the national record, KPIs, the ministry library, and the saved state of her own directives (what was asked, what ran, what was filed, what was flagged).
- "Has this been done?" is answered only from saved records: what finished, when, what was filed and where, and what still needs your attention. Links to the documents appear under her reply.
- Before replying she reviews her own answer once against the sources, the same quality check she applies to drafts. If the record does not support an answer, she says so plainly and says what is missing.
- Every answer is spoken as well as shown, in a short spoken form; figures and sources stay on screen.

### 4. Real work still gets one spoken "yes"
- When you ask for something that writes and files documents, she summarises the plan aloud in a sentence or two and asks whether to proceed. A natural yes ("yes", "go ahead", "do it") starts it; a change ("drop the press release", "add talking points") is applied and she confirms again.
- The numbered task cards stay available under "Show the plan" for anyone who wants to edit by hand, but they are no longer in the way.
- Recommended default, and what this plan builds: read-only checks need no approval at all; only work that files documents asks for the yes. Nothing is ever published without the separate ministry approval, as now. If you would rather she start filing work with no confirmation at all, say so and I will remove that step.

### 5. Unchanged
- Time limits: five minutes per task, 30 minutes of work, nothing open after 35 minutes.
- Ministry access checks, the bell, Alicia's voice, quality control of drafts, the audit trail.
- Client links and proposal pages keep the plain Ask the Ledger.

## Build order

1. Conversation memory: save each turn (yours and hers) so she can refer back and so her voice only ever speaks saved text.
2. Her "look into it" turn: understands the message in context, does the look-ups, self-reviews, replies; or hands off to the planner; or asks one question.
3. Spoken replies for every answer.
4. Hands-free microphone: auto-stop on silence, auto-send, reopen after she speaks.
5. Spoken go-ahead for work, with the task cards folded away.
6. Check in the running app as you: the exact sentence "I need verification that this has been done" after a finished run, a follow-up "what did you find?", a KPI question, an unclear request, and a work request approved by saying yes.

## Technical details

- New table `office_chief_turns` (country, ministry, user, role, text, spoken text, sources, linked directive id, created at) with GRANTs, RLS on `has_ministry_access` and own-user rows, in one migration. Turns older than the conversation window are not sent to the model.
- New `converse.server.ts` + `converse.functions.ts` (`requireSupabaseAuth`): one model call with `PERSONA_BRIEF`, recent turns and read-only tools (`ask_ledger`, KPI read, library search, `directive_status` reading `office_directive*` rows through the caller's access). Structured outcome: `answer` | `ask` | `plan`. `plan` calls the existing planner unchanged; `validatePlannerOutput` still gates everything.
- `intent.ts` keyword classifier is retired from routing (kept only as an offline fallback if the model call fails), with tests updated; add a test that "I need verification that this has been done" is not routed to the planner by the fallback either.
- Self-review reuses `review-rules.ts` checks (unsupported figures, missing citations) with one correction.
- `speakDirectiveLine` gains a `turn` kind that reads the saved `spoken_text` of an `office_chief_turns` row; audio cached in `chief-of-staff-voice`.
- Approval: `confirmDirectivePlan` stays the only release. `plan-edit.ts` approval phrases are widened to a short fixed list of natural affirmatives, accepted only as the whole utterance, so a longer mis-heard sentence still cannot start work. AGENTS.md rule updated to match.
- Microphone: silence detection with an `AnalyserNode` in the existing recorder hook (about 1.2 s of quiet ends the turn, 30 s cap); reopen after her audio's `ended` event; never listens while she is speaking; registered with `now-playing.ts`.
- `DirectiveWorkspace` renders one conversation thread from saved turns; `AskTheLedger` (`allowDirectives`) stops routing through `onQuickQuestion`.
- Still to confirm during step 1: whether the existing ledger question function receives earlier turns; the plan does not depend on it.

## Not verifiable by me

I cannot hear audio or speak into the microphone in my checks. I will verify that audio plays and that silence detection fires with a recorded clip, and ask you to confirm how it sounds.
