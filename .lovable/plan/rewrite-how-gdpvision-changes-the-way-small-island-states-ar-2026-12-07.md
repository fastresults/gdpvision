# Rewrite: "How GDPVision changes the way small island states are governed"

## Diagnosis
- Headline states a topic, not a promise. No tension, no outcome.
- Left column reads as feature notes ("one live picture", "machinery") rather than a before → after shift a minister feels.
- Right column is a numbered list, but the steps don't read as a cause-and-effect chain. "Activation", "Supporting platforms" and "GDP overhaul" are vague jargon.
- Neither column names the real problem: small island states are judged by global indexes on data they often don't keep, which costs them investment.

## Recommended approach: one argument, two columns
The left column says **what changes inside government** (before → after). The right column says **how that turns into growth**, with each step setting up the next ("→ which unlocks").

### Headline + kicker
- Headline: **"Small states, governed like large economies."**
- Kicker: "GDPVision gives an island government the evidence, discipline and reach that capital rewards — without giving up an ounce of sovereignty."

### Left column — "What changes in government" (before → after)
1. **From scattered spreadsheets → one trusted national record.** Every ministry works from the same verified figures, updated as the economy moves.
2. **From guesswork → decisions tested before money is spent.** Cabinet sees the effect on jobs, revenue and debt before it commits public funds.
3. **From a thin civil service → institutional capacity at scale.** Ten Chambers give a small team the analysis, forecasting and delivery tools of a G20 finance ministry.
4. **From invisible to globally measured.** The indicators global indexes rely on are kept, sourced and published, so the country is judged on facts rather than gaps.
5. **Sovereign by design.** Private data stays behind the government firewall; every public figure traces to its source and is released by two named officials.

### Right column — "From trusted data to national growth" (a chain)
1. **Trust.** One sourced national record earns credibility with citizens, lenders and rating bodies.
2. **Discipline.** Ten Chambers turn that record into tested policy, budgets and sector plans.
3. **Investment.** Investor-ready evidence and answers on demand shorten due diligence from months to days.
4. **Delivery.** Decisions land on each Minister's Desk and run through that ministry's Ministry OS into e-government services, with follow-through tracked.
5. **Activation.** GDP Events and investor forums carry the country's verified story to national, regional and global capital.
6. **Growth.** When every core sector runs efficiently and capital flows to where evidence points, sustained GDP growth becomes achievable.

Short arrow connectors between right-column steps make the chain visible. Growth is described as achievable, not guaranteed.

## Technical details
- Copy lives in `src/lib/present/platform-wiring.ts` (the two lists, around lines 75–125) and the headline in `src/components/present/PlatformWiringStep.tsx` (~line 591). Add the kicker paragraph and a fifth left item there.
- Keep the existing styling. The only visual addition is a small "→" connector between right-column steps.
- This applies to all five proposals and client links through the shared deck.
