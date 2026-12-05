# Replace the briefing's Second Brain diagram with the Vault diagram

## Recommendation
Reuse the exact Vault diagram, including its gold "Begin" narrated walkthrough, in the "One trusted national record" section of the briefing. One shared piece means the two pages can never drift apart, and the briefing gains the guided tour for free.

## What changes
- Briefing (/present), "04 · At the core" section: the old diagram (World Bank, IMF… → Second Brain → Chamber outputs → Vault) is replaced by the Vault page's sovereign-firewall diagram with its Begin button, captions and playback controls.
- Heading and intro text stay; the intro gets one light edit so it mentions that private records stay inside the government's own perimeter, matching what the new diagram shows.
- The width cap widens slightly so the diagram reads at the same size as on /vault.
- The Vault page is unchanged.

## Not changed
- The second briefing deck (present2) and the homepage/Vault spots that still use the old diagram stay as they are unless you want them switched too.

## Technical details
- `src/components/present/PresentDeck.tsx`: in the `corpus` Step, swap `<SecondBrainFeed />` for `<VaultDiagramTour />` from `@/components/vault/VaultDiagramTour`; change wrapper `max-w-[1000px]` to `max-w-[1200px]`; drop the `SecondBrainFeed` import if unused.
- Narration audio and tour state are self-contained in `VaultDiagramTour`, so no new data or assets.
- Verify on /present at desktop and mobile: diagram renders, Begin starts narration, no overflow.
