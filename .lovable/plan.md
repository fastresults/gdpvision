# Homepage contrast redesign: light grey canvas, solid white cards

## Why it reads as "all white" today
The page's three paper tones are almost identical (near-white #fcfcfa, #f7f7f2 and #f4f4ef), and cards use the same tone as the background with thin pale borders. Nothing visibly separates a card from the page.

## Design direction: gallery wall
The page becomes a cool light-grey wall, and every card is a crisp white panel resting on it. The white goes only where content lives, so the eye lands on the cards first.

- **Canvas**: one soft, slightly cool grey (about #EEF0F3) for every homepage section. No more alternating near-whites.
- **Cards**: solid pure white with a hairline border and a soft two-layer shadow (a tight edge plus a wide, faint glow). On hover, a card lifts slightly and its shadow deepens. Corners stay square, matching the institutional engraved look.
- **Rhythm**: about 32px between cards and generous section spacing, so each card stands on its own.
- **Where white stays full-width**: the opening banner and the closing briefing area stay white as bookends, giving the page a white–grey–white rhythm.
- **Dark moments stay**: the charcoal Chamber band stays dark. Its cards become slightly raised charcoal panels so they also separate from their background.
- **Illustrations, Second Brain, flow map, Vault diagram**: each sits inside one white "plate" card instead of floating on the background.
- **Inputs**: the country selector and the password-style fields use white fills on grey, which is already the expected form pattern.
- **Type and gold accents stay unchanged**. Muted text gets slightly darker so it keeps its contrast on grey.

```text
grey canvas ┌──────────┐ ┌──────────┐ ┌──────────┐
            │  white   │ │  white   │ │  white   │  ← soft shadow
            │  card    │ │  card    │ │  card    │
            └──────────┘ └──────────┘ └──────────┘
```

## Scope
Homepage only (`/`), plus the shared marketing header/footer where they touch the homepage. The rest of the platform, the password gate scene and the data/logic stay as they are.

## Technical details
- In `src/styles.css`, add tokens `--canvas` (grey), `--surface` (#ffffff) and `--shadow-card` / `--shadow-card-hover`, registered in `@theme inline` as `bg-canvas`, `bg-surface` and `shadow-card`. Add a `card-surface` `@utility` (bg-surface, border-line-200, shadow-card, hover lift, with no motion when reduced motion is on).
- In `MarketingHome.tsx`, change the section backgrounds (`top`, `briefing` → surface; all others → canvas) and replace the `bg-paper-50/60` and `bg-paper-0` card classes with `card-surface`.
- Apply `card-surface` to cards in `ChamberPanel` (charcoal variant), `NumberTile`, `IndexBand` logo tiles, `HomepageSecondBrain`, `DataDecisionFlow`/`ChamberDecisionJourneys` stage containers, `ExposureCarousel` and `SiteGallery`.
- Darken `ink-400`-level muted text on the canvas where its contrast falls below WCAG AA.
- Honour the existing rules: btn-* buttons, no left rails on Chamber cards, `Illustration` variants untouched.
- Verify with desktop and mobile screenshots of every section, plus a contrast check.

## Optional ideas
- Fix the inline black button in `SituationHero` to use `btn-primary`, per the button rule.
- Apply the same canvas/card system later to `/present`, `/vault` and `/record` for consistency.
