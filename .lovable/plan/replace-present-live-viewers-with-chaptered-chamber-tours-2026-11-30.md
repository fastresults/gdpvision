# Replace /present live viewers with chaptered Chamber tours

## Recommendation
Swap each embedded live screen for a **chaptered, narrated 1920×1080 tour player** in the same slot. Each tour is a short video (about 60–120s) filmed from the real platform against Antigua & Barbuda, with a chapter rail beside it ("You'll press / You'll get"). The presenter can click any chapter to jump, pause or replay. That matches the style of your other project's brief.

Why video tours instead of live screens:
- They never depend on sign-in, cookies, cold starts or the 23-viewer preload, so they never show a blank or sign-in screen in front of a minister.
- Every frame is curated: nothing is half-loaded, private titles stay hidden, and every Chamber tells a complete story from question to outcome.
- They load fast and still work offline from cache and on phones.

## What gets converted
| Slot on /present | Today | Becomes |
|---|---|---|
| Chambers 01–10 viewers | Live admin screens | One tour per Chamber (10 tours) |
| Sovereign data switches | Live Data sources panel | "Government controls the data" tour |
| Antigua Second Brain | Live onboarding screen | "Building the national record" tour |
| eGov (atg.gdpvision.com) and summit websites | Live outside websites | Stay live (these are public sites, not the platform); optional poster fallback if one fails to load |

## Tour structure (each Chamber)
1. Hook: the question a minister would ask.
2. Three to five steps: what is clicked, what the platform returns, spotlight on the real control.
3. Outcome: the finished result (score, forecast, brief) and how it feeds the next Chamber.

Narration: warm, upbeat, confident human-sounding voice, plain government language, no guaranteed growth claims, consistent with the Economic Growth & Development Engine framing. No captions burned in; chapter text sits in the player.

## Build order
1. Tour player that drops into the existing viewer slot: video, poster, chapter rail, click to pause/resume, replay, respects reduced motion, fills width with no horizontal scroll.
2. Tour catalog: one entry per slot (key, Chamber, real route, script with hook / steps / outcome).
3. Tour records in Lovable Cloud: script, chapters, video, poster, status (idle, queued, producing, ready, failed), show-on-briefing switch. Public visitors see only enabled tours; only admins edit.
4. Admin → Tours page: edit scripts, pick a voice, queue, review, switch on. (The on-card popover from your brief is optional for /present; one admin page is enough here.)
5. Produce tours: sign in as a demo account, capture real screens read-only, measure the highlighted controls, voice each beat, add a soft music bed, render 1080p video, poster and chapter timings, upload and switch on.
6. Replace each viewer slot with its tour; keep the live screen as an admin-only "Open live" link.
7. Remove the preload coordinator for converted slots and update the briefing rules file.

## Demo data
Film only Antigua & Barbuda public data plus clearly fictional filler where a screen is thin, tagged so it can be removed. Never film private corpus titles. If a screen cannot be filled (needs a live outside connection), that tour is marked failed with a plain reason instead of filming an empty screen.

## Technical details
- New `src/components/present/TourPlayer.tsx` replaces `LiveFrame` at `PresentDeck.tsx` Chamber block (`demo.path`), `SovereignCorpusStep.tsx`, `AntiguaBrainStep.tsx`; `LiveFrame` kept for eGov and event sites.
- `src/lib/present-tours.ts` catalog; tables `public.card_tours` and `public.demo_seed_rows` with GRANTs + RLS (anon SELECT where enabled; admin write via `has_role`).
- Admin route `admin/tours`; videos/posters as Lovable assets with `.asset.json` pointers.
- Production uses Playwright capture, Gemini TTS, ffmpeg render (H.264, AAC 48k, +faststart), chapters strictly increasing.
- Unit tests: chapter timing validation and enabled-only visibility.

## Costs and limits
Voicing 12 tours uses AI credits (TTS for about 50–60 short beats plus one music bed). Media Scan stays off.

## Optional ideas
- On-card tour icons across admin hubs, as in your brief.
- Poster fallback for the outside websites.
