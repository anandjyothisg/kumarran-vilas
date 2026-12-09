# UI polish report

Branch `ui-polish` (from `seo-demo-ready`), local only; nothing deployed or pushed, no API called.

## Summary for the owner

The site looks the same, but it is now more consistent and easier to use. The main work is invisible: colours now come from one list (changing the brand colour is a one-file edit), buttons share one definition, every link and button has a clear keyboard focus ring, touch targets are large enough, and a few real bugs are fixed (a counter that caused a page error for visitors who prefer less motion, sideways scrolling on very small phones and at 200% text size, and a label that read "More other products products"). The chat shows a WhatsApp link when the assistant is offline, product pages print cleanly, and speed scores did not drop (all 100 on phones for the pages tested).

**Not done on purpose (needs your approval):** anything visitors would notice as a different look. See "Tier 3" below. The biggest real upgrade is still new product photography: `docs/PHOTO_SPEC.md`.

To flip through before and after on a phone or laptop: the git-ignored folder `reports/visual/` (contact sheets showing before | after | difference are in `reports/visual/compare-before-after/sheets/`; raw shots in `reports/visual/before/` and `reports/visual/after/`). It stays on this computer; copy the folder to your phone if you want to look at it there.

## Before and after

| Measure | Before | After |
|---|---|---|
| Lighthouse mobile, home | 100 / 100 / 100 / 100, LCP 1.7 s, TBT 0 ms | 99 to 100 / 100 / 100 / 100, LCP 1.8 s, TBT 20 ms, CLS 0 |
| `/viboothi` | 100 across, LCP 1.0 s | 100 across, LCP 1.0 s, TBT 0 ms |
| Product (special viboothi) | 100 across, LCP 1.3 s | 100 across, LCP 1.2 s, TBT 10 ms |
| Product (Panchamirtham) | 100 across, LCP 1.3 s | 100 across, LCP 1.2 s, TBT 60 ms (run-to-run noise; the target was under 50) |
| `/faq` | 100 across, LCP 1.0 s | 100 across, LCP 1.1 s, TBT 0 ms |
| Home first-visit transfer | 666 KiB | 667 KiB (limit 700) |
| CSS (brotli) | about 11 KB | 10.8 KB |
| JS | unchanged: same chunks (entry 58 KB, chunk 44 KB, root 8 KB, gzip), no new dependency in the product bundle | same |
| Horizontal overflow cases in the matrix | 6 | 1 (200% text zoom on one product page at 375 px, 39 px) |
| Tap targets under 44 px, summed over shots | 1,308 over 224 shots (5.8 per shot) | 270 over 136 shots (2.0 per shot): what remains are the narrow hero dots (44 px tall, 24 to 40 px wide, spaced apart) and text links in the FAQ table on mouse devices (enlarged only for touch) |
| Images without width/height | 192 occurrences (6 images) | 0 |
| Console errors (Chromium) | 1 (hydration error with reduced motion) | 0. WebKit logs a third-party Google Maps message on `/contact` only |
| `npm audit`, lint, build, `verify:seo` | pass | pass (29 pages, 15 legacy redirects) |

Lighthouse is a lab run with simulated slow 4G and 4x CPU slowdown; TBT varies by 20 to 60 ms between runs on this laptop.

## What changed and why, by workstream

**A. Tokens.** 14 source files, the chat stylesheet and the plain CSS now use named theme colours (`ink`, `muted`, `paper`, `paper-deep`, `gold-line`, `whatsapp` and others). The sweep is pixel-identical: the top of the product page at 1440 px shows zero difference in the three-way comparison, and whole-page desktop differences are 0.2 to 0.5 percent, from the intentional refinements below. Unused tokens (`gold-*`, `shadow-gold-glow`, `ease-fluid`, `breakpoint-3xl`), 3 unused type classes and the unused `.media-contain` rule were removed. `docs/DESIGN_TOKENS.md` documents the set and what is still not tokenised (shadows, radii, a few one-off tints).

**B. Primitives.** `components/ui.jsx`: `Button` (whatsapp, outline, ghost, primary; sizes; loading and disabled states), `Badge`, `Eyebrow`. The product page and footer use them; the look is unchanged. Wider adoption (cards, chat, 404 buttons) is left: it would be churn with no visible gain.

