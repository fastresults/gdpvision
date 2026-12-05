# One grey-canvas style for every page

## Goal
Every page — public, the country console, Super Admin, and the other signed-in workspaces — gets the homepage look: a light-grey background, white cards with a fine border and soft shadow, dark ink text and restrained gold accents. Light/Dark switching in the Minister's Office keeps working.

## Recommended approach: turn the homepage style on once, for the whole app
The homepage style is already a reusable "skin" that turns grey canvas and white cards on for anything inside it. Today only public pages wear it, page by page. Instead of restyling hundreds of screens one at a time, switch it on once at the outermost frame of the app, so every page inherits it automatically, and new pages get it for free.

Then tidy the few places that paint their own background over the top:
1. Signed-in frames: the country console, Super Admin, onboarding, instrument and narrative frames each set their own off-white background and white top bar. Change these to the grey canvas with the same see-through top bar as the homepage.
2. Pop-ups and side drawers: these open outside the page frame, so they get the same skin applied directly (as was done for the decision walkthrough).
3. Deliberate exceptions stay as they are: the Minister's Office Dark mode, the dark Chamber band, full-screen tours and briefing slides, and printing (prints stay plain white).

## Order of work
1. Apply the skin app-wide and remove the per-page copies.
2. Update the console, Super Admin and other signed-in frames and their top bars.
3. Apply it to pop-ups, drawers and menus.
4. Check the Minister's Office Light/Dark, tours and print still look right.
5. Visual check, desktop and mobile: homepage, a public page, console home, a Chamber, Minister's Desk, Super Admin countries list, sign-in page.

## Trade-offs
- One switch is fastest and consistent, but some dense admin tables may gain card shadows where they look busy; those get a "flat" opt-out rather than undoing the whole change.
- No data, sign-in or permission logic changes — appearance only.

## Open item
Your message ended with "There's also another–". Send the rest and I'll fold it into the plan.

## Technical details
- Move `public-site` (or rename to a global `app-canvas` alias in the same `:is()` selector) onto the `<body>`/root shell in `__root.tsx`; keep `.theme-office[data-theme=dark]` overriding tokens since it's more specific/nested.
- Replace `bg-paper-50` / `bg-paper-0/90` on shells in `console.tsx`, `admin/route.tsx`, `_authenticated/route.tsx`, `instrument/route.tsx`, `narrative/route.tsx`, onboarding layout with `bg-canvas` and `bg-canvas/85 backdrop-blur`; watch the fixed-in-blurred-header containing-block bug seen in the mobile menu.
- Radix portals (Dialog, Sheet, Popover, DropdownMenu content) in `src/components/ui/*` get `public-site` on content wrappers.
- Add `.flat-surface` opt-out to skip auto card shadows for dense tables.
- Update `AGENTS.md` public-page brand rule and memory `mem://design/public-page-brand` to "all pages".
