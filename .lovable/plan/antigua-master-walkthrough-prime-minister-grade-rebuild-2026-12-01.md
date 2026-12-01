# Antigua Master Walkthrough — Prime Minister grade rebuild

## What the review found
I looked at the six screens filmed for the current Master walkthrough. They explain why it feels sparse:
- **Admin clutter in every shot**: the full super-admin menu (Users, GitHub, Audit log…) fills the top of each frame.
- **Empty or "not started" screens**: the Cabinet Room shows "No session scheduled", 0% ready, 0 commitments. The Scenario Engine shows a blank question box, not a modelled result.
- **No charts**: the Data screen is a long list of sources with red Delete buttons and mostly 0 counts. None of the filmed screens show a chart, a ripple, a radar or a map.
- **Flat motion**: each step is one still image with a small zoom, so the story never builds.

## Approach

### 1. Fill Antigua with a complete, believable showcase record (before filming)
Acting as a senior economist, add only what is missing for Antigua & Barbuda, using sourced public figures where they exist and clearly labelled illustrative values where they don't. Every filled item is tagged so it can be listed or removed later.
- **Ledger**: headline indicators (GDP, growth, tourism share, debt-to-GDP, fiscal balance, FDI inflows, unemployment) with publishers, grades and dates, plus 10-year trend lines.
- **Second Brain / Data**: a summary view showing sources by global agency (IMF, World Bank, ECCB, UNDP, CDB), coverage and freshness, instead of the raw admin table.
- **Scenario Engine**: one fully modelled "Tourism drops 20%" result: GDP ripple chart, jobs, fiscal gap, ministries affected and suggested offsets.
- **Investment Pipeline**: 4–6 investor-ready projects (desalination, renewables, port, digital, hospitality) with readiness scores and a US$ pipeline total.
- **Persona Lab**: a completed policy test with reaction mix, top concerns and quotes.
- **Cabinet Room**: a scheduled session, a ready agenda, 6–8 decisions with named ministry owners, milestones, and a few on track / at risk.

Nothing outside the Antigua showcase is touched, and no real person's private details are used.

### 2. A clean "presentation mode" for filming
A filming view that hides the admin menu, breadcrumbs, delete/re-ingest buttons, helper panels and empty placeholders, so each screen reads as a finished product. Normal use of the app doesn't change.

### 3. Re-storyboard as one rising story (about 2–2½ minutes)
1. **Hook**: Antigua at a glance: live headline figures and the global agencies feeding them.
2. **Trusted foundation**: Ledger trends, with one verified citation opening on screen.
3. **The shock**: a 20% tourism drop typed in, then the ripple chart animating across GDP, jobs and the budget.
4. **The response**: offsets compared side by side.
5. **Investment**: pipeline total, one project's 10/10 readiness checks.
6. **Public reaction**: Persona Lab concerns before launch.
7. **Cabinet decides and delivers**: decisions, owners and progress feeding back to the Vault.
8. **Close**: one connected engine, from trusted data to delivered growth.

### 4. Production quality
- Several shots per chapter (wide, then close-up on the chart, then the result) instead of one still.
- Short screen recordings where things move: charts drawing in, the shock being modelled, tabs opening.
- Smooth camera moves, a cursor that clicks what is described, soft cross-fades between Chambers, and a branded title card per chapter.
- Narration rewritten for a head of government: short, confident, one idea per line, with figures that match exactly what's on screen. Warm, upbeat voice, with a light music bed underneath.

### 5. Review checkpoints
- Before filming, I'll share stills of every filled screen for your sign-off.
- After rendering, I'll check frames from every chapter for empty states, spinners, admin clutter or wrong numbers before it replaces the current video.
- The three mission tours reuse the same filled data and filming setup afterwards.

## Technical details
- Data fill: extend the tagged, reversible seed approach (`demo_seed_rows`) for country `ATG`; inserts only, no overwrites; numbers kept consistent across Ledger, Scenarios, Investments and Cabinet.
- Presentation mode: `?present=1` (or a capture flag) read in the admin shell and the six Chamber screens, hiding nav/destructive controls. UI-only.
- Capture: Playwright at 1920×1080, with both stills and short `video` recordings per beat; targets measured live.
- Render: extend `render_tour.py` plans for multiple shots per chapter, cross-fades and title cards; output H.264/AAC 1080p plus poster; update `present-antigua:master` in `card_tours` and the tour pointers.
- Script: update the `present-antigua:master` default script in `src/lib/present-tours.ts`; run the existing present-tours tests.
