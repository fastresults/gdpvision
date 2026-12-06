# Fix duplicate Ministry OS assignments in the portfolio fan

## Audit findings (Antigua, 10 ministries in the Second Brain)

| # | Actual ministry (from records) | Shown today | Correct |
|---|---|---|---|
| 01 | Agriculture, Land, Fisheries & Blue Economy | Agriculture | Agriculture OS |
| 02 | Education, Creative Industries & Sport | Education | Education OS |
| 03 | Finance, Corporate Governance & PPP | Finance | Finance OS |
| 04 | Foreign Affairs, Trade & Barbuda Affairs | Tourism (wrong) | Foreign OS |
| 05 | Health, Wellness, Environment & Civil Service | Health | Health OS |
| 06 | Housing & Works | Agriculture (wrong) | Works OS |
| 07 | ICT, Utilities & Energy | Housing & Works (wrong) | Digital OS |
| 08 | Legal Affairs, Public Safety, Immigration & Labour | Legal | Justice OS |
| 09 | Social & Urban Transformation | Education (wrong) | Social OS |
| 10 | Tourism, Civil Aviation, Transportation & Investment | Agriculture (wrong) | Tourism OS |

Result today: 5 of 10 are wrong; Agriculture appears 3 times, Education twice; Foreign, Digital, Social and the real Tourism/Works are missing.

Cause: the matcher searches the ministry name and its long mandate text together, and takes the first rule in a fixed order. Mandates mention words like "land", "planning", "community", "investment", so earlier rules (Agriculture, Education, Tourism, Works) win over the ministry's real name.

## Fix

1. Match on the ministry name (slug) first; use the mandate only when the name matches nothing.
2. When a name matches several rules, pick the one whose keyword appears earliest in the name (the ministry's lead portfolio), not the first rule in the list.
3. Tighten keywords that cause false hits (e.g. bare "lands", "planning", "investment" only count from the name).
4. Show the actual ministry name on each public card (from the record slug, no minister names), with the Ministry OS label beneath — so a duplicate system would be visible as two different ministries rather than look like repeated rows.

## Tests

- Add a test with all ten real Antigua slugs + mandates asserting each maps to the correct OS above and that all ten are unique.
- Keep existing matcher tests passing.

## Verify

Open `/present#platform-wiring`, confirm 10 distinct portfolios in the table's order, no minister names shown, no page errors.

## Technical details

- Files: `src/lib/present/portfolio-services.ts` (`matchPortfolioType`, `MATCH_RULES`), `portfolio-services.functions.ts` (add `ministryName` via `formatMinistryName` to public shape), `PortfolioFan.tsx` (render name), `portfolio-services.test.ts`.
- No database changes.
