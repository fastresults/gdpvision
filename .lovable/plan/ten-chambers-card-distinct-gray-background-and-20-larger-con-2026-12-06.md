# Ten Chambers card: distinct gray background and 20% larger contents

## What changes
On the "How the platform is wired" ecosystem map (`/present#platform-wiring`), only the **Ten Chambers** card changes:

- **Background**: a light gray, one step darker than the slide canvas, so it stands apart from every other card (all others stay white). Border becomes a slightly darker gray to match.
- **Everything 20% larger**: icon, title, subtitle, Chamber numbers, Chamber names, spacing between rows and inner padding.
- **Card grows to fit**: the card is placed on a fixed map, so bigger text inside an unchanged box would cut off Chambers 08–10. The card gets about 20% more height and a little more width, and the Minister's Desk and Effective communications cards below shift down so nothing overlaps. Connector lines follow automatically.

Hover, selection, click-to-open-Chamber and the mobile view keep working as today.

## Technical details
- `src/lib/present/platform-wiring.ts`, `ECOSYSTEM_GROUPS` "chambers": `h` 320 → 384; `w` 368 → 400 with `x` 412 → 396 (keeps it centred; 24px gap to Local data, 46px to Activation). Shift `desk.y` 744 → 808, `comms.y` 892 → 956, and `ECOSYSTEM_VIEWBOX.h` 1036 → 1100. Activation stays 320 high, unchanged.
- Add optional `emphasis?: boolean` to `EcosystemGroup`, set on chambers only (keeps styling data-driven rather than id-checks in the component).
- `EcosystemMap.tsx`: when `group.emphasis`, use `bg-paper-100 border-line-200` and scaled sizes: title 14 → 17px, subtitle 11 → 13px, item labels 10 → 12px, codes 9 → 11px, icon h-4 → h-5 (add a `size` prop to `GroupIcon`), padding px-3.5/py-2.5 → px-4/py-3, row spacing 0.5 → 1. Selected/hub ring styles still win over the gray border.
- Verify first step: confirm `paper-100` reads darker than the slide's `bg-paper-50` canvas in the browser; if too close, fall back to `line-100`.
- Check in the browser at desktop width: all 10 Chambers visible without truncation, no overlap with neighbours, connectors still meet card edges; mobile flow unchanged.
