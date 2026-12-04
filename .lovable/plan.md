# Events Admin in the platform style

## Recommendation
Keep the bold festival look only on the public `/events` pages. Move every Events Admin screen to the same paper, ink and gold workspace look as Super Admin. The tools stay the same and work the same way; only the look changes.

## What changes
- **Header**: swap the dark festival bar and coloured dots for the platform's paper header. It gets the wordmark, an "Events Admin" label and links for "View public site" and "Super Admin".
- **Section tabs**: use the platform's underlined, small-caps admin tabs (Dashboard, Series, Events, Agenda, Registrations, Site sync, Enquiries) in place of the rounded orange pills.
- **Pages** (Dashboard, Series, Events, Programme, Registrations, Sync, Enquiries): swap the thick black borders, rounded festival cards and display font for thin-line paper cards, serif headings and mono labels. Buttons use the platform's standard primary, secondary and ghost styles. All numbers use bold tabular figures.
- **Status colours**: registration, check-in and sync states use the platform's signal colours.
- **Access message**: the "Only administrators…" notice uses the platform's standard notice style.

## Technical details
- In `_authenticated/events-admin/route.tsx`, remove the `.theme-events` wrapper and the Big Shoulders/Figtree font link. Rebuild the layout with paper/ink/line/gold tokens to match `admin/route.tsx`.
- Replace `ev-*` classes in the 7 child routes and `components/events/admin/EventPicker.tsx` with `@theme inline` tokens. Buttons get `btn-primary`/`btn-secondary`/`btn-ghost`/`btn-accent`.
- Shared public parts (`EventParts`, `RegisterForm`, `LiveEventStage`, `LiveEventRibbon`) are left alone, so `/events` keeps its look. If an admin page reuses one, give it an admin wrapper or variant instead of restyling the public part.
- Update the AGENTS.md cardinal rule: only `/events` uses `.theme-events`, and `/events-admin` uses the platform admin tokens.
- Check: desktop and mobile screenshots of every admin tab, plus a check that `/events` looks unchanged.
