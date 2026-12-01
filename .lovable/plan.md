# Homepage Guided Tour Series — 15 Puck-narrated productions

## Goal
A complete, story-led tour of the homepage: every section and every Chamber gets its own short film, all voiced by Puck (bright, energetic), built with the Briefing Tour Director skill (5-beat story, measured highlights, word-timed camera, review stills, real data, illustrative figures labelled). The first deliverable is the story itself, in a Markdown story bible, before any filming.

## The 15 productions

```text
SECTION TOURS (5)                       CHAMBER TOURS (10)
S1 Opening: The Engine (hero, logos)    C01 National Data Ledger (refresh of v3)
S2 Four Engines                         C02 Portfolios        C07 Persona Lab
S3 Second Brain 2.0 foundation          C03 Scenarios         C08 Mandate Compact
S4 How it works + Sovereignty + Counsel C04 FDI Studio        C09 Digital Government
S5 Proof + Start the engine (close)     C05 Narrative Intel   C10 Sector Studio
                                        C06 Cabinet Room
```

One running story ties them together: **"A storm season, a slowing growth driver, and a government that must decide fast."** Each film opens on that national moment, shows its part of the answer, and hands to the next.

## Story outline (goes into the story bible)
- **S1 The Engine (≈90s)** — Moment: ministers drowning in late, scattered numbers. Shows hero, measuring-body logos. Contrast: guesswork → one trusted engine.
- **S2 Four Engines (≈2m)** — Decision, Sector Development, Investment/FDI, Forecasting & Modelling; each with who in government benefits.
- **S3 Second Brain 2.0 (≈2.5m)** — the live brain, public sources in, private feeds kept in-country, Vault; sovereign control, traceable sources.
- **S4 How it works (≈2.5m)** — data-to-delivery relay, sovereignty seal ("your engine, your rules"), counsel between Cabinet sessions.
- **S5 Proof & start (≈90s)** — engines already running, one urgent decision to start, the confidential conversation.
- **C01–C10 (2–4 min each)** — for each Chamber: the real problem it solves, stakes for jobs/revenue/households, the screens in action with charts, the decision a named desk (Finance, Cabinet, press office, investment agency, line ministry) can now make, and the capability result. C01 reuses the finished v3 with a new homepage-linked opening.

Total runtime estimate: ~35–40 minutes across the series.

## Build order
1. **Story bible** — write `docs/tours/homepage-tour-story.md`: series arc, per-film 5-beat script, spoken lines, on-screen anchor per phrase, sources, illustrative-figure labels. Pause for your review.
2. **Scout** — current news and live Antigua data for each film's moment (read-only).
3. **Script gate** — run every script through the skill checklist (value contrast per scene, multi-role audience, numbers visible on screen, no growth promises).
4. **Screen readiness** — add highlight anchors to homepage sections and any Chamber screens lacking them; fill thin screens only with labelled demo rows.
5. **Produce in batches** of 3: S1–S3, S4–S5 + C02, then Chambers in order. Each: capture, Puck voice, review stills, render 1080p, upload, register.
6. **Wire into the site** — each homepage section and Chamber card gets a "Watch tour" control; the `/present` Tours Index counts all 15.
7. **Verify** each film actually plays and seeks in the browser.

## Technical details
- Voice: `google/gemini-2.5-pro-tts`, `voiceName: "Puck"` via `generationConfig` JSON (proven form); pacing driven by Puck's delivery.
- Records in `card_tours` with keys `home:section-s1..s5` and `present:chamber-01..10`; assets under `src/assets/tours/`.
- Anchors: `data-tour-anchor` on `MarketingHome.tsx` sections (`top`, `engines`, `corpus`, `instrument`, `loop`, `counsel`, `sovereignty`, `provenance`, `briefing`) and Chamber admin routes; capture fails if any anchor is missing.
- Homepage filmed after unlocking the passcode gate; Chamber screens filmed in `?present=1` mode.
- Credits: ~15 renders × voice + capture; batches stop cleanly if credits run out.
