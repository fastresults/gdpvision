# Antigua & Barbuda guided walkthrough — "How GDPVision works"

## Goal
A full-screen, narrated, chaptered walkthrough that a line minister can watch once and understand: where the data comes from, how a decision is tested, and how it is followed through. Filmed on Antigua & Barbuda's real screens, using the tour production process already in place (the Chamber 01 tour is the working example).

## Recommended approach: one master tour + three "mission" tours
Rather than ten separate Chamber clips, tell the story by what a minister wants to get done. Each mission walks through the Chambers in the order a real workflow uses them.

```text
Master: "How GDPVision works" (about 3 min)
  Trusted data → Second Brain → Chambers → Decision → Delivery → Report back

Mission 1: Attract foreign investment (about 2.5 min)
  Ledger (01) → Sector dossiers → Investment readiness / Caribbean indices
  → Investor-facing outputs → Follow-up tracking

Mission 2: Model a shock to a critical sector (about 2.5 min)
  Ledger baseline → Capital flows → Shock / scenario model
  → GDP, jobs, budget impact → Policy options → Persona Lab reactions

Mission 3: From decision to delivery (about 2 min)
  Persona Lab (anticipate concerns) → Decision record → Delivery tracking
  → Reports back to the Vault
```

## Production standard
- 1920×1080, real captured screens of Antigua & Barbuda, smooth zoom and spotlight on each control, pointer glide and click ripples.
- Warm, confident human-sounding narrator (saved voice choice), subtle music bed, loudness balanced.
- Each mission opens with a 10-second hook ("Tourism falls 20% — what happens to revenue?") and ends on a clear outcome screen.
- Chapters, "You'll press / You'll get" cues shown by the player, not burned into the video.
- Plain ministerial language; no guaranteed-growth claims; figures spoken only if shown on screen.

## Where it lives
- New full-screen "Walkthrough" section on `/present-antigua`: a cinematic chooser (Master + three missions), each opening the existing tour player full screen with chapter rail, pause/resume and replay.
- Same tours available on `/present` and `/present2` where the matching propositions appear.

## Steps
1. Confirm each screen in each mission has full, believable Antigua data; fill only gaps, read-only while filming.
2. Write the scripts (hook, 3–6 steps, outcome) for review before voicing.
3. Capture, voice, render and register Master first; review with you.
4. Produce the three missions after Master is approved.
5. Add the full-screen chooser to `/present-antigua` and link from the other briefings.
6. Check playback, chapter jumps, mobile and reduced-motion behaviour.

## Technical details
- Reuse `card_tours` rows with new keys (`present-antigua:master`, `:fdi`, `:shock`, `:delivery`) and `src/lib/present-tours.ts` types; assets via `.asset.json` pointers under `src/assets/tours/`.
- Filming uses a temporary admin test session, removed afterwards, as done for Chamber 01.
- Read-only capture: never press Delete, Publish, Send, Lock or Reset.
- Each mission is about 30–40 AI voice and music requests; music bed reused across all four.

## Optional ideas
- Short 45-second "trailer" cut for email and social.
- Downloadable MP4 for offline ministerial meetings.
