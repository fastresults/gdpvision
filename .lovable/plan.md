# Activation → FDI: local, regional and global reach

## What changes
The Activation card on the ecosystem map stops reading like a list of events. It becomes the place where the map shows how events turn into foreign direct investment, at three levels.

1. **New framing.** Title stays "Activation". The subtitle becomes "Events that turn verified national data into foreign direct investment". A short flow strip sits under it: Verified brief → Event → Investor lead → Pledge → FDI tracked in Chamber 04 (Investment).

2. **Three-tier dark-gray map panel.** Inside the card (which grows taller) sits an offset panel in dark gray with three stacked bands, each with a simple engraved-style map outline in light lines:
   - **National** — outline of the selected country (Antigua by default), labelled "Country · prepared by the Chambers".
   - **Regional** — outline of the Caribbean, labelled "Caribbean · OECS & CARICOM".
   - **Global** — a world outline, labelled "Global · investors, diaspora, lenders".
   Thin gold arrows run upward from National to Regional to Global (reach outward), and back down (investment returning to the country).

3. **Events sorted by tier.** Each of the 9 real GDP Events is placed under the tier it serves. All 9 are currently Caribbean summits, so they sit under Regional. National and Global show what is true today: "National editions — planned" and "Global investor roadshows — planned". No made-up events.

4. **Connector labels.** The line from Activation to the Minister's Desk reads "Investor leads & FDI pledges"; the line from Chambers reads "Investment-ready sector agendas".

5. **Walkthrough step** for Activation is rewritten: Chambers prepare the case → local, regional and global events present it → leads and pledges flow back into the Second Brain and Desk.

## Technical details
- `src/lib/present/platform-wiring.ts`: add `tier: "national" | "regional" | "global"` to `ACTIVATION_EVENTS` items (all current = regional); new subtitle, `whyItMatters`, edge labels, walkthrough copy; grow the activation group height and shift any card below it to avoid overlap; update the `activation` drill-down node with the FDI pipeline parts.
- New `src/components/present/ActivationReachPanel.tsx`: dark panel (`bg-ink-900`, `text-paper-0`, gold-500 arrows) with three inline SVG outlines (simplified, monochrome, consistent with the illustration rule); renders tiers and their events, empty tiers show "planned".
- `EcosystemMap.tsx`: when `group.id === "activation"` render the panel in place of the flat list; mobile view gets the same three tiers stacked.
- Test in `platform-wiring.test.ts`: every activation event has a tier; all three tiers render.
- Check desktop and mobile: no overlap, no overflow, no page errors.

## Optional ideas
- Store a `reach` field on `event_series` so future national/global editions classify themselves automatically.
