# Personal message exchange section on /present

## Placement
New section between the Cover (section 1) and "How the platform is wired" (section 2).

## What visitors see
Four columns on desktop (stacking to two pairs on mobile):
1. Recipient photo (the client)
2. Message to the recipient: audio player with the polished transcript beside it
3. Admin photo
4. Second message: audio player with its polished transcript
Play buttons use the shared pulsing amber play arrow. Empty slots are hidden for visitors.

## What the admin can do (signed-in super-admin only)
- Upload or replace each photo.
- Press Record, speak, Stop; audio is saved and automatically transcribed.
- Edit the transcript by hand, or press "Enhance with AI" with an optional instruction (e.g. "more formal") to polish the text; preview, then accept or revert.
- Re-record or delete a message.

## Scope of each message
Pending the open question: either attached to each 72-hour client link (managed from Briefing links) or one shared section.

## Technical details
- Table `briefing_messages` (link id or null for shared, slot recipient/admin, photo path, audio path, transcript_raw, transcript_final); GRANTs + RLS: super-admin write; public read only via server fn validating the briefing pass.
- Private storage bucket `briefing-media`; served through short-lived signed URLs.
- Recording with MediaRecorder in browser; upload via protected server fn.
- Transcription: AI Gateway default transcription model; enhancement: default text model, streamed.
- Component `PersonalMessageStep.tsx` in `src/components/present/`, rendered in `PresentDeck` and therefore also on `/b/$token`.
