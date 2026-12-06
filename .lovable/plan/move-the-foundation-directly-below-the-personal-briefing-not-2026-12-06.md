# Move "The Foundation" directly below the Personal briefing note

## What changes
The "02 · The foundation" section (headline "Growth starts with data the world trusts.", trusted-frameworks carousel, National Data Maturity Ladder and the pull quote) moves up so it sits immediately after the Personal briefing note and before "How the platform is wired".

New order:
```text
Cover
Personal briefing note
The foundation   <- moved here
How the platform is wired
What GDPVision is
Ten Chambers. One engine.
The corpus ...
```

Why this is best: the personal note introduces you, then the foundation establishes trust in the data before the audience sees the platform wiring — evidence first, then the system built on it. Nothing is duplicated; content and controls stay identical.

Applies to all five proposals and client links automatically (they share one deck).

## Technical details
- In `src/components/present/PresentDeck.tsx`, cut the `<Step id="why">` block (lines ~1007–1061) and paste it right after the `personal-message` Step (~line 909).
- Both neighbouring steps use `tone="tint"`; switch the moved `why` step to the default (untinted) tone so the two sections remain visually separated.
- Check the "02" section number label still reads sensibly; renumber if it now conflicts with neighbours.
- Verify in the browser: one `#why`, order personal-message → why → platform-wiring, carousel arrows and ladder still work, no page errors.
