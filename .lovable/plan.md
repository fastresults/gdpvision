# Tours index as an on-page jump menu

## Goal
Every button in the Guided Tours Index scrolls to a tour on `/present`. Nothing opens another page. A tour that has no section on `/present` gets a new section.

## Current state (checked)
- The 10 Chamber cards already scroll to `#chamber-01` … `#chamber-10`.
- The Second Brain 2.0 button already scrolls to `#antigua-brain`.
- The Sovereign Vault Tour button opens `/vault`, which is a different page.
- The Antigua Master Walkthrough button opens `/present-antigua`, which is a different page.
- Two narrated tours are already on `/present` but missing from the menu: Data & Decision Flow (`#engine`) and By Chamber (`#journeys`).

## Changes
1. **New section "Sovereign Vault tour"** (`#vault-tour`): goes right after the sovereign corpus slide, which already shows the Vault diagram. It holds the existing Vault video in the standard tour player, with a short heading and one line of copy.
2. **New section "Antigua Master Walkthrough"** (`#master-walkthrough`): goes right after Antigua's Second Brain slide. It holds the existing Master video in the same player.
3. **Menu buttons**: the Vault and Master buttons scroll to these new sections. The off-page arrow icons are removed.
4. **Add two more buttons** for the tours already on the page: "Data & Decision Flow" goes to `#engine` and "By Chamber" goes to `#journeys`.
5. **Arrival behaviour**: after a jump, the section heading sits below the fixed header, the URL hash updates so the link can be shared, and the target gets a short gold outline so the reader can see where they landed. The outline does not show for readers who prefer reduced motion.
6. A button only appears when its tour is ready, as it does now. Slide numbers are updated so the deck still reads in order.

## Technical details
- `PresentToursIndex.tsx`: one `TOUR_TARGETS` list (key, label, targetId, registry key) feeds both the button row and the Chamber grid. It uses a shared `jumpTo(id)` helper that calls `scrollIntoView`, `history.replaceState`, and a 1.2s `data-jump-flash` attribute. `scroll-margin-top` is added to Step sections.
- `PresentDeck.tsx`: two new `<Step>` sections that render `TourPlayer` with registry keys `present:vault` and `present-antigua:master`. Labels are renumbered.
- `/vault` and `/present-antigua` stay as they are.
