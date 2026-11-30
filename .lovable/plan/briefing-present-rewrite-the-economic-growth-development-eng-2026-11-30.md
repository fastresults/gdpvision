# Briefing (/present) rewrite: the Economic Growth & Development Engine

Goal: the briefing speaks in the same clean, value-first voice as the homepage, and tells one story: trusted data aligned with global agencies and good governance is the foundation; on it, four engines drive decisions, sector growth, foreign direct investment and forecasts.

## Story order (copy pass on existing steps, same slides and viewers)

1. **Opening** — "GDPVision. The Economic Growth & Development Engine." Line: "Trusted national data, aligned to the world's measuring bodies, turned into decisions, growth and investment — under government control." Replaces "A decision system for governments that don't have the floor yet."
2. **What it is → Four engines on one foundation** — the three cards ("Know what is true / Choose before committing / Deliver") become the four engines, reusing the homepage engine list so both pages always say the same thing: Decisions, Sectors, Investment (FDI), Forecasts, each with one promise line.
3. **The foundation (was "Build the floor")** — reframed positively: "Growth starts with data the world trusts." Short points: aligned to IMF, World Bank, UN and the other measuring bodies shown on the homepage; every figure carries source, method, confidence and date; governance built in (government owns and controls its data). Drops the "ninety years / most countries have none" deficit framing.
4. **Second Brain 2.0 / sovereign corpus / Antigua live** — keep visuals; tighten to one value line each: "One trusted national record", "Global sources in, sensitive data stays home — you hold the switch", "Antigua & Barbuda, live today".
5. **Ten Chambers** — "Ten Chambers. One engine." Each Chamber intro gets its engine tag (same tags as homepage cards).
6. **Investment moment (new short step before Events)** — "A country investors can underwrite": benchmarking indices, capital-flow map, Vault data rooms. Reuses existing artwork; no new viewer.
7. **Where it starts** — OECS and CARICOM pilot, Antigua demonstration; shortened, no history-heavy copy.
8. **Events** — "Where each sector meets its investors." Kept, one value line.
9. **Close** — "Build on trusted data. Grow with confidence." Recap row: Foundation · Four engines · Ten Chambers · Investors in the room. Replaces "Build the floor first. Then measure."

Tone rules: plain language for ministers, economic value first, no guaranteed growth claims, no academic wording, "data/trusted data" not "evidence" in public copy.

## Homepage alignment
Homepage headline updates from "The Economic Development Engine" to "The Economic Growth & Development Engine" (title, page title) so both match.

## Technical details
- Files: `src/components/present/PresentDeck.tsx`, `SovereignCorpusStep.tsx`, `AntiguaBrainStep.tsx`, `src/components/marketing/MarketingHome.tsx`, `src/routes/index.tsx` (head title), `present` route head.
- Import `ENGINE_PILLARS` from `src/components/marketing/engine-pillars.ts` in the deck; no duplicated copy.
- New investment step added to the step list; keep step ids, scenario keys, playback, preload and viewer embeds unchanged. Update step numbering labels.
- Copy only; no logic, data or layout-system changes. Verify in browser that every step renders and keyboard navigation still works.
