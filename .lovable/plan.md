# "Please open on a laptop or desktop" notice for the presentation pages

## Can it be detected?

Yes, reliably. When a presentation opens, the page checks three things together: the size of the screen, whether the device is touch-first (no mouse), and what the device reports itself to be. Used together these catch phones, Android tablets and iPads (including newer iPads that pretend to be a Mac). A laptop with a small window is not caught, because it still has a mouse or trackpad.

## What the visitor sees

On a phone or tablet, the presentation does not start. A full-screen notice appears over a softly blurred cover, in the platform's own style: white card, ink text, a thin gold rule, and an engraved pen-and-ink illustration of a laptop on a desk showing the national map.

Proposed wording:

- Small heading: **Made for a larger screen**
- Title: **This briefing deserves your full screen.**
- Message: *It looks like you're on a phone or tablet. This presentation brings together national maps, guided tours and live data that need the space of a laptop or desktop to be seen as intended. Please open your link again from one of those — it will be ready and waiting for you.*
- Two helpers so returning is effortless:
  - **Email this link to myself** (opens their mail app with the link filled in)
  - **Copy link**
- Small footer line: the standard ownership notice.

Tone: courteous and confident — an invitation to see it properly, not an error message.

## How it behaves

- Applies to all five proposals and every client link that opens them.
- It cannot be dismissed on a phone or tablet; nothing behind it plays, loads video or counts down.
- If you are signed in as an admin, a discreet "Continue anyway" link appears so you can still check things from your own phone. Clients never see it.
- Opening the notice on a phone does not use up or shorten the client's link beyond its normal timer.
- Rotating the device or resizing does not bypass it.
- Reduced-motion visitors get the notice without the entrance animation.

## Things to be aware of

- The phone-friendly layout built earlier stays in place underneath (it is what admins see with "Continue anyway"), so nothing is lost if you later decide to allow phones again.
- The illustration will be newly drawn in the existing engraved black-and-white style.

## Technical details

- New `useTouchDevice()` hook in `src/components/present/`: runs on the client only; true when `(pointer: coarse) and (hover: none)` matches and the shorter screen side is under ~1100px, or the user agent names a phone/tablet, or it is iPadOS-as-Mac (`MacIntel` with `maxTouchPoints > 1`). Returns `null` until checked to avoid a flash on desktop.
- New `DesktopOnlyNotice.tsx`: native `<dialog>` opened with `showModal()`, Escape cancelled, focus trapped, `aria-labelledby`/`aria-describedby`; body scroll locked; uses `btn-primary` / `btn-secondary`, `Illustration` (`spot` variant) and `OwnershipNotice`.
- Mount in `PresentDeck` so `/present/$slot` and `/b/$token` share it; while it is open, skip rendering deck sections (no media preload, no audio). Admin bypass uses the existing signed-in/admin flag already passed to the deck and is kept in session state only.
- Illustration generated to the illustration contract and stored as an asset pointer under `src/assets/illustrations/`.
- Copy kept in one constant in `src/lib/present/` for easy editing.
- Small unit test for the detection rule (phone, Android tablet, iPad-as-Mac, touch laptop, small desktop window).
- Browser check: iPhone and iPad emulation show the notice with no deck content or media requests; desktop at 1440 and a narrow desktop window do not; admin bypass works.
- Update `src/components/present/AGENTS.md` and the QA script (`scripts/qa/present-mobile.py` uses the admin bypass).

## Optional ideas

- Show "Your link is valid until <date>" on client links so visitors know how long they have to return.
