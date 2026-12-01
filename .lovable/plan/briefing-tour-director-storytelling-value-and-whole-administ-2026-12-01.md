# Briefing Tour Director: storytelling, value and whole-administration narrative

## Goal
Every walkthrough tells one relatable national story, makes GDPVision's value and innovation unmistakable, ties to what is happening in the country right now, and speaks to the whole administration rather than one leader.

## What changes in the skill

### 1. Story-first narrative standard (new)
Each tour follows a fixed arc, one scene per beat:
1. **The moment** — a real, current situation (hurricane season or landfall, a fading GDP driver, a tourism dip, a press or public-information need, a financing deadline).
2. **The stakes** — what it means for jobs, revenue, households and investors, in plain words.
3. **What GDPVision does** — the specific Chamber(s) that act, shown on screen with data and charts.
4. **The decision** — what the administration can now decide, and how fast.
5. **The result** — what changes for the country, framed as capability, never guaranteed growth.

### 2. Value and innovation language (new)
- Position GDPVision as the Economic Growth & Development Engine: the most capable, transformational partner a government can use to strengthen its economy.
- Every scene names one concrete "before vs. with GDPVision" contrast (weeks to minutes, scattered spreadsheets to one trusted record, guesswork to sourced scenarios).
- Name the innovations explicitly once per tour: Second Brain 2.0, sovereign control of data, alignment with global measuring bodies, live scenario modelling, traceable sources.
- Plain words only; no academic jargon; no guaranteed-growth claims (consistent with saved copy rules).

### 3. Current-events and data scouting (new pre-production step)
Before writing the script:
- Read the country's latest high-priority press signals already in GDPVision (P1/P2 GDP and political stories) and current index and KPI data.
- Use web search for current national context (weather events, sector news, budget or election timing).
- Pick the single most relevant "moment" and the Chamber(s) that best answer it; record sources for every claim.
- If nothing timely exists, use a clearly labelled plausible scenario (for example "If a Category 4 hurricane struck tomorrow…").
- Never invent facts presented as real; illustrative figures carry an on-screen "Illustrative" label.

### 4. Whole-administration audience (new)
- Address "your government", "your ministries", "your team" — never only "Prime Minister".
- Each tour includes at least one beat that shows a different role benefiting: Cabinet, Finance, the line ministry, communications/press office, investment agency.
- Tone works for a room of viewers watching together.

### 5. Script quality gate (new check before voicing)
A checklist the script must pass: story arc complete; one value contrast per scene; current moment sourced or labelled illustrative; multi-role audience; every spoken number visible on screen; no banned words or guarantees.

### 6. Kept as-is
Data readiness audit, charts per scene, measured live anchors, word-timed highlight moves, review stills, upbeat human voice, 1080p spec.

## Applying it
- Update the skill and save it.
- Then (separate step, on your go-ahead) re-script the Antigua Master Walkthrough with this arc, for example a hurricane-season story that moves through Ledger, shock modelling, investment and Cabinet, and record fresh narration.

## Technical details
- Edit `.agents/skills/briefing-tour-director/SKILL.md`; add `references/narrative-playbook.md` (arc, value contrasts, role lines, example openers) and `references/script-checklist.md`.
- Scouting reads `intake_items` / press signals and `country_kpis` read-only; sources saved in the tour script JSON.
- Re-apply the skill after editing.
