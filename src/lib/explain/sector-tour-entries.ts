import { registerRationales } from "./registry";

registerRationales([
  {
    key: "sector.tour-footprint",
    title: "Saved economic footprint",
    short: "Sector shares are saved national estimates, not certified measurements or new forecasts.",
    formula: "The six largest non-empty saved sector shares, ordered by share of GDP.",
    basis: "The briefing reads the same sector rows as the Sector Studio board. Bar lengths use a common scale.",
    caveat: "Some shares have low confidence or dated evidence. Inspect the Ledger sources and confidence before relying on them.",
  },
  {
    key: "sector.tour-scout",
    title: "Saved Scout recommendations",
    short: "The Scout score is advisory model analysis; government makes the priority choice.",
    formula: "Saved Scout scores, sorted descending; six highest-scoring sectors shown on a 0–100 scale.",
    basis: "Scores and recommendation labels come from the last saved country Scout run; this view does not run research.",
    caveat: "Scores are not growth forecasts, approved policy, or global measuring-body certification. Inspect the Scout brief and cited context.",
  },
]);