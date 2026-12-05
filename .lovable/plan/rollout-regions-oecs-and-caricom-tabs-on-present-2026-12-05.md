# Rollout regions: OECS and CARICOM tabs on /present

## What changes
The "Where it starts" slide on `/present` replaces the single "Eastern Caribbean Currency Union" list with two clear tabs: **OECS** and **CARICOM**. The message: GDPVision rolls out across these two regions.

```text
 Rolling out across two regions
 [ OECS · 9 ]  [ CARICOM · 15 ]      <- tabs, OECS selected by default
 ┌──────────────┐ ┌──────────────┐
 │ Antigua & B. │ │ Dominica     │   Antigua tagged "Live today"
 │ ...          │ │ ...          │   others tagged "Rollout"
 └──────────────┘ └──────────────┘
 One-line note per region (what the bloc is, why it matters)
```

- Tab headline left column becomes "Rolling out across the OECS and CARICOM."
- Each tab shows its member countries as the same white cards, with Antigua & Barbuda marked **Live today** in gold; all others marked **Next in rollout**.
- Countries in both blocs (e.g. Antigua, Dominica, Grenada) show a small "Also in CARICOM / OECS" note so the overlap is obvious.
- Short region note under each tab:
  - OECS: "Shared currency and central bank — one model serves nine economies."
  - CARICOM: "Fifteen member states — a regional market for shared data, benchmarks and investment."
- Tabs work by click, keyboard arrows and touch; country cards fade in when the tab switches (no motion for reduced-motion users).
- Uses the existing OECS and CARICOM colours already in the design system for the active tab underline.

## Membership used
- OECS (members + associates): Antigua & Barbuda, Dominica, Grenada, Montserrat, St Kitts & Nevis, Saint Lucia, St Vincent & the Grenadines, Anguilla, British Virgin Islands.
- CARICOM (15 members): Antigua & Barbuda, Bahamas, Barbados, Belize, Dominica, Grenada, Guyana, Haiti, Jamaica, Montserrat, St Kitts & Nevis, Saint Lucia, St Vincent & the Grenadines, Suriname, Trinidad & Tobago.

## Technical details
- Edit only `src/components/present/PresentDeck.tsx` "where" Step: replace `ECCU` list with `OECS` / `CARICOM` constants and a small accessible tablist (`role="tablist"`, `aria-selected`, arrow-key handling) using `bloc-oecs` / `bloc-caricom` tokens.
- Verify desktop and mobile on `/present`, both tabs, no overflow.
