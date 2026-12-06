# Ministry OS — a named system for every ministry, listed under E-government systems

## What every ministry in a cabinet has
Whatever the country, every ministry runs the same six kinds of work:
1. **Mandate & policy**: its legal remit, policies and Cabinet papers.
2. **Services to the public**: applications, permits, licences, grants and payments.
3. **Budget & procurement**: its allocation, spending, tenders and vendors.
4. **People & case work**: officers, queues, approvals and sign-off limits.
5. **Performance**: KPIs, delivery milestones and reports to Cabinet.
6. **Communications**: public notices, parliamentary questions and stakeholder replies.

So every ministry needs the same toolkit: a **service desk** (citizen requests in), a **case workspace** (officers process them), an **approvals lane** (up to the Minister's Desk), a **budget & procurement tracker**, a **KPI board** and a **communications outbox**. All of it is wired to the Second Brain and e-government.

## The brand name
- Umbrella: **Ministry OS**, the operating system of a ministry. It's short and easy to understand, and the same name works in every OECS and CARICOM country.
- Each ministry gets its own instance named after its portfolio: **Finance OS, Health OS, Education OS, Tourism OS, Agriculture OS, Works OS, Digital OS, Justice OS, Foreign OS, Social OS**, plus a general **Public Service OS** for any ministry not yet matched.
- Strapline: "Every ministry, one operating system. Every service, one front door."

## What changes on the slide
- The **E-government systems** card gets a "Ministry OS" list underneath, in the same style as the Events and Chambers lists. It shows one line per ministry system, e.g. "Finance OS: tax clearance, concessions, procurement".
- The list comes from the ministries in the Second Brain, so each country shows its own cabinet. Ministries we don't recognise fall back to Public Service OS.
- Clicking a system opens its schematic: the six toolkit workspaces, its top services, its automation steps and its KPIs, plus links to the Minister's Desk and e-government.
- The side panel and mobile view show the same list.
- Public visitors see only the system names and toolkits. Minister names stay hidden, as they are today.

## Technical details
- `src/lib/present/portfolio-services.ts`: add `systemName` (e.g. "Finance OS") and `tagline` to each `PORTFOLIO_TEMPLATES` entry, plus a shared `MINISTRY_OS_TOOLKIT` constant (the six workspaces). The fallback template becomes "Public Service OS".
- `platform-wiring.ts`: rename the e-gov group's subtitle to "Ministry OS for every portfolio · services, permits, payments". Fill the `egov` group's `items` from the portfolio shape (deduplicated by system name). Each item has a `drillNodeId` pointing to a generated `ministry-os-<type>` node.
- `EcosystemMap.tsx`: reuse the existing `items` rendering. Feed the e-gov items from `getPortfolioShape` (already public and anonymous) and let the card grow to fit up to 11 lines.
- Tests in `portfolio-services.test.ts`: every template has a unique `systemName` ending in "OS", and unmatched ministries map to Public Service OS.
- Update `src/components/present/AGENTS.md` with the naming rule.

## Optional ideas
- Each Ministry OS later becomes a real signed-in workspace route for ministry staff.
