# Ecosystem map: replace the rough org chart with a clear, elegant "how it all connects" diagram

## Goal
A first-time viewer looks at one picture and understands GDPVision as a connected ecosystem: where data comes from, how the Second Brain turns it into intelligence, how Chambers and the Minister's Desk use it, and how activation (Events) and e-government systems feed results back in.

## The new picture (hub-and-spoke, not a stacked org chart)

```text
        NATIONAL DATA                         LOCAL GOVERNMENT DATA
 (stats office, central bank,            (ministries, statutory bodies,
  IMF/World Bank/ECCB benchmarks)         parishes, permits, registries)
              \                                   /
               \                                 /
                +-------->  SECOND BRAIN  <-----+
                |     (sovereign national record,      |
                |      behind the government firewall) |
                |                |                      |
       E-GOVERNMENT        TEN CHAMBERS            ACTIVATION
       SYSTEMS        <-> (analysis, scenarios, <-> (GDP Events,
  (digital services,       investment, cabinet)      investor forums,
   approvals, payments)          |                   sector summits)
                \                |                  /
                 +-----> MINISTER'S DESK <---------+
                          (decide, approve, act)
                                 |
                         EFFECTIVE COMMUNICATIONS
                     (press, campaigns, investors)
                                 |
                   results flow back into the Second Brain
```

- Second Brain sits in the centre as the hub; everything visibly connects to it.
- Two inflow rings at top: **National data** and **Local government data** (new, clearly separate).
- Two new side pillars: **Activation** (Events, investor forums) and **E-government systems** (digital services the platform helps build) — both feed data in and receive direction from Chambers.
- Chambers and Minister's Desk below the hub; Communications at the base; one soft return arc back to the Brain to show the living loop.
- A short plain-language legend: "Data in", "Intelligence out", "Results back in".

## Visual quality
- Smooth curved connectors (SVG bezier paths) instead of hard elbow lines; three line styles only: solid ink = data in, gold = decisions/direction out, dashed = feedback.
- Subtle animated flow dots along lines (off under reduced motion).
- Rounded white cards with soft shadow on the light-grey canvas, a small engraved-style icon mark per group, generous spacing, consistent type scale.
- Hover/click a group: its connections brighten, everything else fades to 25%; a side caption explains "What this connects to and why it matters" in one or two sentences.
- Firewall shown as a fine dotted gold ring around the Brain + private data, labelled "Sovereign firewall".
- Mobile: stacks vertically in flow order with simple down-arrows, no overflow.

## Holistic storytelling
- Optional "Walk me through it" button steps through 6 highlights (Data in → Brain → Chambers → Desk → Activation & e-government → Feedback), each with one sentence of plain copy. Manual next/back; no narration in this pass.
- Clicking any card still opens the existing detailed drill-down for that part.

## Technical details
- New `src/components/present/EcosystemMap.tsx` replaces `EnterpriseOrgDiagram` in the "Full enterprise map" view of `PlatformWiringStep.tsx` (old file deleted).
- Layout uses a fixed SVG viewBox (e.g. 1200×820) with nodes positioned by coordinates, so curves are computed once and scale cleanly — no DOM measuring.
- Add ecosystem data to `src/lib/present/platform-wiring.ts`: groups (`national-data`, `local-data`, `brain`, `chambers`, `desk`, `activation`, `egov`, `comms`), each with a plain description and its connections typed `in | out | feedback`. New nodes `activation` and `egov` (+ `local-data`) also get drill-down entries so links stay valid.
- Colours only from existing tokens (ink, paper, gold, line); add any connector stroke tokens to `src/styles.css`.
- Extend `platform-wiring.test.ts`: every ecosystem connection points to an existing group; every group connects to the Brain directly or through one hop.
- Update `src/components/present/AGENTS.md` with the ecosystem-map rule.
- Public viewers see structure only; no saved records shown.

## Optional ideas
- Puck-narrated version of the walk-through as a guided tour later.
