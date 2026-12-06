# National Data Maturity Ladder — tell the climb

## What's wrong today
The ladder lists six rungs, but nothing says "you are here, this is the climb, this is what each step earns you." Rung 1 reads like a label, not a starting point. GDPVision's role reads like a product list, not a lift. Investor trust, ease of doing business and GDP never appear.

## Recommendation
Turn the ladder into a climb with one clear story: **every rung up makes the country's numbers more trusted, so investment gets easier and GDP grows.**

### 1. A new header
- Title: **From fragmented records to investor-grade trust**
- One line under it: "Small island states start at Rung 1. Developed economies work at Rung 6. GDPVision takes a country up Rungs 2–4 and opens the way to 5."
- Small legend: You are here (1) · GDPVision climb (2–4) · Regional and global standing (5–6).

### 2. Each rung answers three plain questions
When a rung is opened it shows:
- **What changes in government**: what ministries do differently
- **What investors and partners see**: how outside trust rises
- **What it unlocks**: the economic payoff

Draft copy:

| Rung | Name | Investors and partners see | Unlocks |
|---|---|---|---|
| 1 | Where most small island states are today | Numbers that conflict and arrive a year late | Higher perceived risk, slow approvals, investment goes elsewhere |
| 2 | One trusted national record | Every figure has a source, date and method | Credible base for lender and investor due diligence |
| 3 | One agreed national framework | The same definitions used by Cabinet, Parliament and partners | Faster approvals, clearer rules, better ease of doing business |
| 4 | Monthly, managed delivery | Targets tracked every month, a visible investment pipeline | Investor confidence, deal flow tracked through Chamber 04 |
| 5 | Regional benchmark standing | Like-for-like OECS / CARICOM comparisons | Stronger hand with lenders, pooled regional investment cases |
| 6 | Developed-economy measurement | Near real-time national data | Lowest risk premium, policy that reacts in days |

Words like "can", "supports" and "positions" stay in place of guarantees, following the rule against promising growth.

### 3. A trust and investability gauge
A thin bar beside the ladder rises with the selected rung, labelled **Trust · Ease of doing business · Investment readiness**. Rung numbers stay as relative stages, with no made-up scores.

### 4. A "climb" connector
The spine gets an upward arrow that is gold from rung 1 to 4 and dashed gold to 5, with a short tag at the jump from 4 to 5: "GDPVision prepares the country for regional standing."

### 5. Default view
The ladder opens on Rung 1 ("You are here") with a "Next step up" button, so a reader can climb one rung at a time. The footer reads: "Climb the ladder: each step makes the national record more trusted, and investment easier to win."

## Technical details
- Only `src/components/present/DataMaturityLadder.tsx` changes: `LadderRung` gains `governmentChange`, `investorView` and `unlocks` (replacing `cabinetImpact`), plus header and legend copy, a gauge column and a next-rung control. The other files stay as they are.
- The rungs keep their visual top-to-bottom order (6 at the top), and the default selection changes from 4 to 1.
- All five proposal decks and client links share this component, so they all get the change.
- Check in the browser at desktop and mobile widths on `/present/1`.
