# Minister's Growth Plan — one-tap executive paper

## What the minister sees
- A small gold "plan" icon in the header of the **My numbers** panel (and one beside each KPI row). Tapping it opens the paper.
- **Executive summary view (one screen):** a single governing message, three to five headline recommendations, and a compact table of every KPI: today's value, proposed target, direction, confidence. Written in plain, decisive language, McKinsey-style (answer first, then support).
- **Expand for depth:** each KPI unfolds into a full section:
  1. Where we stand (the number, trend, regional comparison)
  2. What we intend (the minister's ambition, in their own voice)
  3. Recommended plan (three moves, owners, 90-day / 1-year / 3-year milestones)
  4. Talking points (five lines ready for press, Cabinet, or a town hall)
  5. Risks and what would change our mind
  6. Evidence (every claim numbered and clickable, showing whether it came from the Second Brain, the ministry's own Library documents, or independent research)
- One engraved pen-and-hatch illustration per section, plus a cover plate, in the house graphite style.
- Actions: **Download PDF**, **Save to Library**, **Send for approval**, and **Refresh research**.

## How it runs, start to finish
```text
Tap icon
  → Gather: KPIs + targets, Second Brain records for this ministry,
            documents in the ministry's Library (text extracted)
  → Deep research: independent web research per KPI (peer countries,
            proven programmes, recent data) with source links
  → Write: AI drafts summary, per-KPI plans and talking points,
            citing only gathered evidence; numbers come from saved data, never invented
  → Review: paper saved as a Draft; minister edits "intention" lines;
            two-person release before it leaves the office
```
- The paper builds section by section with a visible progress line ("Reading your Library… Researching Unemployment…"), so it never looks frozen.
- Once built, it opens instantly; it only rebuilds when the minister taps Refresh. Each version is kept so they can compare.
- Targets missing ("No target set") get a proposed target clearly labelled as a recommendation for the minister to accept or change.

## Design of the paper
- Light paper background, serif headlines, bold aligned numbers (matches the desk number rule), thin rules, numbered exhibits ("Exhibit 3 — Unemployment vs. OECS peers").
- Small charts: trend sparkline, peer bar, target path.
- Illustrations: a fixed set of about eight engraved plates matched to KPI themes (energy, emissions, poverty, health, human development, jobs, trade, cover), generated once and reused, so every paper is beautiful without slow per-run image generation.

## Technical details
- New tables `minister_plans` (ministry_id, version, status draft/approved, summary json, created_by) and `minister_plan_sections` (plan_id, kpi_id, content json, citations json), ministry-scoped RLS matching `office_tasks`, grants in the same migration.
- Server functions in `src/lib/office/plan.functions.ts` with helpers in `plan.server.ts`: evidence gathering via the corpus gateway and Library text, research via the existing fallback waterfall (`fallback.server.ts` → Perplexity → Gemini), writing via the AI Gateway stream with structured output; one section saved as it completes so a cut-off run never re-spends.
- Pure rules in `src/lib/office/plan.ts` (target proposal, confidence, citation numbering) with tests.
- UI: `PlanIcon` in `NumbersWall.tsx`, `MinisterPlanPaper` opened in the no-portal `DeskDrawer` (summary) with a full-page route `/console/$code/office/$ministry/plan` for the expanded read and print layout; PDF via print stylesheet.
- Illustrations through `<Illustration>`; derived figures (proposed targets, confidence) wrapped in `<Explain>`.
- Library documents: text extraction for PDF/Word on upload, stored alongside the file record, so the paper can read them.

## Optional ideas
- Narrated Puck audio briefing of the summary.
- Weekly "what changed" note when KPIs move.
