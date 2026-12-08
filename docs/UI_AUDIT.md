# UI audit (before the polish pass)

Method: the visual matrix (`client/scripts/visual-matrix.mjs`, label `before`): 224 screenshots, 8 pages, Chromium at 20 viewports from 280x568 to 2560x1440, Firefox and WebKit at 3 viewports, plus mobile menu, chat, 200% text zoom, reduced motion and 4x slow CPU, with automatic layout metrics (overflow, tap-target size, image dimensions, console errors). Plus a code read of every component. **Limits**: I inspected a sample of the screenshots by eye (home at 320, 375 and 1440, a product page, a category page) rather than all 224, so the findings below are mostly the ones the metrics and code reading expose. Real iOS Safari and physical devices were not available.

Tiers: **1** invisible consistency, state, accessibility and responsiveness fixes (done); **2** visible refinements inside the theme (done); **3** anything a visitor would notice as "different" (not done, listed for approval).

## Measured defects

| # | Finding | Evidence | Impact | Tier | Status |
|---|---|---|---|---|---|
| 1 | **Hydration error with reduced motion**: the "85+" counter started from a value that depended on the visitor's motion preference, so the server HTML and first client render disagreed (React error 418, whole page re-rendered) | console error in `reduced-motion/home` | Wasted work, flicker, risk for visitors who prefer less motion | 1 | Fixed (`Story.jsx`) |
| 2 | Horizontal overflow at 320 px on `/contact`: the long email address could not wrap | overflow 16 px, 320x568; 56 px at 280 | Page scrolls sideways | 1 | Fixed (`overflow-wrap` in `.prose-page`) |
| 3 | Overflow at 280 px on a product page: the "More … products" link under a narrow header | 13 px at 280x653 | Same | 1 | Fixed (link now "More in this range", wraps) |
| 4 | **Copy bug**: the category link on a product of the "other" range read "More other products products" | seen in the DOM probe | Looks careless | 1 | Fixed |
| 5 | **200% text zoom** broke the layout at 375 px: logo sized in rem doubled, quantity stepper and the FAQ table overflowed (16, 120 and 43 px) | zoom200 shots | Fails WCAG text-resize intent | 1 | Fixed: logo fixed at 48 px, stepper wraps, table scrolls inside its own box |
| 6 | **Tap targets under 44 px** (1,308 occurrences over 224 shots): desktop/tablet navbar links 36 px tall, "Back to top" 20 to 39 px, hero indicator buttons 20 to 22 px tall, product-page "More" link 24 px, links inside the FAQ price table 19 px, footer links about 34 px | `smallTapTargets` | Hard to hit on touch | 1 | Fixed (heights raised to 44 without moving the visible design; footer and table links grow only on coarse pointers) |
| 7 | Filter-chip thumbnails had no width/height | 192 occurrences, 6 images | Possible layout shift | 1 | Fixed |
| 8 | WebKit console message from the Google Maps iframe ("Permission policy Fullscreen") | webkit `contact` | Noise only; third-party | 3 | Not changed |

## Consistency findings

| Finding | Tier | Status |
|---|---|---|
| 189 hard-coded hex colours; the ink colour `#4a1610` appeared 98 times and was redefined in 4 files | 1 | Replaced by theme tokens (`ink`, `muted`, `paper`, `gold-line` ...) in 14 files, CSS and the chat stylesheet. Pixel-diffed (see report). `docs/DESIGN_TOKENS.md` |
| Near-duplicate button class strings in the product page and footer (WhatsApp, outline) | 1 | One `Button` component (`components/ui.jsx`) plus `Badge` and `Eyebrow`; adopted by the product page and footer |
| Fixed type sizes with a hard step at 768 px | 2 | `.t-h2` and `.t-body` are fluid (`clamp`) |
| Orphaned words in headings and paragraphs | 2 | Tried `text-wrap: balance` and `pretty`; **dropped**: measured TBT up to 410 ms and CLS 0.128 on the throttled run. Orphans left as they were |
| No global focus style; some controls had none | 1 | One zero-specificity focus ring; components with their own ring win |
| Chat used emoji as interface icons (and a very large crown emoji) | 2 | Replaced with the brand's own symbol image; offline state now offers a WhatsApp link |
| No print stylesheet | 2 | Added: navigation, buttons and maps hidden; product name, pack table and contact remain |
| `vh` units on a few full-height blocks | 1 | `dvh` on the content pages and 404 |
| Non-Latin replies in the chat had no matching fallback fonts | 1 | Nirmala UI and Noto Sans Tamil, Devanagari and Telugu added to the stack (no download) |
| Mobile bar's WhatsApp button was generic on product pages | 2 | Opens a message already naming the product |

## Reviewed and left as is

- Hover effects already use `hover:hover` media queries on cards. Heading letter-spacing, radii (3 to 4 px) and shadows repeat a few values consistently, so a site-wide token sweep would risk pixel drift for no visible gain.
- Hero banners are a fixed 1920:900 box with `object-cover`; at 320 px they are short but undistorted.
- Content width stays capped at 1280 px and centred on 1920 and 2560 screens.

## Tier 3: not done, for approval

| Idea | Why it is Tier 3 | Rough effort |
|---|---|---|
| Image lightbox / zoom on product photos | Adds JavaScript and the 350 px sources would not hold up when zoomed | 0.5 day, after new photos |
| 5-column product grid on screens wider than 1536 px | Visibly different grid | 1 hour |
| Sticky "Order on WhatsApp" bar that appears as the main button scrolls away | New visible element; needs scroll observer | 0.5 day |
| Skeleton shimmer and image fade-in | Visible motion change; plates already show each product's tint | 0.5 day |
| Replace sky-blue navbar/menu accents with maroon | Changes the look (the blue is a leftover from an older palette) | 1 hour |
| Move arbitrary shadow and radius strings into tokens | Large sweep, no visible gain | 0.5 day |
| Hero banners without baked-in text, art-directed crops per aspect ratio | Needs new artwork | photographer |
| Real device testing (iOS Safari, Samsung Internet, foldables) | Not possible here | 0.5 day with devices |
