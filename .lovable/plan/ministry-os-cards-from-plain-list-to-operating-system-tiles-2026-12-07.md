# Ministry OS cards — from plain list to operating-system tiles

## What the user sees
Each of the ten portfolio cards becomes a visual "operating system" tile, so a first-time viewer instantly reads: this ministry runs on its own system, fed by the Second Brain and wired into the Chambers and e-government.

Each tile (top to bottom):
1. **OS header band** — light-grey band with a portfolio icon (wheat for Agriculture, plane for Tourism, etc.) inside a gold-ringed badge, the system name in bold ("Finance OS"), and the ministry name and minister underneath. Status chip: "Live in Second Brain" / "Blueprint drafted".
2. **Mini wiring diagram** — a small drawn circuit: Second Brain node (top) → the OS core → e-Gov node (bottom), with thin curved gold connectors and a subtle flowing pulse along them (off with reduced motion).
3. **Chamber plug-ins** — 2–3 numbered Chamber chips the ministry draws on most (e.g. Finance OS: 01 Ledger, 05 Fiscal, 07 Cabinet), each connected to the core. Hover/tap highlights the path.
4. **Toolkit strip** — six small icons for the shared workspaces (Service desk, Cases, Approvals, Budget, KPIs, Comms), so every OS visibly has the same operating toolset.
5. **Top automations** — the two flagship citizen services shown as "automated" rows with a small gear icon, not bullet text.
6. **Footer actions** — "Open desk" and "e-Gov blueprint" as compact buttons (existing btn utilities), or "Inspect schematic →" for public viewers.

Section header gets a short visual legend (Second Brain · Chambers · e-Gov) and the strapline "Every ministry, one operating system."

Layout: 5 columns on wide desktop, 3 / 2 / 1 on smaller screens; tiles slightly taller. Same look for signed-in and link viewers (public still sees no minister names, as today).

## Truthfulness
Chamber pairings and automations are labelled as the designed blueprint, not deployed workflows — consistent with the enterprise map narration.

## Technical details
- `src/lib/present/portfolio-services.ts`: add `icon` (lucide name) and `chambers: ChamberId[]` (2–3, validated against `CHAMBERS`) to each `PORTFOLIO_TEMPLATES` entry; add `icon` to `MINISTRY_OS_TOOLKIT`. Feed chambers into `buildPortfolioWiringNode` so the drill-down schematic lists them too.
- New `src/components/present/MinistryOsTile.tsx` used by both branches of `PortfolioFan.tsx` (removes duplicated card markup). Inline SVG for the mini circuit; tokens only (paper/ink/line/gold, chamber colours where registered).
- Keep `data-portfolio-card` and `data-tour-anchor` attributes so the enterprise tour anchors still resolve; re-check anchor positions after resize (tour recording may need re-measuring — flagged, not redone).
- Test: every template has 2–3 valid chamber ids and a unique icon.
- Verify desktop/mobile in browser, no overflow.
