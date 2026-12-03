# Sovereign Vault diagram — built directly on /vault

## What happened
The diagram on /vault is not in an iframe: it renders the shared `/present` diagram component directly on the page. The redesign was recommended last turn but not built yet, because I asked for go-ahead first. This plan builds it.

## The new diagram (left to right)
1. **Outside — Public global sources**: World Bank, IMF, UNDP, WHO, UNODC, TI, WEF, WIPO, UN DESA, FATF, ECCB, National Statistics Offices. Inbound-only streams cross the firewall; nothing flows back out to them.
2. **Sovereign Firewall — Government-held server** (one solid, labelled, locked perimeter enclosing):
   - Private sovereign data (VAT, Customs, Arrivals, Ministry records, Payroll & licences, Cabinet papers) — never crosses the perimeter.
   - The Second Brain & local AI — calculations, models and methods run here only.
   - Chamber 01–10 outputs and internal reports for Cabinet and ministries.
   - Flows inside: private data ⇄ Second Brain ⇄ Chamber outputs.
3. **Outbound release gate** on the right edge: "Two named officials · Approved findings only". Only cleared public reports / investor summaries exit; raw rows, models and methods are shown as blocked.

Keeps: hover/tap tooltips, gentle animated particles, reduced-motion support, link to the live Second Brain, no edge clipping, Light mode, engraved monochrome style.

## Technical details
- New `src/components/vault/SovereignVaultDiagram.tsx` (self-contained SVG + HTML tooltips), replacing `<SecondBrainFeed context="vault">` in `src/routes/vault.tsx`.
- `/present` keeps `SecondBrainFeed` unchanged; remove the `vault` context branch if unused.
- Verify in the browser at desktop and mobile widths: no clipping, tooltips work, reduced motion stops particles, zero page errors.
- Vault tour video still shows the old diagram; re-record only if you ask.
