# Platform wiring diagram and governance bullets on /present

## Where
On `/present`, directly after the opening Cover slide (seal, "GDPVision", "The Economic Growth & Development Engine") and before "Why GDPVision exists". Two new parts in one new slide, labelled "How the platform is wired".

## 1. The wiring diagram
A clean diagram in the platform style (light-grey canvas, white cards, ink lines, restrained gold for the live path). It shows five connected parts, in this order:

```text
 SECOND BRAIN ──► TEN CHAMBERS ──► MINISTER'S DESK ──► SYSTEMS OFF EACH DESK ──► EFFECTIVE COMMS
 national record   01–10, each     one per ministry    Incoming · Outgoing ·     press office, campaigns,
 (sources, KPIs,   tests a type    one working screen  My numbers · Diary/To-do  public releases signed
 traceable,        of decision                         · Reputation · Tools      by two officials
 sovereign)                                             · Ask bar
        ▲───────────── results and new data flow back into the Second Brain ─────────────┘
            Government firewall: private data never leaves government servers
```

- Second Brain: the national record of sources, figures and documents.
- Chambers: the ten Chamber names come from the existing Chamber list, so they never drift from the Chamber slides.
- Minister's Desk: drawn as a fan-out of ministry desks (Finance, Tourism, and others), each one screen.
- Systems off each desk: the panels the desk actually has today: Incoming, Outgoing, My numbers, Diary and to-do, Reputation, Tools and the Ask bar.
- Effective comms: the Comms Centre and outgoing campaigns, reaching the public, investors and the region.
- Each box carries a one-line plain-language caption. On scroll-in, a gentle gold pulse travels along the path once. Reduced-motion users see the static diagram. On phones it stacks top to bottom.

## 2. Two-column bullets below the diagram
Heading: "How GDPVision changes the way small island states are governed."
Left column — "What changes in government"; right column — "The path to GDP growth", ordered exactly as requested:

1. Good governance — one trusted record, every figure traced to its source, releases approved by two named officials.
2. A framework — ten Chambers that turn the record into tested decisions before money is spent.
3. Foreign direct investment — investor-ready evidence and answers on demand.
4. Activation — decisions move into ministries through the Minister's Desk and tracked follow-through.
5. Supporting platforms within the framework — Events, eGov and sector tools that make each GDP sector more efficient.
6. The national GDP overhaul — efficient sectors adding up to a stronger national economy.

Left column (4–5 bullets): from fragmented, delayed reports to a live national picture; from guesswork to tested options; capability once held only by large economies, now inside the state; data kept under government control.

Copy follows the decision-presentation language rule: clear government and economic value, no academic language, no guaranteed growth ("makes growth possible", never "guarantees").

## Technical details
- New `PlatformWiringStep` in `src/components/present/PlatformWiringStep.tsx`, inserted in `PresentDeck.tsx` after the Cover `Step`; diagram as inline SVG + HTML cards, `Reveal` for entry, `prefers-reduced-motion` respected.
- Copy in `src/lib/present/platform-wiring.ts`.
- Add a "How the platform is wired" entry to the step list so keyboard navigation and progress bar include it; update `src/components/present/AGENTS.md`.
- No database or data changes.
