# Events Admin in the platform style

## Recommendation
Bring all of GDP Events, both the public `/events` pages and Events Admin, into the platform's paper, ink and gold style. Nothing changes in how anything works; only the look changes.

## What changes
- **Header**: swap the dark festival bar and coloured dots for the platform's paper header. It gets the wordmark, an "Events Admin" label and links for "View public site" and "Super Admin".
- **Section tabs**: use the platform's underlined, small-caps admin tabs (Dashboard, Series, Events, Agenda, Registrations, Site sync, Enquiries) in place of the rounded orange pills.
- **Pages** (Dashboard, Series, Events, Programme, Registrations, Sync, Enquiries): swap the thick black borders, rounded festival cards and display font for thin-line paper cards, serif headings and mono labels. Buttons use the platform's standard primary, secondary and ghost styles. All numbers use bold tabular figures.
- **Status colours**: registration, check-in and sync states use the platform's signal colours.
- **Access message**: the "Only administrators…" notice uses the platform's standard notice style.

## Public /events pages
- Event home, Live Summits, series, single event and host pages switch from festival colours and condensed display type to the platform's serif headings, thin-line cards and gold accents.
- The scrolling banner (pauses on hover), live previews, cards that open event sites in new tabs, and registration all keep working as they do now.
- Photos of real events stay. Decorative colour blocks are replaced with engraved illustrations, following the platform's illustration rule.

## Technical details
- In `_authenticated/events-admin/route.tsx`, remove the `.theme-events` wrapper and the Big Shoulders/Figtree font link. Rebuild the layout with paper/ink/line/gold tokens to match `admin/route.tsx`.
- Replace `ev-*` classes in the 7 child routes and `components/events/admin/EventPicker.tsx` with `@theme inline` tokens. Buttons get `btn-primary`/`btn-secondary`/`btn-ghost`/`btn-accent`.
- Restyle `routes/events*.tsx` and `components/events/*` (`EventParts`, `RegisterForm`, `LiveEventStage`, `LiveEventRibbon`) with platform tokens, and drop `.theme-events` and the festival font link from `events.tsx`.
- Once nothing references them, remove `.theme-events` and the `ev-*` tokens from `src/styles.css`.
- Update the AGENTS.md cardinal rule: GDP Events uses platform tokens. Also remove `/events` from the illustration exceptions.
- Check: desktop and mobile screenshots of every admin tab and public events page, then test the banner pause, external links and the registration form.
