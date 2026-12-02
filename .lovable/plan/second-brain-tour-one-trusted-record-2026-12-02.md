# Second Brain Tour — "One Trusted Record"

A Puck-voiced, 1080p chaptered tour showing how outside global data and the government's own data combine into one trusted record that drives decisions. Opened from a "Play tour" button on the homepage Second Brain illustration.

## Story (five beats, whole-administration)

1. **The moment** — a real, current Antigua & Barbuda situation (scouted from P1/P2 stories and live KPIs; labelled "Illustrative" if nothing timely). Ministries hold the answer in scattered spreadsheets; outside bodies hold the rest.
2. **The stakes** — slow, disputed numbers cost Cabinet time, investor confidence and lender terms.
3. **What GDPVision does** — walked across three screens:
   - **Global data** (`/admin/countries/ATG/data`, Sources tab): the global data stores, shown with their official logos (World Bank, IMF, UN DESA, UNDP, WHO, WIPO, WEF, FATF, UNODC, TI), each with its on/off switch — the government decides what enters.
   - **Government data** (same page: KPIs, Sector Dossiers, Ministries, Corpus tabs): ministry records and sector evidence, private and sovereign.
   - **Second Brain** (`/admin/brain` + Second Brain tab): both streams land in one constellation, deduplicated and traceable to source, counts on screen.
   - **Sovereign Eye** (`/admin/countries/ATG/godseye`): the combined picture on one map — corpus evidence, capital flows, live public feeds, peer comparison.
4. **The decision** — Finance, the line ministry, Cabinet and the press office each act on the same sourced figure, in minutes not weeks.
5. **The result** — sovereign control, alignment with global measuring bodies, traceable sources; capability, not guaranteed growth.

Expected length: about 4–5 minutes, 7–8 chapters.

## Logos of global data stores

- Reuse the 10 official logos already in the project.
- Add missing major feeds actually used in the Sources list (e.g. ECCB, CDB, FAO, ILO, UNCTAD, OECD) as official static logos with provenance noted, only where an authentic file can be sourced.
- Show them in a "Global data stores" logo strip on the Sources tab in presentation mode, so the tour can highlight them and they are visible to live viewers too.

## Trigger

- A "Play tour" button on the Second Brain illustration on the homepage, matching the Chamber cards' style, opening the same tour player.
- Also listed in the `/present` Tours index.

## Production (per Briefing Tour Director skill)

1. Scout news/KPIs; write script to `docs/tours/second-brain-tour.md`; pass the script checklist.
2. Fix empty or thin screens first (clean `?present=1` mode, Light mode, no admin chrome); label demo figures "Illustrative".
3. Add measured highlight anchors on the three pages (logo strip, toggles, brain counts, Sovereign Eye map panels).
4. Capture, voice with Puck, word-timed hold–glide–hold motion, review stills and previews.
5. Render 1080p, upload, register as `present:second-brain`, wire the button, verify playback and chapter seeking.

## Technical details

- Files: `HomepageSecondBrain.tsx` (tour button), `countries.$code.data.tsx` + Sources tab (logo strip, anchors), `admin/brain` route and `SovereignEyeWorkspace` (anchors, present mode), `src/lib/present-tours.ts` / card tour registry, `src/assets/measuring-bodies/*` + `sources.md`, `src/assets/tours/*.asset.json`.
- Public homepage shows only the video; no private record titles are exposed (filmed screens use aggregate/demo data only).
- `roadmap.md` updated with this tour.

## Optional ideas

- A short 60-second cut for social/briefing openers.
