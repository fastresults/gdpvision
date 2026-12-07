# Public Second Brain on all five proposals, clean background

## What I found
- The Antigua & Barbuda brain on `/present/1–5` and client links already draws from the real saved records (251 today): every dot is an actual record with its real sector, type, weight and verified status.
- Signed-out visitors get those real records without titles or text (sovereign-data rule). Signed-in admins get the full records.
- The decorative background comes from the brain drawing itself: three blurred colour blobs (sky, pink, green), a slate gradient panel with a rounded border, a twinkling dot "starfield", and a large purple glow behind the core.

## Recommended approach
1. Everyone sees the real brain on all five proposals and their client links, with no sign-in required. It keeps the real shape and counts, and leaves record titles and text private behind the government firewall.
2. Show the brain on its own, with no background: remove the colour blobs, gradient panel, border, starfield and purple core glow in the presentation view only. The sector circles, record dots, connecting threads, ATG core, labels and live animation stay.
3. Turn this "isolated" look on with a single option for the presentation. Admin and the homepage keep their current look.
4. Check it in the browser while signed out on a client link and on `/present/1`, on desktop and mobile. It should show 251 memories, no background layers and no page errors.

## Alternative (not recommended)
Show full record titles to public visitors. That would break the rule that private national data stays behind the firewall.

## Technical details
- `BrainConstellation.tsx`: add `isolated?: boolean`. When it is set, skip the three blob divs, use a transparent wrapper with no border or gradient, and drop the starfield `<g>` and the `coreHalo` circle.
- `AntiguaBrainStep.tsx`: pass `isolated`. The data path (`getCountryBrainShape` for public visitors, `listAllMemory` for admins) stays the same.
