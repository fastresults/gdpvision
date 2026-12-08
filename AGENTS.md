# AGENTS.md — GDPVision navigation index

Read this first, then the matching `docs/map/<domain>.md` . Full ref: `docs/map/agents-full-reference.md`.

Stack: TanStack Start (React 19, Vite 7) on Cloudflare Workers · Tailwind v4 · Supabase (Lovable Cloud) · AI SDK via Lovable AI Gateway.

## Cardinal rules

- **Vault presentation**: separate the opening circuit from contained `Illustration` artwork and asset pointers; preserve data controls.

- **Decision playback**: national, Chamber, and Vault diagram examples share `PlaybackStrip`; manual navigation pauses, replay restarts the example, and Chamber selection follows an explicitly sorted index so controls and story state stay aligned. Narrated playback in `DataDecisionFlow`, `ChamberDecisionJourneys`, and `VaultDiagramTour` is audio-paced (act-paced in By Chamber, with visual beats spread across each clip's duration); timed `STEP_MS` / `BEAT_MS` pacing runs only when narration is off.

- **Decision presentation copy**: keep scenario title keys and route edges stable; derive stage inputs from route source nodes rather than parsing display captions, so plain-language copy changes cannot break journey lookup or evidence assembly.

- **Events/nav**: `/events` and `/events-admin` use the main platform paper/ink/gold tokens (no `.theme-events`); events are editions of an `event_series`, upserted on series+edition; public nav comes only from `NAV_GROUPS`.
- **Buttons**: `btn-primary`/`btn-secondary`/`btn-ghost`/`btn-accent` from `src/styles.css`; never inline `bg-ink-* text-paper-*`. Only `@theme inline` colour tokens exist.
- **Video play controls**: every video-start arrow uses `VideoPlayIcon` (`src/components/media/VideoPlayIcon.tsx`) with `--amber-play` and `pulsing={!hasPlayedOnce}` so video starts stay visually distinct from non-video actions. On the proposal decks (`.prs-deck`) the scoped red variant in `present-mobile.css` overrides this: tour/video controls carry `btn-tour` or `prs-media-btn` (red fill, white glyph, slow pulse).
- **Single active audio**: every sound-producing player registers with `src/lib/media/now-playing.ts` (`installMediaPlayGuard` in `__root.tsx` covers DOM `<audio>`/`<video>`; programmatic `new Audio()` players call `claimPlayback`/`releasePlayback`) so starting any video, tour or narration pauses the previous one.
- **Measuring-body logos**: use static official assets via `src/assets/measuring-bodies/*.asset.json`, with provenance in `sources.md` and a fixed contain-fit slot in `IndexBand`; this keeps institutional identity accurate without runtime lookup or layout shifts.
- **JSON in UI**: `<PrettyJson>`; raw `JSON.stringify` only in `<textarea>`/collapsed `<details>`.
- **Illustrations**: monochrome engraved graphite via `<Illustration>`; variants `mark`/`spot`/`aside`/`rule`, one per section, never full-bleed. Exceptions: marketing hero, `/present` closing `plate`, and the homepage password gate (`GateArtwork`). Spec: `docs/illustration-contract.md`.
- **Header logo**: Wordmark links call `scrollToTop()`.
- **Home gate**: `/` content renders only after server-checked `SITE_PASSWORD` (session cookie, `site-gate/`); the form also posts natively to `/api/site-unlock` so unlocking never depends on client JS loading.
- **Home unlock continuity**: Keep the gate opaque until homepage code is loaded and the server-checked loader switches content; whole-page fades create a blank flash between the gate and lazy homepage.
- **Second brain no-dup**: every ingest/commit path upserts on a normalized key (`docs/map/corpus.md`).
- **Explain**: derived figures use `<Explain>` + registered rationale, never bare tooltips. Homepage and Brief share `proposedInputForCountry`.
- **Public tables**: every `CREATE TABLE public.*` has GRANTs + RLS + policies in the same migration.
- **Server fns**: `createServerFn` in `src/lib/<domain>/*.functions.ts` with `@domain/@tables/@ui` header; `.server.ts` is server-only; admin client via `await import('@/integrations/supabase/client.server')` inside handlers.
- **Query retry**: QueryClient retries transient failures via `src/lib/query-retry.ts` (never auth/not-found); admin loader routes use `RouteRetryError`.
- **Auth**: protected fns use `requireSupabaseAuth`; call from components (`useServerFn` + `useQuery`), never public loaders.
- **Impersonation**: `useImpersonation()` → `viewAs.country_code` for super-admins.
- **AI research**: go through the corpus gateway + fallback waterfall (`fallback.server.ts` → Perplexity → Gemini → infer); never call providers from components.
- **Tour truthfulness**: tour briefing visuals and narration state only what saved rows or the live site show (counts, approval mode, connection state); hard-coded claims drifted from reality in Chamber 09 v3.
- **Briefing**: `/present` layout and viewer-preload rules live in `src/components/present/AGENTS.md`.
- **Client-link actions**: every control a `/b/$token` visitor can press calls a link-scoped fn in `src/lib/present/ledger-public.functions.ts` (`requireBriefingOrAdminAccess`), passed in as an override; AI calls go through `withBriefingAskQuota`. Signed-in-only fns fail for visitors, and admins never see it while testing.
- **Proposal mobile layouts**: Keep phone-specific layouts and touch typography scoped to the shared `PresentDeck`; use data-backed native `PhoneSheet` dialogs for diagram detail so five slots and client links stay identical without changing workspace or access rules.
- **Minister's Desk**: one-screen office dashboard; pure rules in `src/lib/office/desk.ts`; details open in the no-portal `DeskDrawer` so office theme tokens apply.
- **Directive workspace**: the directive UI is the single `DirectiveWorkspace` (`src/components/office/`), rendered by the Minister's Desk (`ChiefOfStaffPanel`) and by Ask the Ledger's Directive mode (`LedgerDirectives`, only where a signed-in page passes `allowDirectives`; never on `/present` or `/b/$token`), so every place that takes directives behaves identically.
- **Chief of Staff persona**: on signed-in pages the assistant is named Chief of Staff (`AskTheLedger` with `allowDirectives`; visitors keep the Ledger Q&A). Her character is the single `PERSONA_BRIEF` in `directives/persona.ts`, used by the planner, gap check and review; her closing line is built by pure `completionLine` from saved counts so it cannot overstate. Every message goes to `converseWithChief` (`converse.server.ts`, rules in `converse-rules.ts`): with the saved conversation (`office_chief_turns`, server-written only) she answers questions and status checks herself from read-only look-ups, self-checks her figures, and only hands work to the planner; keyword `intent.ts` is just the fallback, so wording can never turn a question into a work order. She may pause a task once to ask (`needs_input`, only the user's answer or the three-minute release in `enforce_directive_limits()` re-queues it; waiting time is not counted) and reviews every draft before filing (`review-rules.ts` + `review.server.ts`, one correction, `qc_status` on outputs). Voice is hands-free (`useVoiceRecorder` auto-stop; the microphone reopens only after her line ends) and nothing needs a second press. Sound is `cues.ts`: the bell on every attention moment, her voice via `speakDirectiveLine`, which speaks only text saved on the directive or conversation turn (never text from the browser) and caches audio in the private `chief-of-staff-voice` bucket. Her voice and the bell each use one lasting player unlocked by `primeSound` on the first press (strict browsers refuse sound started later on a fresh player); a message typed while she is busy is queued and sent by itself, and she finishes one answer before speaking the next (`whenQuiet`).
- **Chief of Staff directives**: one directive becomes a validated task plan in `office_directive*` tables; pure rules and the tool catalogue live in `src/lib/office/directives/plan-rules.ts` (each tool wraps an existing platform function), and nothing is saved or run unless `validatePlannerOutput` passes, so the UI and executor only ever read database state. Plan edits and typed/spoken gate commands go through pure `plan-edit.ts`; only `confirmDirectivePlan` releases tasks, and only an exact approval phrase counts as approval, so a mis-heard sentence can never start work. Approved tasks run only in `executor.server.ts` (pure rules in `run-rules.ts`), started by the database calling `/api/public/hooks/directive-run`; tools call the `*-core.server.ts` twins of signed-in functions with the approver's id after re-checking their ministry access, because a background run has no session. A finished run is reopened only by `retryFailedDirectiveTasks` (pure `tasksToRetry`: failed/blocked tasks plus filing, never completed work), and the audit trail is worded by pure `audit.ts` from saved `office_directive_events` rows, so it can only state what was recorded. Time limits (5 min per task incl. retries, 30 min of approved work, nothing open past 35 min) are enforced by the database's `enforce_directive_limits()` on a self-switching-off minute check, so they hold with no browser or runner alive; the same numbers in `run-rules.ts` only shorten in-flight attempts and drive the panel's closing time — change both together. Database guard triggers (`guard_office_directive*_change`) allow signed-in users only the workflow's own status moves, set the limit clocks themselves, keep approvals in the approver's own name and reserve starting/completing tasks for the runner; planner results are written through `settle` (only while still `planning`), so a late result can never reopen a closed directive — a new status or step must be added to the trigger's allowed moves.
- **Signed-in workspaces**: `_authenticated/route.tsx` applies `.workspace` (sans display, dense layout; `.workspace-paper` opts back into serif for document previews/prints); shared primitives live in `src/components/workspace/` (`WorkspaceHeader`, `StatStrip`, `PanelTabs`, `WorkList`, `BriefingDrawer`, `WorkspaceRail`).
- **Briefing data**: `/present` gives public visitors only aggregate counts or anonymous shape (`getCorpusSnapshot`, `getCountryBrainShape`), never titles or text; real rows only for signed-in admins via protected fns. `CorpusMark` is the default Second Brain drawing in briefing circuits; the sovereign-corpus circuit intentionally uses the compact Elevating GDP puzzle mark.
- **Briefing links & proposals**: `/present` redirects to `/present/1`, and `/present/$slot` (slots 1–5) is super-admin only (`_authenticated/present.tsx` + `present.$slot.tsx`); all five proposals share `PresentDeck` with per-proposal messages (`briefing_proposal_messages`), configurable link timers (`briefing_proposals`), and short server-verified client links at `/b/$token` (`briefing_links`, managed at `/admin/proposals`, pure rules in `src/lib/briefing-links/rules.ts`).
- **Enterprise tour reproduction**: Keep its renderer, live geometry, speech timings and motion tests together under `docs/tours/enterprise-map-v2`; review encoded transitions before registration so production changes remain reproducible.
- **Ownership & copyright**: render all copyright and IP notices through `OwnershipNotice` (`src/components/legal/OwnershipNotice.tsx`) so owner attribution stays consistent across public pages, proposals, tours, workspaces, and print views.

## Do not edit

`src/routeTree.gen.ts`, `src/integrations/supabase/{client,client.server,auth-middleware,auth-attacher,types}.ts`, `.env`, `supabase/config.toml`.

## Where things live

- Chambers 01–10: admin routes `admin/countries/$code/<chamber>`; components/server fns per chamber in `docs/map/chambers.md`. New chamber section → update that map.
- Onboarding: stage order in `src/lib/country-onboarding/stages.ts`, orchestrator `orchestrator.functions.ts`. New stage → update `docs/map/onboarding.md`.
- Corpus: types `src/lib/corpus/types.ts`, gateway `corpus/gateway.server.ts`, writers `corpus/writers.server.ts`, searchers `corpus/searchers/*`. RLS via `has_country_access`.
- Shells: `__root.tsx`; `_authenticated/route.tsx` (auth gate); `admin/route.tsx` (super-admin); `console.tsx` (country users); `instrument/route.tsx`; `narrative/route.tsx`; `index.tsx` (`MarketingHome`).

## Map drift guard

After adding a server fn, migration or route: `bun run headers && bun run map`. CI runs `bun run check:maps`.

<!-- LOVABLE:BEGIN -->
- Public website shells use `public-site` to scope the grey canvas and white-paper tokens; framed public tools use `public-card`, keeping workspace themes, playback scenes, and print output independent.
- Homepage scrollers share a once-per-visit visible-entry horizontal step; manual input and reduced motion cancel it so discovery never competes with browsing.
<!-- LOVABLE:END -->

Subfolders may have their own `AGENTS.md` (e.g. `src/lib`); read it first.