**C. Typography.** `.t-h2` and `.t-body` became fluid. Tabular numerals for tables. A Tamil, Devanagari and Telugu capable fallback stack was added (no download, no effect on Latin text). `text-wrap: balance` and `pretty` were implemented and then **removed**: on the slow-CPU run they cost up to 410 ms of blocking time and caused a 0.128 layout shift when the web font swapped in. Reading line length was already within 60 to 75 characters on content pages (`max-w-4xl`, `max-w-3xl`).

**D. Layout and responsiveness.** Fixed: overflow at 280 and 320 px (long email address), 200% zoom (logo sized in rem, quantity stepper, FAQ table), product-page header wrap, `dvh` on full-height blocks. Reviewed with no change: hero crops (fixed aspect box, `object-cover`), name-band fit from 280 to 2560 px (it is a pure CSS fit), product grid columns, centred 1280 px max width on very wide screens. Foldable and landscape sizes show no overflow after the fixes. Not examined at all: real iOS Safari behaviour of `dvh` and safe-area insets (Playwright WebKit is not iOS).

**E. States and motion.** One focus ring for every control (components with their own ring win); focus ring forced-colors support; touch targets raised to 44 px (navbar links, "Back to top", hero dots, the "More in this range" link; footer and table links grow only on coarse pointers). Hover effects already used `hover:hover`. No change to motion durations, no new animations (nothing animated beyond transform and opacity). A hydration bug in the "85+" counter for reduced-motion visitors was fixed.

**F. Product experience.** The mobile bar's "Enquire" now opens WhatsApp with a message naming the product being viewed. Pack selector and quantity already had 44 to 52 px targets; the quantity row now wraps at large text sizes. "Price on request" display and related products were already graceful. Lightbox, sticky order bar and image zoom are Tier 3.

**G. Images.** Filter chips got real dimensions. Nothing upscaled. `docs/PHOTO_SPEC.md` lists the exact shots, sizes and naming the owner needs to commission, and the weakest current images.

**H. Chat.** The emoji used as interface icons were replaced by the brand's own symbol; when the assistant is offline the panel shows a message with a WhatsApp link; chat open is tracked when analytics is on. Chat colours use the theme tokens. The chat API was not called.

**I. Microcopy.** Fixed "More other products products", now "More in this range". No other wording changed; no new claims.

**J. Print and edge cases.** Print stylesheet (navigation, buttons, maps hidden; product name, pack table and contact remain), `forced-colors` focus, `dvh`, 200% text zoom and reduced-motion captures. Not done: `prefers-reduced-data`, RTL logical properties (the site has no RTL content).

**K. Guardrails.** After each change the lint, build, `verify:seo` and Lighthouse were rerun; the text-wrap regression was caught and reverted this way.

## Visual changes made on purpose

Chat header and welcome panel show the brand symbol instead of emoji. Footer and navbar spacing grows slightly on touch devices (tap targets). The "More" link on product pages is taller. Fluid type scale between 768 and 1200 px (up to about 1 px per step). Focus rings are now ink-coloured and consistent. Product-page whole-page differences at 1440 px are 2.0 percent and 1.2 percent, all from the taller "More" row and footer spacing shifting content by 28 px.

## Verification and its limits

- Visual matrix (`client/scripts/visual-matrix.mjs`): `before` has 224 shots (Chromium at 20 viewports, Firefox and WebKit at 3, plus menu, chat, 200% zoom, reduced motion, 4x CPU). `after` was run with `--quick` (136 shots: 9 Chromium viewports, Firefox and WebKit at 3). The comparison (`visual-compare.mjs`) covers the overlap. Sizes not in the quick run (for example 280x653, 667x375) were compared only in the "before" run and fixed from its metrics; they were not re-captured.
- I looked at a sample of the screenshots and one contact sheet; I did not review all 360. Mostly the automated metrics and the pixel diff carried the check.
- Not verifiable here: physical devices, real iOS Safari and Samsung Internet, screen readers, foldable hinge behaviour, real-world network.
- Not added: automated checks in CI. The matrix script reports overflow, tap targets, missing image dimensions and console errors on every run, and `verify:seo` still guards overflow at 375 and 1440 px; a stricter gate (zero overflow at all matrix widths) can be added by failing the matrix script on `overflowPx > 0`.

## Remaining open items

- One overflow case remains (200% text zoom, product page at 375 px, 39 px).
- The sky-blue navbar and menu accents are a leftover from an older palette (Tier 3).
- Hero indicator dots are 44 px tall but narrow.

