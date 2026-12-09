# Content to verify, supply or commission

Nothing below has been invented. Each item is either missing from the repo, unverified, or needs a professional. In the code, items appear as `TODO(owner)` / `TODO(lawyer)` comments (these never show to visitors). Single place to change shared facts: `client/src/config/site.js`.

## Owner (decisions and facts only the shop can supply)

| # | What | Where in code | Effect until supplied |
|---|---|---|---|
| 1 | **Brand spelling**: "Kumarran" (UI) or "Kumaran" (domain, email, chat, legal text, old site)? | `config/site.js` `brandName`, `shortName`, `legalName` | Site uses "Kumarran". One-line change, then `npm run vercel-config`, `npm run build`. |
| 2 | **Preferred host**: `www.palanikumaranvilas.com` or `palanikumaranvilas.com` | `config/site.js` `url` | Everything uses `www`. The other host 301-redirects to it (`npm run vercel-config`). |
| 3 | **Stock**: are products generally in stock? | `config/site.js` `confirmed.inStockDefault` | No `availability` in product JSON-LD; Merchant feed `availability` column is empty (feed cannot be uploaded). |
| 4 | **Shipping rules**: charges, free-delivery threshold, dispatch and delivery time, couriers | `routes/shipping.jsx`, `routes/faq.jsx` | `/shipping` is `noindex` and out of the sitemap. No `shippingDetails` markup. |
| 5 | **Returns / replacement rules** | `routes/returns.jsx` | `/returns` is `noindex`. No `hasMerchantReturnPolicy` markup. |
| 6 | **Opening hours** (free text, and optionally structured) | `config/site.js` `openingHoursText`, `openingHours` | Contact page says hours are not published; no `openingHoursSpecification`. |
| 7 | **Exact shop coordinates** (latitude / longitude) | `config/site.js` `geo` | No `geo` in Store JSON-LD. Do not guess; copy from the Google Business Profile. |
| 8 | **Social profiles**: do Facebook, Instagram, YouTube pages exist and which is official (the old site links a different Facebook page)? | `config/site.js` `socials[].verified` | Links still appear in the footer, but are left out of JSON-LD `sameAs`. Set `verified: true` per confirmed profile. |
| 9 | **Payment methods, COD** | `routes/faq.jsx` | FAQ says nothing about payment methods. |
| 10 | **Prices / pack sizes** for Plain Viboothi (id 5), Sandal Balls / Idly Villai (id 10), Panchamirtham (id 13); pack size of Dasangam (id 11) | `data/products.js` | Shown as "Price on request"; no `Offer`, no feed row. |
| 11 | **Instant Benzoin Sambirani**: add as a product? (mentioned in the story and chat, no entry) | `data/products.js` | Mentioned in text on `/about` only. |
| 12 | **Old-site redirects**: confirm `poojaballs.php` and `thattuvillai.php` (both mapped to the one Sandal Balls / Idly Villai page) and the medium-confidence rows | `redirects/old-site-redirects.json` | Both go to `/products/sandal-scented-balls-idly-villai`. |
| 13 | **Category URL `/other`**: keep, or rename (for example `/special-products`)? | `data/categories.js` `path` | `/other` is live. Rename is one field plus `npm run vercel-config`. |
| 14 | **Who owns DNS and the old PHP hosting** (blocks launch) | DEPLOYMENT.md | n/a |
| 15 | **Training-bot policy** (GPTBot, Google-Extended, CCBot, Applebot-Extended): allow or block | `scripts/lib/site-files.mjs` `TRAINING_BOTS` | Allowed by default. Search and AI-assistant bots are allowed regardless. Blocking Google-Extended does not affect Google Search ranking (Google's docs). |
| 16 | **Google Merchant category** for the feed | `scripts/generate-merchant-feed.mjs` | Column empty. |
| 17 | **About page**: a short note from the family, dated old-shop photo, milestones (only if true) | `routes/about.jsx` | Uses the existing story text only. |
| 18 | **Analytics**: want it? Which tool? | `.env` `VITE_GA_ID`, `lib/analytics.js` | Off. |
| 19 | **Delivery of the leaked Groq key**: confirm it was rotated | Groq console | Unknown (from PROJECT_KNOWLEDGE.md). |

## Shop (cart and checkout, `docs/COMMERCE_UI.md`)

| # | What | Where in code | Effect until supplied |
|---|---|---|---|
| S1 | **Which mode to ship**: `demo` (shows the shop, takes no orders), `whatsapp` (order message opens WhatsApp) or `live` (needs a developer, an order API and a payment provider) | `config/site.js` `commerce.mode` or env `VITE_COMMERCE_MODE` | `demo`, with a banner on every shop screen |
| S2 | **Delivery options and charges**: names, price (0 for free), expected time, free-delivery threshold | `commerce.shippingOptions`, `commerce.minimumOrder` | Checkout says "confirmed by us after you place the order" |
| S3 | **Payment options**: online prepaid, cash on delivery, others; any prepaid discount wording | `commerce.paymentOptions`, `commerce.prepaidDiscountLabel` | Checkout says "confirmed by us after you place the order"; no discount is promoted |
| S4 | **Policy text** must match the shop: `/faq`, `/shipping`, `/returns` currently say there is no online checkout and orders go by WhatsApp or phone | `routes/faq.jsx`, `routes/shipping.jsx`, `routes/returns.jsx` | True for `demo` and `whatsapp`; rewrite before `live` |
| S5 | **Order handling promise**: who confirms WhatsApp orders and how fast (not stated anywhere, so not promised) | confirmation page copy | The page says the shop confirms availability, delivery charge and payment, with no time promise |
| S6 | Stock levels, if the shop wants "in stock" shown | none yet | Nothing about stock is shown |

## Lawyer

| What | Where |
|---|---|
| Review `/privacy` against the Digital Personal Data Protection Act, 2023 (controller, grievance contact, retention, chat data via Render and Groq) | `routes/privacy.jsx` |
| Review `/terms` (governing law, liability, IP, terms of sale) | `routes/terms.jsx` |
| Review `/returns` and `/shipping` wording once the owner supplies rules; consumer e-commerce disclosures if required | `routes/returns.jsx`, `routes/shipping.jsx` |
| **Panchamirtham naming**: "Palani Panchamirtham" is a registered Geographical Indication (IP India application 550; applicant: Arulmigu Dhandayuthapani Swamy Thirukkoil, per FIRST_MEASUREMENTS 1.5). The site uses only "Special Panchamirtham" and never "Palani Panchamirtham" as a product claim. Ask whether the shop may become an authorised user. | `data/products.js` id 13 |
| Public trade mark number and GSTIN in JSON-LD identifiers (already public on the old/new site) | `config/site.js` |
| Licence of the third-party files in `.claude/skills/` | repo root |

Once legal pages are reviewed: set `confirmed.legalReviewed` (and `shippingPolicy`, `returnPolicy`) to `true` in `config/site.js`. The pages then become indexable and enter the sitemap automatically.

## Photographer

- **Product photos are small**: almost all are 350 to 400 px wide (see `client/src/data/image-dims.json`). They show crisp only up to about that size; on the product page at desktop widths they are upscaled. Commission 1600 px+ photos (white or neutral background, plus cut-outs); then re-run `npm run images:manifest` and `npm run og-images`. Responsive 400/800/1200 versions were deliberately not generated: there is no extra detail in the sources to resize from.
- Ownership of the existing banners, founder portrait and product photos is unconfirmed.
- Banner images contain baked-in text; alt text only names the banner (`components/Hero.jsx`). Supply the text so alt text can carry it.

## Translator (later workstream, not started)

- Tamil (and perhaps Hindi/Telugu) pages. Not machine-translated. Strings are not yet in one file; the cost of extracting them is small (about half a day) but a translator and a proof-reader are the real cost. Use `hreflang` and a separate URL per language (`/ta/...`) when it is done.
- Target phrases to commission content for (from FIRST_MEASUREMENTS.md section 4); the site only covers them as far as the repo's facts allow:
  - what is javvathu viboothi / difference between regular and special viboothi (the repo does not say what differs between Special and Regular grades, so no comparison is written);
  - how to order wholesale (covered briefly in `/faq`);
  - javvathu powder uses; dasangam dhoop how to use; sandal powder for pooja; idly villai / thattu villai;
  - Tamil queries: பழனி விபூதி, ஜவ்வாது விபூதி.
- "How to use" and "Storage" texts per product exist only as the generic category lines in `data/products.js` (`categoryContent`); product-specific instructions need the owner.

## Facts used on the site, and where they come from (for checking)

- History, founder, generations, proprietors: `Story.jsx`, `Legacy.jsx`, `server/knowledge.js`.
- Factory address: `server/knowledge.js` only (not previously on the website). Check it is meant to be public.
- "All-India delivery by postal and courier", "retail and wholesale", "no online payment or cart": `server/knowledge.js`, `Footer.jsx`.
- All MRP figures: `data/products.js`, which matches `server/knowledge.js`. These are two separate copies (the server list is still hand-maintained).
