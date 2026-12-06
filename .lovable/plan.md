# Clear "who is this for / who is presenting" per proposal

## What exists today
Each of the five proposals already stores its own two people separately (the target and the presenter, each with name, title, photo, recorded message and transcript). The problem is the admin screen: it embeds the same presentation block clients see, so it is not obvious which proposal's people you are editing, or who is set up where.

## What changes in Admin → Proposals (1–5)

1. **Proposal cards show their people at a glance**
   Each of the five cards at the top shows two small avatars with names: "For: <target>" and "From: <presenter>", plus a status ("Message recorded", "No photo yet"). Empty slots say "Target not set". You can see all five pairings without opening anything.

2. **A dedicated "People" panel for the selected proposal**
   Replaces the embedded presentation block with two side-by-side forms, clearly titled:
   - **Proposal target** — name, title/ministry, photo upload, record message, transcript, Enhance with AI.
   - **Presenter** — same fields.
   A banner reads "Editing Proposal 3 · Client: <client>" so it is always clear which proposal you are changing.

3. **Reuse a presenter across proposals**
   The presenter is often you. A "Copy presenter from Proposal 1" option fills name, title and photo (message stays separate, since each pitch is different). Target is never copied.

4. **Live preview + checklist before sending**
   A "Preview as client" button opens that proposal's page. The Generate link button warns if the target name, photo or message is missing.

## Order of work
1. Card summaries (read existing per-proposal people).
2. People panel with two labelled forms.
3. Copy-presenter action.
4. Pre-send checklist and preview button.
5. Check in browser: set different targets on Proposals 1 and 2 and confirm each client link shows only its own people.

## Technical details
- No new tables: `briefing_proposal_messages` already keys rows by `(proposal_slot, slot)` with slots `recipient` / `admin`.
- Add a protected server fn returning a per-slot summary (display_name, role_title, has photo/audio) for all five slots, for the cards.
- Split `PersonalMessageStep`'s editor into a reusable `PersonMessageEditor` used by the admin panel; the public deck keeps its read view.
- Copy-presenter: server fn copying display_name, role_title, photo_path from source slot's `admin` row (super-admin only).

## Optional ideas
- Saved "presenter profiles" library for multiple team members.