## Tier 3, awaiting approval

| Item | Effort |
|---|---|
| Image lightbox / zoom (after new photos) | 0.5 day |
| 5-column grid above 1536 px | 1 hour |
| Sticky "Order on WhatsApp" bar appearing as the main button scrolls away | 0.5 day |
| Skeleton shimmer and image fade-in | 0.5 day |
| Replace sky-blue accents with maroon | 1 hour |
| Move shadows and radii into tokens | 0.5 day |
| Art-directed hero banners without baked-in text | needs a designer or photographer |
| Real device test pass (iOS, Samsung, foldables) | 0.5 day |

## Five most valuable next steps for the owner

1. Commission new product photography following `docs/PHOTO_SPEC.md`.
2. Approve or reject the Tier 3 list (especially the sticky order bar and the blue-to-maroon accent change).
3. Test the preview deployment on a real iPhone and a Samsung phone and send screenshots of anything odd.
4. Answer the open content questions in `CONTENT_TO_VERIFY.md` (delivery, returns, hours), so the placeholder policy pages can be finished.
5. Provide banners without baked-in text so alt text and translation can carry the message.

## Follow-up: original loading animation restored, colour retuned (owner-approved exceptions)

**Loading animation.** The original `LoadingPage.jsx` from the first version is back byte for byte (identical git hash to commit `0ebf523`): gold radial ground, spinning rings, the om symbol, "LOADING..." then "KUMARRAN VILAS", the progress bar, a 3 s hold, then it slides out to the left while the site slides in from the right over 0.8 s. History: the component never changed before the SEO commit `23bdbf6` deleted it, together with the asset preloader that fed its progress bar and the `aria-hidden` that hid the whole page behind it. Frame sequences at 390x844 and 1440x900 in Chromium, Firefox and WebKit, original above restored, are in `reports/visual/loader/sheet-*.png`; they match visually (WebKit's first frames show the gold cover until the page script runs).

How it was made SEO-safe: it is a React overlay on a page that is already rendered and visible in the server HTML (checked by `verify:seo`); a tiny inline script before first paint (once per session in `sessionStorage` inside try/catch; never for bots, automation or reduced motion) only sets a flag; a matching gold cover avoids a flash of page and removes itself by CSS after 4.5 s if scripts never load; any tap or key skips to the slide-out, so input is never blocked; a failsafe timer removes the overlay; only transform and opacity animate; with scripts off the page shows instantly.

Choices to know about:
- The original held for 3 s minimum. I kept the full 3 s (skippable at any moment) rather than cutting it to 1.2 s, because it was to be restored unmodified and input is never blocked. To shorten it, change `HOLD_MS` in `components/Splash.jsx`.
- It plays only when a visitor lands on the **home page**, once per session (the original played on every landing page). On text-led pages such as `/faq` Chrome reported the largest text as painted only when the overlay left, giving LCP 3.4 s against the 1.7 s limit; product and category pages were fine. With the animation forced on, home measures Lighthouse mobile 100 / 100 / 100 / 100, LCP 1.7 s, CLS 0.001, TBT 0 to 60 ms (limit 50; run-to-run noise).
- Progress is a smooth 3 s fill (nothing is preloaded any more); the 3 s clock starts at navigation start.
- Home transfer with the animation on is 802 KiB in the Lighthouse window (limit 700): about 30 KB is the om symbol and loader code; the rest is the carousel and spotlight loading their next images during Lighthouse's longer observation. The initial load itself is about 700 KiB. Tell me if you want the limit enforced strictly.

**Colour.** Audit, palette and contrast tables: `docs/COLOUR_AUDIT.md`. Red-leaning decorative colour (rose navigation text, brick hover, brick chat button, and the blue accents) moved onto one warm accent family through new tokens; maroon remains only as ink and brand surfaces; errors keep a gentler brick red with a text label and an icon. Three variants (A minimal, B turmeric-led, C marigold plus tulsi) switch through `client/src/palette.css`; **B is the default and my recommendation**. Side-by-side sheets: `reports/visual/colour-options/sheet-*.png` (git-ignored; columns before, A, B, C). Lighthouse unchanged (100s, LCP 1.0 to 1.7 s), `verify:seo`, lint and `npm audit` pass, JSX hex values 30 to 25, contrast passes in every variant, colour-blind simulation in `reports/visual/colour-blind/`.

Needs the owner's decision: which variant (A, B or C); keep the 3 s loader or shorten it; whether to commission new hero banners (the dominant red on the home page is the banner artwork itself); whether the loader's red progress bar (kept as original) should join the retune.

## Decisions taken (final)

1. **Colour variant B (turmeric-led) is the default.** A (minimal) and C (marigold plus tulsi) stay switchable in `client/src/palette.css`; they are two small CSS files with no code in the live path, so removal would gain nothing. Documented in `docs/COLOUR_AUDIT.md` and `docs/DESIGN_TOKENS.md`.
2. **Loader:** original 3 s hold and motion kept. Only the progress bar's middle colour changed from red `#953F3F` to the variant-B accent token (`var(--color-accent)`). Every guardrail stands: home only, once per session, skip on tap or key, reduced motion, failsafe, crawlers. `HOLD_MS` in `components/Splash.jsx` is one named constant with a comment that the owner may shorten it to about 2 s before launch.
3. **Hero banners** stay as they are (red is in the artwork). `docs/PHOTO_SPEC.md` now says new banners should be shot or designed together with the product photography.
4. **Home transfer:** 700 KB is treated as a first-paint target, not a hard failure. Initial load is about 700 KiB; the Lighthouse full observation window reads 802 KiB because the carousel and spotlight load their next images and the loader adds about 30 KB. Both numbers are recorded here.
5. **Hard-coded colours:** all hex values in JSX and in `ChatPanel.css` moved to tokens in `src/palettes/base.css` with unchanged values (pixel-identical). `npm run lint` now also runs `scripts/check-hex.mjs`, which fails on any new hex outside a short allow-list with reasons: the palette files, `index.css` (font fallback and print), the restored loader artwork palette, per-product card tints sampled from the photos, and the `theme-color` meta value.

## What remains for the owner

- Brand spelling (Kumarran or Kumaran), www or bare domain.
- Stock, shipping, returns, opening hours, coordinates, payment methods, social profiles (`CONTENT_TO_VERIFY.md`).
- Lawyer review of privacy, terms, returns and shipping; Panchamirtham naming.
- Optional: shorten the loader to about 2 s.
- New product photography (`docs/PHOTO_SPEC.md`), then new hero banners with it.
- Tier 3 items from `docs/UI_AUDIT.md`; real-device test pass (iPhone, Samsung).
- Deployment steps, in order, in `DEPLOY_DAY_CHECKLIST.md`.

## Final verification (after the decisions above)

Lint (including the new hex check), build, `verify:seo` (29 pages, 15 legacy redirects) and `npm audit` (0 vulnerabilities) pass. Visual matrix (136 shots, Chromium, Firefox, WebKit), compared with a baseline built from the commit before these changes: page heights identical in every shot, overflow cases 1 to 1, small tap targets 270 to 270, console errors 3 to 3. Pixel differences (0 to 0.8 % on most shots) sit in the top of the page where entry animations are mid-flight when captured; the footer, chat and legacy regions that were token-swapped show none. Home at 1920x1080 differs by 10 % because the hero carousel is on a different slide. The loader bar colour is not in the matrix (it only shows while the loader plays).

Lighthouse mobile (simulated slow 4G, 4x CPU), local build of this branch:

| Page | Perf | A11y | BP | SEO | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|---|---|---|
| `/` (4 runs) | 99 to 100 | 100 | 100 | 100 | 1.6 to 1.8 s | 0 to 10 ms | 0.001 | 670 KiB |
| `/viboothi` | 100 | 100 | 100 | 100 | 1.0 s | 0 ms | 0 | 814 KiB |
| `/products/special-javvathu-scented-viboothi` | 100 | 100 | 100 | 100 | 1.3 s | 0 ms | 0 | 885 KiB |
| `/products/special-panchamirtham` | 100 | 100 | 100 | 100 | 1.3 s | 0 ms | 0 | 781 KiB |
| `/faq` | 100 | 100 | 100 | 100 | 1.1 s | 0 ms | 0 | 240 KiB |

Home LCP is the hero banner and sits at 1.6 to 1.8 s run to run (it was 1.8 s in the earlier UI pass, before the colour and loader work), so it is marginally over the 1.7 s goal in three of four runs; performance still scores 99 to 100. Home first-paint transfer is 670 KiB (under 700); with the loader forced on and Lighthouse's longer window it was 802 KiB.

## Shop, brand colours, chat and loader (branch `ecommerce-ui`)

Owner-approved design changes. Everything else (layouts, fonts, content, the name-lettering band) is unchanged.

- **Brand colours sampled from the Viboothi pack** (`docs/BRAND_COLOURS_FROM_PACK.md`): pack blue `#068bf6`, deep blue `#0d59d1`, light blue `#55b9ef`, pack yellow `#fcc503`, soft yellow `#f9d354`, deep yellow `#f0a909`. Added as palette tokens; every pair listed there passes its WCAG target (ink on pack yellow 9.3:1, white on deep blue 6.2:1).
- **Chat** now uses the pack yellow with maroon ink for launcher, pulse ring (two soft pulses, none under reduced motion), panel header, send button and user bubbles; AI bubbles are paper with a gold hairline. Shape, size, position, safe areas, offline state and labels unchanged; on product pages the launcher rises above the sticky buy bar. Before and after screenshots: `reports/visual/chat/` (git-ignored).
- **Loader diagnosis and fix** (`reports/LOADER_DIAGNOSIS.md`): the overlay was created after hydration, so on real connections it showed late or not at all; Windows "Animation effects: off" also blocked it entirely. It is now server-rendered and timed in CSS, pack-blue with three drifting wave lines (inline SVG, transform only), the brand name, and a pack-yellow progress bar; original 3 s hold and slide-out kept. `?splash=1` forces it, `?splash=0` skips it, dev console states why. Reduced motion gets a short static fade. The page curtain uses the same blue and wave motif, shorter (0.42 s). Frames in Chromium, Firefox and WebKit at 390x844 and 1440x900 are in `reports/visual/loader/`.
- **Shop UI** (`docs/COMMERCE_UI.md`): add to cart and buy now, pack and quantity selectors, undo, header badge, mini-cart drawer, `/cart`, four-step `/checkout`, `/order/confirmed`, and an order adapter with `demo` (default), `whatsapp` and reserved `live` modes. The footer WhatsApp enquiry is byte-for-byte unchanged (`git diff seo-demo-ready -- client/src/components/Footer.jsx` is empty). Shop screens are `noindex, nofollow`, have no JSON-LD, are not in the sitemap and are disallowed in `robots.txt`; `verify:seo` asserts this.
- **Tests**: `npm run test:e2e`, journeys in three engines at two viewports in both modes (see docs). Known flake: Firefox on a mobile viewport once timed out waiting for network idle; it passed on rerun.

### Lighthouse mobile (local build, simulated slow 4G, 4x CPU)

| Page | Perf | A11y | BP | SEO | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 1.8 s | 10 ms | 0.001 | 678 KiB (was 670) |
| `/?splash=1` (loader forced) | 98 | 100 | 100 | 100 | 1.6 s | 140 ms | 0.003 | 678 KiB |
| `/viboothi` | 100 | 100 | 100 | 100 | 1.1 s | 30 ms | 0 | 823 KiB (was 814) |
| `/products/special-javvathu-scented-viboothi` | 100 | 100 | 100 | 100 | 1.3 s | 10 ms | 0 | 435 KiB (the earlier 885 included the map embed) |
| `/products/special-panchamirtham` | 100 | 100 | 100 | 100 | 1.3 s | 0 ms | 0 | 792 KiB (was 781) |
| `/faq` | 100 | 100 | 100 | 100 | 1.1 s | 0 ms | 0 | 247 KiB (was 240) |
| `/cart` | 100 | 100 | 100 | 66* | 1.3 s | 0 ms | 0 | 800 KiB |
| `/checkout` | 100 | 100 | 100 | 66* | 1.1 s | 0 ms | 0 | 710 KiB |

*66 is deliberate: the shop screens are `noindex`. A first version of `/checkout` had CLS 0.139 (the server HTML showed the form, the browser then found an empty cart); it now reserves space and shows 0. A first `/cart` had LCP 2.7 s (lazy suggestion images); the first two now load eagerly.

Home JavaScript transfer is 174 to 180 KiB (+6), CSS 12 to 13 KiB (+1): the cart store and header button are in the main bundle; the drawer, cart, checkout and confirmation code is split off and loads on demand. Home LCP is the hero banner and was 1.8 s before this branch too. With the loader forced on, one run showed TBT 140 ms (earlier forced runs 0 to 60 ms); not seen on normal visits.
