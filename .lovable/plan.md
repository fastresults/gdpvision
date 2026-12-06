# Make the signed-in areas feel like a workspace, not a magazine

## What I found
The signed-in screens use the same editorial style as the public site: large serif headings (Fraunces) on nearly 300 places, wide hero bands, long prose intros, and engraved illustrations per section. Numbers and tasks sit inside that reading layout, so screens read top-to-bottom like an article instead of giving controls, counts and lists at a glance.

## Three approaches

**A. Restyle only (lightest).** Keep every screen's layout; swap serif headings for compact sans titles, shrink hero bands to a one-line header, remove illustrations and intro prose behind sign-in, tighten spacing. Fast, low risk, but screens still flow like long pages.

**B. Workspace shell + shared work patterns (recommended).** Add one consistent workspace frame to every signed-in area, then rebuild each area's top of screen from the same small set of building blocks:
- Persistent left rail (areas + chambers) and a slim top bar: country/ministry switcher, search, "New task / New request", notifications.
- Page header in one line: title, status, key actions on the right — no hero.
- KPI strip: 4–6 stat tiles with trend and target.
- Work zone in columns: "My tasks / Due today", "Open findings", "Documents", "Decisions pending", with filters, counts, status pills and row actions.
- Tabs for Overview / Tasks / Documents / Findings / Outputs on each Chamber and office, so reading content moves to a tab instead of the front.
- Narrative text kept, but in a collapsible "Briefing" side panel.
Gives a true day-management feel everywhere, reuses existing data, rolled out area by area.

**C. Full operations redesign (heaviest).** B plus a new unified task and project system across all chambers (assignments, deadlines, kanban, project timelines, notifications). Most powerful, but needs new data storage and workflow rules and takes much longer.

## Recommendation
Approach B, rolled out in this order: Minister's Desk and Country Brief first (most-used), then the ten Chambers, then admin hubs (Data, Ledger, Personas, Reputation, Cabinet), then Narrative/Instrument/Events admin. Approach C's task system can follow later on top of B's frame.

## Style rules for signed-in areas
- Sans-serif titles; serif only for document previews and exported papers.
- Dense spacing, tables and lists over paragraphs; tabular bold numbers.
- No engraved illustrations behind sign-in (public pages and /present keep them).
- Same light-grey canvas, white cards, ink and restrained gold; status colours from existing signal tokens.
- Every screen answers in its first view: what needs me, what changed, what's due.

## Technical details
- New `src/components/workspace/`: `WorkspaceShell`, `WorkspaceHeader`, `StatStrip`, `WorkList` (filter/sort/status/row actions), `PanelTabs`, `BriefingDrawer`. Wire into `_authenticated/route.tsx` / `console.tsx` / `admin/route.tsx` shells.
- Add a `.workspace` scope in `src/styles.css` setting `--font-display` to sans and denser type scale; buttons stay on `btn-*` utilities (also fixes SituationHero's inline button styles if touched — will ask first).
- Replace `HeroBand` and serif hero blocks per route; move prose into `BriefingDrawer`.
- Data: reuse existing server functions (KPIs, requests, findings, library, plan). No schema change in B.
- Update illustration contract + memory: illustrations excluded from signed-in workspaces; add AGENTS.md rule for the workspace shell.
- Verify each migrated area in the browser at desktop and mobile.

## Optional ideas
- Approach C's shared tasks table with assignees and due dates.
- Saved views / per-user dashboard layout.
