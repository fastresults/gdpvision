# /present briefing components

- **Briefing flow fit**: `/present` fits only the desktop Data & Decision Flow diagram on a fixed reference canvas; keep the reserved-space reading tray outside that transform and flush to the slide’s right edge so it remains readable and collapsible. Mobile keeps the native stacked flow.
- **Briefing tours & preload**: Chambers 01–10, Sovereign Corpus, and Antigua Second Brain render `TourPlayer` (backed by `public.card_tours` and `src/lib/present-tours.ts`) instead of live admin iframes, with an admin-only "Open live" link. `LiveFrame` + `ViewerPreloadProvider` remain only for external public websites (eGov and summit sites).
