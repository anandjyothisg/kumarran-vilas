# Design tokens

All values live in `client/src/index.css`, inside `@theme`. They equal what the pages used before the polish pass (checked by pixel-diff, see `reports/UI_POLISH_REPORT.md`). Tailwind turns each `--color-*` into utilities, so `--color-ink` gives `text-ink`, `bg-ink`, `ring-ink/10`, `decoration-ink` and so on.

## Change the brand colour in one place

Edit the value of `--color-ink` (and the roles below it) in `index.css`. Every component, the chat panel (`ChatPanel.css`), the print sheet and the content pages read these variables. Remaining non-token colours are listed at the end.

## Palette switch

Colour roles now live in `client/src/palettes/` (`base.css` shared, plus one of `minimal.css`, `turmeric.css`, `marigold-tulsi.css`). `client/src/palette.css` is the single switch (change the second `@import`). New roles: `accent`, `accent-strong`, `accent-soft`, `highlight`, `proof-icon`, `success`, `danger`, `danger-strong`, `focus`. Values and contrast: `docs/COLOUR_AUDIT.md`. The table below shows the original (variant A) values.

## Colour roles

| Token | Value | Role |
|---|---|---|
| `--color-ink` | `#4a1610` | Headings, primary text, dark surfaces (badges, curtain, active pack) |
| `--color-ink-hover` | `#8f1d16` | Link hover colour on ink text |
| `--color-muted` | `#6f5240` | Secondary text. At least 4.5:1 on paper, paper-deep and card tints |
| `--color-gold-line` | `#c9a24b` | Hairlines, underline decorations, accents |
| `--color-gold-pale` | `#f3dfa6` | Text and figures on ink surfaces |
| `--color-gold-deep` | `#a3741f` | Small icons on paper |
| `--color-paper` | `#fbf7ee` | Cards, plates, outline buttons |
| `--color-paper-deep` | `#f1e5ca` | Section grounds |
| `--color-paper-sand` | `#f3ead6` | Image placeholder ground (before each product's own `tint`) |
| `--color-paper-pale` | `#fffcf5` | Product listing ground |
| `--color-chat` / `--color-chat-hover` | `#742d20` / `#823729` | Chat launcher, header and user bubbles |
| `--color-whatsapp` / `--color-whatsapp-dark` | `#167a40` / `#126633` | WhatsApp actions. White on `#167a40` is 5.4:1 |

Older scales still defined and used by some pages: `maroon-*`, `amber-*` (softened), `sky-*` (navbar, 404 button, chat status), `accent-*`. Per-product plate colours are data (`tint` in `data/products.js`).

## Typography

- Families: `--font-display` and `--font-body` are both Plus Jakarta Sans (self-hosted, variable), then a metric-matched fallback, then system fonts, then Nirmala UI and Noto Sans Tamil/Devanagari/Telugu so replies in those scripts render without extra downloads.
- Scale classes: `.t-eyebrow`, `.t-h2` (fluid, 28 px at 320 wide to 34 px at 1200+), `.t-body` (fluid 15 to 16 px). `text-wrap: balance/pretty` were tried and dropped (they cost layout time and caused a layout shift in measurement). Tables and `<output>` use tabular numerals.
- `.prose-page` styles headings, links, lists and tables of the content pages (About, Contact, FAQ, policies).

## Motion

Shared easings and viewport settings are in `components/motion-tokens.js` (`EASE_OUT`, `EASE_IN_OUT`, `EASE_SOFT`, `VIEWPORT`). Rule: animate `transform`, `opacity` and `clip-path` only; first-screen content is never hidden before hydration.

## Shared components

`components/ui.jsx`: `Button` (variants `whatsapp`, `outline`, `ghost`, `primary`; sizes `md`, `lg`; `loading`, `disabled`, `block`), `Badge`, `Eyebrow`. `components/Breadcrumbs.jsx`, `components/InfoPage.jsx`, `components/ProductCard.jsx`.

## Focus, print, forced colours

A zero-specificity base rule gives every link, button and field a 2 px ink focus ring (components that draw their own ring win). `@media print` hides navigation, buttons and maps, leaving page content and prices. `forced-colors` uses the system Highlight colour for focus.

## Not (yet) tokens

- Per-component shadows and radii (`rounded-[3px]`, `rounded-[4px]` and arbitrary shadow strings): the same few values repeat, but replacing them site-wide would be a risky sweep for no visual gain; the audit lists them.
- A handful of one-off tints in `Legacy.jsx`, `Story.jsx` and `ProductStage.jsx` (stage lighting, card tones).
- Arbitrary Tailwind sizes such as `text-[0.9375rem]`.
