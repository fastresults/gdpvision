# Bold "what this Chamber does" statements on the Guided Tours Index cards

## What changes
Each of the ten Chamber cards in the Guided Tours Index gets a bold, plain-language statement of 15–20 words directly under its title, saying exactly what that Chamber does for government. The cards grow taller and bolder so the statement reads as the headline of the card; number, Ready status, duration and Play tour stay where they are.

Card layout (top to bottom):
```text
01 (accent colour)                    ● READY
National Data Ledger            (small title)
Brings every official economic figure into one
trusted national record, so Cabinet decides from
facts, not competing numbers.   (bold, larger)
5m 25s · 11 ch                    [▶ PLAY TOUR]
```
The thin accent colour of each Chamber is used as a short top rule so the ten cards are distinct but stay within the light-gray / white / ink / gold style. Five across on desktop, two on tablet, one on mobile.

## Proposed statements (15–20 words each)
01 National Data Ledger — Brings every official economic figure into one trusted national record, so Cabinet decides from facts, not competing numbers.
02 Ministry Growth & Delivery — Shows every ministry exactly how its work grows the economy, then tracks whether it delivers on that contribution.
03 Policy Scenario Engine — Tests a policy's cost, winners and trade-offs on the national economy before government commits a single public dollar.
04 Investment & Resilience Studio — Builds credible, evidence-backed investment opportunities that reduce dependence on fragile revenue and prepare investors to commit.
05 National Confidence & Communications — Spots threats to public and investor confidence early and prepares a credible, consistent national response the same day.
06 Cabinet Decisions & Delivery — Turns every Cabinet decision into a named owner, a deadline and a visible delivery record the country can trust.
07 Policy & Leadership Persona Lab — Tests how citizens, businesses and investors will react to a policy before it is announced or put into practice.
08 Mandate Delivery & Accountability — Converts manifesto and budget promises into measurable targets, tracking delivery so government can prove what it achieved.
09 Digital Government Planning Studio — Designs faster, simpler public services on government's own terms, ready to build into the national e-government system.
10 Sector Growth & Delivery Studio — Identifies the sectors with real growth potential and directs national effort, investment and delivery where it counts most.

These avoid guaranteed-growth claims and academic language, consistent with your presentation rules.

## Technical details
- Add a `promise` field to each Chamber in `src/lib/chambers.ts` (single source, so other surfaces can reuse it later); keep existing `outcome` untouched.
- Render it in `PresentToursIndex.tsx` for ready and upcoming cards: title becomes small mono label, `promise` in bold (~15px, font-semibold, ink-950, leading-snug); `h-full` keeps all cards equal height.
- Add a small test asserting each `promise` is 15–20 words.
- Shared deck, so all five proposals and client links get it. Verify in browser at 1399px and mobile.
