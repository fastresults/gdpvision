# Homepage positioning: GDPVision — The Economic Development Engine

## Recommended approach
Lead with one idea and make every section below prove it. The headline names what GDPVision is; the paragraph says what the engine does, for whom, and why government stays in control. Each later section then reads as one part of the engine (fuel, workings, output, safeguards, proof), so the page flows as a single argument instead of separate pitches.

Naming: keep the brand as "GDPVision" (logo, eyebrow, body) and make "The Economic Development Engine" the title. The two read together as "GDPVision · The Economic Development Engine". (If you want the visible brand shortened to "GDP", say so and I'll adjust the plan.)

## Hero (top of page)
- Eyebrow: `GDPVision · Under government control`
- Headline: **The Economic Development Engine**
- Supporting paragraph:
  "GDPVision turns a country's data into economic progress. It brings every ministry's figures into one trusted record, tests policy and investment choices against GDP, jobs and the budget before money is committed, and follows each decision through delivery. Each country runs its own engine, in an environment its government controls."
- Removes the unclear "Rehearse means…" sentence.
- Rotating Cabinet questions stay; label "How GDPVision prepares the decision" becomes "How the engine prepares the decision".

## Section-by-section alignment
| Section | Today | Proposed role and copy direction |
|---|---|---|
| Ten Chambers | "Govern with confidence. Turn national priorities into economic progress." | "Ten Chambers. One engine." Each Chamber is a working part, from understanding the economy to delivering results. Lede shortened to two sentences. |
| Country value estimate | "See what each Chamber could deliver…" | "See what the engine could deliver in your country." Assumption wording kept. |
| Second Brain 2.0 | One trusted national record | Framed as the engine's fuel: "Every decision runs on one trusted national record." |
| Question to delivery (5 steps) | Unchanged steps | Framed as how the engine works: understand, test, decide, deliver, measure. Step text kept. |
| First engagement | Four deliverables | "Start the engine": what the first engagement switches on. |
| Counsel | Voice briefings | "The engine, on call between Cabinet sessions." |
| Sovereignty | Five controls | "Your engine, your rules." Body copy kept. |
| Experience and proof | Projects | "Engines already running." Light retitle only. |
| Closing call to action | Confidential first conversation | Closes the loop: "Start your country's economic development engine." |

## Guardrails
- Follows saved wording rules: economic value first, plain language for leaders, no guaranteed growth claims ("builds the conditions for", never "will raise GDP").
- Uses "data" / "trusted data", not "evidence", on public copy.
- Copy only: no change to layout, interactions, Chamber cards, scenarios, the password screen or other pages.

## Technical details
- Edits limited to text in `src/components/marketing/MarketingHome.tsx` (hero, `SectionHeader` eyebrow/title/lede props, body strings) and the page title/description in the homepage route head so search and share previews match.
- Check: open the unlocked homepage in the browser and read hero through footer.
