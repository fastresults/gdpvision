# Second Brain slide: add Chamber outputs column and two-way Vault link

## Recommended layout (left to right)

```text
 GLOBAL AGENCIES ─┐  ┆ APPROVED FINDINGS ONLY
 World Bank       │  ┆ TWO NAMED OFFICIALS     CHAMBER OUTPUTS
 IMF ...          ├──┆──▶ ( SECOND BRAIN ) ──▶ AND REPORTS          ⇄  [ VAULT ] ◀── VAT, customs,
 National stats   │  ┆                          01 Fiscal ...              in-country      ministry records...
                  ┘  ┆                          ...10
```

1. **Clear separation at the boundary line.** The "Approved findings only · Two named officials" caption moves fully to the left of the dashed line (right-aligned against it), so it reads as the gate the global feeds pass through. A small gap separates the line from the Second Brain.
2. **New "Chamber outputs and reports" column** directly right of the Second Brain, with that header above ten vertically stacked Chamber rows (number + short name, each with its Chamber colour dot matching the wheel segment). Thin fan lines run from the wheel's right edge to each Chamber, showing the brain feeding every Chamber.
3. **Two-way link to the Vault.** Replace the single right-to-left arrow with a paired channel between the Chamber column and the Vault: two parallel lines with arrowheads at both ends, one dot travelling Vault → Chambers (approved national data in) and one travelling Chambers → Vault (outputs and reports stored back), labelled "Data in · Reports back". Dots stay still for reduced-motion users and pause with the existing click-to-pause.
4. **Vault and private sources shift right** to make room; their labels and the "Sovereign boundary · Private rows never cross" footer stay as they are. The overlapping "In-country" and "Government-held hardware" labels get clearance from the source lines.

## Technical details

- Single file: `src/components/present/SecondBrainFeed.tsx`. Widen the SVG viewBox (or compress the agency fan) so the new column fits without shrinking text; recompute `vaultX`, private-stream endpoints and footer positions.
- Chamber list comes from the existing shared chamber data (number, name, accent token) so names/colours match the homepage and wheel.
- Two-way motion: two `animateMotion` dots on mirrored paths, `keyPoints` reversed for the return direction; reuse the existing reduced-motion and pause handling.
- Verify in the browser at desktop width that nothing overlaps and the mobile stacked view still reads.
