# Sovereign Vault tour — "Your Data Never Leaves Home"

## The recommendation
A reassuring, Puck-narrated story tour (about 4–5 minutes, 7 chapters, 1080p, Light mode) opened from a "Play tour" button in the Vault page's opening section, also listed in the `/present` tours index. It follows the Briefing Tour Director skill: one real national moment, plain language, a before/with contrast every chapter, and every claim matched to what the page and saved records actually show.

The emotional goal is reassurance first, ambition second: "You can use more of your data than ever — and still decide every single thing that leaves the building."

## The story (five beats, seven chapters)
```text
1 The moment      A ministry needs answers fast (e.g. post-hurricane recovery or an
                  investor's due-diligence request) but the best records are sensitive.
2 The worry       Today: data scattered, shared by email/USB, or simply not used.
                  The fear: losing control, embarrassment, breach.
3 What the Vault  Plain 3-step explanation: records stay on government premises ->
  is              officials see what exists and request analysis -> only approved
                  findings leave. (Opening circuit animation, "What arrives" section)
4 Three           Walk the three boundaries visual: private stays private, public data
  boundaries      joins it, release needs named officials.
5 Security you    Custody and safeguards section — reassuring but honest
  can inspect     ("no system is beyond attack; here is how control stays with you").
6 One clear       Question -> approved finding workflow, shown role by role:
  process         Finance, line ministry, statistics office, Cabinet, press office.
7 The result      Act sooner, invest more wisely, stronger regional position —
                  framed as capability, never guaranteed growth. Close on briefing CTA.
```

## Visual richness (no bare text walls)
- Live opening Sovereign Decision Circuit animation as the hook.
- New Light-mode briefing visuals shown only in `?present=1`: a "data stays here / findings go out" flow diagram, a role-by-role takeaway strip, a before-vs-with contrast card per chapter, and an approval timeline (request -> review -> two signatures -> release). Any example figures labelled "Illustrative".
- Existing engraved illustrations held calmly with breathing pauses between chapters.

## Truthfulness
Before scripting: scout current Antigua & Barbuda signals and a web check for timely context; confirm what the Vault page states (it is a government-premises offering described on this page, not a live connected system) so narration never claims installed hardware, live connections or certifications that don't exist.

## Production steps
1. Scout news + read page copy; write `docs/tours/vault-tour.md` and pass the script checklist.
2. Add `data-tour-anchor` ids to each Vault section and the new briefing visuals.
3. Capture anchors in Playwright, voice with Puck (Gemini 2.5 Pro TTS), word-time each beat.
4. Review stills and preview clips, render final MP4, poster and chapters.
5. Upload assets, register `present:vault` tour, add the Play tour button on `/vault` and entry in the `/present` index.
6. Verify playback and chapter seeking on `/vault` and `/present` with zero page errors.

## Technical details
- Files: `src/routes/vault.tsx` (anchors, button, present-mode visuals), new `src/components/vault/VaultBriefingVisuals.tsx`, tour registry/produced list, `PresentToursIndex.tsx`, `public.card_tours` row `present:vault`.
- Reuse the existing tour modal used by Chamber tours.

## Optional ideas
- A 60-second "elevator" cut for sharing with ministers ahead of a briefing.
