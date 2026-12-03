# The Gate: "The Nation Rising" — a museum-grade welcome

## The idea
Replace today's plain password box with a single, large engraved artwork that fills the screen: one composed allegory of a nation growing, drawn in pen-and-hatch graphite on warm paper, with a restrained crimson accent. The ten Chambers appear as ten vignettes arranged in a ring around a calm, empty centre. The password sits in that centre, like the keystone of the picture, so the eye lands there first.

```text
        [03 Forecasting]   [04 Investment]   [05 Communications]
  [02 Sectors]                                      [06 Cabinet]
                     ┌───────────────────────┐
  [01 Data Ledger]   │   GDPVISION (wordmark)│      [07 Persona Lab]
                     │   "Enter to begin"    │
                     │   [ password ] [Enter]│
  [10 Growth Studio] └───────────────────────┘      [08 Mandate]
                  [09 Digital Government]
          sea, harbour, land and people along the base
```

## What each Chamber becomes in the artwork
- 01 Data Ledger — an open great ledger whose lines become rivers
- 02 Sector Development — fields, fishing boats, a hotel terrace, a workshop
- 03 Forecasting — a navigator's astrolabe reading storm clouds
- 04 Investment — ships arriving at a busy harbour with cranes
- 05 Communications — a lighthouse casting beams across the water
- 06 Cabinet — a round table of figures under a colonnade
- 07 Persona Lab — a crowd of varied citizen faces
- 08 Mandate — a stone milestone path climbing a hill
- 09 Digital Government — a civic building whose windows glow with light-lines
- 10 Growth Studio — a growing tree whose roots hold the whole scene together
The red accent is used sparingly: one thread running from the ledger through every vignette to the centre, plus the rising sun behind it. That thread is the story — data becomes decisions becomes national growth.

## Look and feel
- Warm paper background, deep graphite linework, crimson thread only — no other colour.
- The art fills the screen, softly faded toward the centre so the password panel reads clearly.
- Centre panel: wordmark, a one-line inspiration ("Know your nation. Grow your nation."), the password field and a clear **Enter** button, plus a small "Enter the password to reveal the site" hint.
- A slow, quiet entrance: the drawing fades in, the red thread draws itself to the centre (off for visitors who prefer reduced motion).
- After a correct password the artwork gently brightens and parts, then the homepage appears.
- On phones the centre panel stays first; the artwork crops around it.
- Optional caption at the bottom corner, like a museum label: "The Nation Rising — ten chambers of a growing economy."

## Approach
1. Generate the artwork as one large high-resolution engraving (landscape, about 2400px wide) using the house engraved style plus the crimson accent, with the centre left deliberately open. Generate 2–3 versions and pick the strongest.
2. Make a portrait crop for phones.
3. Rebuild the password screen around it, keeping the existing password check, the form that works without scripts, the error message and the password-manager protections exactly as they are.
4. Check desktop and phone layouts, wrong password, correct password `4646` and reduced motion.

## Technical details
- Only `SiteGate` in `src/routes/index.tsx` changes visually (maybe extracted to `src/components/site-gate/GateArtwork.tsx`); `unlockSite`, `/api/site-unlock`, cookie logic untouched.
- Images uploaded via lovable-assets (`src/assets/illustrations/gate-nation-rising{,-portrait}.jpg.asset.json`), served with `<picture>`, eager/high priority, fixed aspect to avoid jumps.
- This is a deliberate exception to the "monochrome, never colour" illustration rule (like the marketing hero); add it to the illustration contract and AGENTS.md.
- Red is a new token in `src/styles.css` (e.g. `--gate-crimson`), not inline colours.

## Optional ideas
- Hovering a vignette shows the Chamber name lightly (kept off by default to stay gallery-calm).
