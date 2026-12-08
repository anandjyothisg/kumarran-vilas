# SEO and AI-search readiness report

Branch `seo-demo-ready` (local only; nothing pushed, deployed or changed at any account). Measured 2026-12-08 on the production build, served locally with the same rules `vercel.json` will apply (redirects, clean URLs, real 404, headers, brotli/gzip). Raw data: `reports/baseline/`, `reports/after/`, screenshots in `reports/screenshots/`.

## What the owner must supply or decide before launch (plain English)

1. **Which spelling is correct, "Kumarran" or "Kumaran"?** The site uses "Kumarran". If it should be "Kumaran" it is a one-line change.
2. **Which web address is the main one: with `www` or without?** The site is set to `www`. The other address will automatically forward to the main one.
3. **Who controls the domain name settings (DNS) and the old website's hosting?** Nothing can go live until someone with that access can switch it.
4. **Confirm the old-page forwarding**: especially which new page `poojaballs.php` and `thattuvillai.php` should go to (right now both go to the Sandal Balls / Idly Villai page).
5. **Tell us what is true about delivery**: delivery charges, how long it takes, payment methods, return rules. Until then the Shipping and Returns pages stay hidden from Google and no delivery or return details are published.
6. **Are the products in stock?** Needed before products can be sent to Google Shopping.
7. **Opening hours and the exact map location of the shop** (copy from your Google Business Profile). Not guessed.
8. **Are your Facebook, Instagram and YouTube pages real?** Until confirmed they are not told to Google.
9. **Prices for four products** that have none (Plain Viboothi, Sandal Balls, Panchamirtham; Dasangam's pack size), and whether to add Instant Benzoin Sambirani.
10. **A lawyer should read the Privacy and Terms pages**, and answer whether the shop may use the name "Palani Panchamirtham" (it is a registered geographical indication; the site avoids that phrase).
11. **Better product photos.** The current ones are about 350 pixels wide, which looks soft on big screens.
12. **Pay for hosting that allows business use** (about $20 a month, see DEPLOYMENT.md), and confirm the chat key was replaced.

Everything not yet known is listed with its place in the code in `CONTENT_TO_VERIFY.md`.

## Before and after

Lighthouse 12, mobile preset (simulated slow 4G, 4x CPU slowdown). Perf / Accessibility / Best Practices / SEO. TBT is the lab stand-in for INP; there is no field data. CLS was 0.000 to 0.004 everywhere.

| Page | Before (P / A / BP / SEO) | LCP before | After (P / A / BP / SEO) | LCP after | TBT after |
|---|---|---|---|---|---|
| Home `/` | 83 / 100 / 100 / 100 | 4.0 s | **100 / 100 / 100 / 100** | 1.7 s | 0 ms |
| Product (special viboothi) | 63 / 96 / 100 / 100 | 11.7 s | **100 / 100 / 100 / 100** | 1.3 s | 0 ms |
| Product (Panchamirtham) | 82 / 96 / 100 / 100 | 2.5 s | **100 / 100 / 100 / 100** | 1.3 s | 0 to 30 ms |
| Category `/viboothi` | did not exist | n/a | 100 / 100 / 100 / 100 | 1.0 s | 0 ms |
| FAQ `/faq` | did not exist | n/a | 100 / 100 / 100 / 100 | 1.0 s | 0 ms |
| Unknown URL | HTTP 200, SEO 69 | n/a | HTTP 404, noindex (see note) | n/a | n/a |
| Desktop home | 90 / 93 / 100 / 100 | 1.1 s | 100 / 100 / 100 / 100 | 0.7 s | 0 ms |
| Desktop product | 80 / 96 / 100 / 100 | 2.4 s | 100 / 100 / 100 / 100 | 0.4 s | 0 ms |

Note: Lighthouse refuses to score a page that returns HTTP 404, so the 404 page was checked by `verify:seo` (status 404, noindex, no canonical, no console errors, no overflow at 375 and 1440 px) instead.

| Measure | Before | After |
|---|---|---|
| What a crawler sees without JavaScript | the same 3 KB empty shell on every URL: one generic title, no h1, no JSON-LD, status 200 even for junk URLs | complete HTML per page: unique title, description, canonical, one h1, product name, MRP table, breadcrumbs, internal links, JSON-LD; junk URLs get 404 |
| Home first-visit transfer (mobile run) | 2,402 KB, 89 requests (every image preloaded) | 666 KB, 30 requests |
| Scripts on home | 148 KB (compressed), splash held content about 15 s on slow links ([FIRST_MEASUREMENTS 1.4](../FIRST_MEASUREMENTS.md)) | 172 KB (compressed), no content blocking; brand curtain is 0.6 s once per session |
| Public routes | `/`, `/product/N` | 29 pages: home, products, 5 categories, 15 products, about, contact, faq, shipping, returns, privacy, terms; plus 404 |
| `npm audit` | client 8, server 3 (1 critical each) | client 0, server 0 (patch/minor only) |
| Lint | pass | pass |

## What was verified, and how

- `npm run verify:seo` (`client/scripts/verify-seo.mjs`) crawls the built output and fails on: wrong status codes, missing or duplicate titles, descriptions and canonicals, h1 count, wrong robots meta, images without alt, broken internal links and anchors, empty or "click here" links, JSON-LD parse errors and missing required fields (Product, Offer, Store, Organization, BreadcrumbList), sitemap not matching the indexable routes, robots.txt problems (sitemap line, required bots), llms.txt missing products, any junk URL returning 200, every old URL not being exactly one 301 to a real page, the apex/www redirect, and (in headless Chrome at 375 and 1440 px) console errors, hydration errors and horizontal overflow. Passes: 29 pages, 15 legacy redirects.
- Lighthouse runs and screenshots as above. Chrome headless on Windows; a Lighthouse "mobile" run, not field data.
- Structured data: every JSON-LD block is parsed and its required fields checked by script. **I could not run Google's Rich Results Test or Schema.org validator** (no access); run both on the live URLs. Product pages emit `Offer` with `price` and `priceCurrency` only (no `availability`, no shipping or return markup) because those facts are not confirmed, so they qualify for product snippets but not yet for merchant listings.
- The local server `scripts/serve-build.mjs` imitates Vercel's documented behaviour. The real host must repeat the checks (DEPLOYMENT.md section 2 and 6).

## What could not be verified

- Google India rankings, indexing, Rich Results Test, PageSpeed Insights field data (needs the owner's accounts or a live domain).
- Hosting behaviour on the real Vercel: that `/about` resolves from `about/index.html` (the docs only show `about.html`, so both files are generated), and the apex-to-www `has: host` redirect.
- INP: only TBT is available in the lab.
- Chat: the API was never called. The chat code path is unchanged apart from tracking hooks.
- 404 status on the real host (documented behaviour, not yet observed).

## Decisions (with reasons)

- **Rendering: React Router 7 framework mode with `prerender`, as instructed.** Spike result: the change was moderate (about 15 files touched to move the router; `App.jsx`, `main.jsx`, `index.html` and `pages/` replaced by `root.jsx`, `routes.js` and `routes/`), the build takes about 5 s for 30 pages, HTML was complete on the first run, and the only blockers were fixable: (1) routes with a `clientLoader` render nothing at build time (removed it), (2) the route-transition curtain covered server HTML (now not rendered on first load), (3) the 404 page hydration mismatch when served on an unknown URL (solved by having a single catch-all route). No move to Next.js or Astro was needed.
- **Splash**: replaced by a pure-CSS curtain flagged by a tiny inline script before first paint: home page only, once per session (`sessionStorage`, in try/catch), about 0.6 s, tap or key to skip, never for bots/automation or reduced motion, removes itself by CSS even if JavaScript fails, never in server HTML. The global preloader is deleted; no image preload. The old 5 unused images are no longer loaded.
- **Critical CSS inlined** into each page by `postbuild.mjs`, with the stylesheet link kept non-blocking so hydration stays clean. This removed one network hop and was the largest single speed gain (FCP 2.2 s to 1.0 s on the throttled mobile run).
- **Fonts**: Plus Jakarta Sans self-hosted (variable, Latin subset, 27 KB, preloaded, `font-display: swap`, a metric-matched fallback whose values were measured, not guessed). "Clarkson" removed: it was never loaded and its licence is unknown, so headings had been showing in Helvetica/Arial. **Visible change on purpose**: headings now use Plus Jakarta Sans.
- **Responsive 400/800/1200 product images were not generated.** The sources are only 350 to 400 px wide, so smaller sizes save nothing meaningful (images are 10 to 35 KB) and larger sizes would be upscaled blur. Instead: real `width`/`height` on images from a generated manifest, correct `loading`/`fetchpriority`. Real gain needs new photos (see CONTENT_TO_VERIFY). Hero banners already had 960/1920 `srcset`.
- **Per-product OG images** (1200x630, from the real photo on its tint plate with the logo) are generated into `client/public/og/`. Originals untouched.
- **Policy pages** exist and are linked from the footer, but `noindex` and out of the sitemap until the owner flips `confirmed.*` flags in `config/site.js`; their text states only what the shop already says. No `shippingDetails`/`hasMerchantReturnPolicy` markup.
- **Pack code (SKU)**: stable internal SKUs `PKV-VIB-001` per product, `PKV-VIB-001-1KG` per pack; used in JSON-LD and the Merchant feed.
- **Training crawlers** (GPTBot, Google-Extended, CCBot, Applebot-Extended, anthropic-ai, cohere-ai) are **allowed** by default; search and AI-assistant bots are allowed explicitly. This is an owner policy choice listed in CONTENT_TO_VERIFY. Google says blocking Google-Extended does not affect Search ranking.
- **FAQ**: written as plain visible Q and A. Google's docs now say FAQ rich results are no longer shown, so no FAQPage markup was added.
- `llms.txt` generated from the same data. Its effect on any ranking or AI answer is unproven, and it is not a ranking factor.
- **`/products` page added** (all products and category links) so `/products/<slug>` has a sensible parent and breadcrumb; the navbar's "Products" goes there.
- **Category `/other`** kept as specified; a weak URL, trivially renamed in `data/categories.js`.
- No review or rating markup: none exists.

## Visual changes made on purpose

Headings font (above). Name band is now the page's visible `<h1>` and animates with CSS (same look). First-screen entrance animations on the hero and product page were removed so server HTML is visible immediately; scroll reveals further down remain. Muted brown text darkened (`#8a6a52` to `#6f5240`) to pass contrast on tinted backgrounds; WhatsApp buttons darkened (`#1f8f4e` to `#167a40`, 5.4:1). Pause buttons added on the hero and spotlight carousels. Navbar is "Home, Products, Our Story, FAQ, Contact" (real pages instead of page sections). Footer gains category and policy columns. Spotlight product is a real link. Screenshots before/after in `reports/screenshots/`.

## Housekeeping done

`.gitattributes` (LF), `npm audit fix` both packages, deleted `react.svg`, 8 unused icons, `server/retrieval.js` (never imported), unused CSS and motion tokens, `useDocumentMeta`, preloader, splash. Contact and brand facts consolidated in `client/src/config/site.js`. `server/.env.example` lists all origins. Analytics module added, off by default.

## Deferred (with cost and effort)

| Item | Why deferred | Effort / cost |
|---|---|---|
| Major upgrades: Vite 8, `@vitejs/plugin-react` is no longer used, motion 14, lucide-react 1.x, ESLint 10, groq-sdk 1.x, express-rate-limit 8, dotenv 18, React Router v8 (future-flag warnings appear in the build) | Need approval (rule 6) | 0.5 to 2 days each, moderate risk |
| Tamil / Hindi / Telugu pages | Needs translator; no machine translation | translator cost; about half a day for the string structure |
| Chat to a serverless function | Money and effort question | 1 to 2 days |
| Gallery page | No real content | n/a |
| Server-side single source for prices (chat knowledge list is a second copy) | Out of scope | about half a day |
| Tests that mock the chat endpoint | The API was never called and the chat code is unchanged | small |
| Per-page `lastmod` accuracy | Sitemap uses git date of the data/route file, so changing one product updates all product pages' `lastmod` | acceptable; a per-record date would need a content-date field |

## Remaining risks

- Hosting behaviour not yet observed on the real Vercel (see above). The test server could be more forgiving than the host.
- If the owner does not switch the domain and redirects together, the old pages' ranking is lost.
- Rich result eligibility and indexing outcomes are unknown until Google crawls the site.
- Product photos are low resolution.
- CSP is report-only until reviewed.
- Chat remains broken on the live site until the Render CORS value is fixed and the service redeployed.
- The brand spelling mismatch (domain "Kumaran" vs site "Kumarran") hurts name-matching until decided.
- Contradictions with the earlier docs: none material. One note: PROJECT_KNOWLEDGE said the first-visit transfer was 2.4 MB at 375 px; the Lighthouse run measured the same 2.4 MB (compressed), so it holds.

## Top 10 things the owner must do next

1. Decide spelling ("Kumarran" or "Kumaran") and main address (www or not).
2. Find out who controls DNS and the old PHP hosting; keep the old hosting for two weeks after launch.
3. Confirm the two uncertain old-page forwards (`poojaballs`, `thattuvillai`).
4. Choose a business-use hosting plan (Vercel Pro, about $20 a month) and approve the first preview deployment.
5. Fix the chat: update `CORS_ALLOWED_ORIGINS` on Render, redeploy, and confirm the Groq key was replaced.
6. Write down real delivery, payment and return rules; confirm stock; give opening hours and map coordinates.
7. Confirm which social profiles are real; update Google Business Profile with the new website and identical name, address, phone.
8. Have a lawyer review Privacy and Terms and answer the "Palani Panchamirtham" question.
9. Commission sharper product photos (1600 px or more) and prices for the four missing products.
10. After launch: verify the domain in Search Console by DNS, submit the sitemap, request indexing of the top pages, import to Bing, and run Google's Rich Results Test and PageSpeed Insights.
