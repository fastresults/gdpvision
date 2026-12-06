# Private 72-hour links for the /present briefing

## What you get
- `/present` itself stops being open to anyone: only signed-in admins can view it directly.
- An admin page, "Briefing links", with a **Generate public link** button. You type the client's name (e.g. "Ministry of Finance, St Lucia"), click Generate, and get a link like `gdpvision.com/b/7f3a…` with a Copy button.
- Each link opens the full presentation — every slide, map, diagram, tour video, chapter, narration and live count — with no sign-in, exactly as you see it today.
- Each link works for exactly 72 hours from creation, then shows a clean "This briefing link has expired — ask your GDPVision contact for a new one" page.
- The admin list shows every link: client, created by, created at, expires in (countdown), status (active / expired / revoked), number of opens and last opened. A **Revoke now** button ends a link early. Generating a new link for a new client never affects other links.

## How it works
```text
Admin ──Generate──► new link row (random token, expires = now + 72h)
Client opens /b/<token>
   └─ server checks token: exists? not revoked? not expired?
        ├─ yes → sets a short-lived viewer pass (cookie, ends at the same expiry)
        │        → renders the same PresentDeck
        │        → every data call for the deck accepts the pass
        └─ no  → expired / invalid page (no deck content sent)
```
The expiry is enforced on the server on every request, not just in the browser, so a copied page or saved tab stops loading data once the 72 hours pass.

## Making every part work from the link
1. Audit every data call the presentation makes (tour catalogue, video assets, Antigua Second Brain counts, ministry/portfolio shapes, events, OECS/CARICOM rollout, any admin-only parts).
2. Calls that are already anonymous-safe stay as they are.
3. Calls that currently need sign-in get a "briefing viewer" path that accepts a valid link pass and returns only the same aggregate, public-safe shape — never private titles, text or minister data beyond what the deck already shows publicly. The sovereign firewall rule stays intact.
4. Tour videos, posters and narration are checked to load from the link with no session.
5. Browser test: open a fresh link in a signed-out browser, walk every slide, play each tour, seek chapters, confirm no errors; then force a link past its expiry and confirm the expired page and that data calls refuse it.

## Technical details
- New table `briefing_links`: `token_hash` (SHA-256 of a 32-byte random token; raw token shown once), `client_label`, `created_by`, `created_at`, `expires_at` (default now()+72h, fixed), `revoked_at`, `open_count`, `last_opened_at`. GRANTs + RLS: super-admins only via `has_role`; anonymous access only through server code with the admin client.
- Server fns in `src/lib/briefing-links/links.functions.ts`: `createBriefingLink`, `listBriefingLinks`, `revokeBriefingLink` (protected, super-admin); `redeemBriefingLink` (public, validates token, increments opens, sets HttpOnly signed cookie scoped to the expiry).
- Route `src/routes/b.$token.tsx` (noindex) → validates in loader, renders `PresentDeck`; expired/invalid state page.
- `/present` wrapped in the super-admin guard; `/present2` and `/present-antigua` reviewed and gated the same way.
- Shared helper `requireBriefingViewerOrAdmin` middleware for deck data fns that previously required auth.
- Admin page `src/routes/_authenticated/admin/briefing-links.tsx` with the workspace UI style; link added to the admin nav.
- Tests: link valid before 72h, refused at/after 72h, refused after revoke, unknown token refused.
- Update `AGENTS.md` (briefing access rule) and run `bun run headers && bun run map`.

## Open question for you
Should `gdpvision.com/present` be locked to admins (recommended, so the only public access is via timed links), or stay open as it is today with the links as an extra?
