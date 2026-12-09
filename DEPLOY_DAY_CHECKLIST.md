# Deploy day checklist

Every step, in order. **Owner only** = needs the owner's accounts, money, decision or a person's judgement. **Needs Claude Code** = a code or config change in this repo (Claude Code can do it, nothing leaves your machine until you push). Details and reasons: `DEPLOYMENT.md`, open questions: `CONTENT_TO_VERIFY.md`.

Nothing in this file has been run. Values come from the repo; where the repo does not know, the value is `<TODO owner>`.

Known values:

| Item | Value |
|---|---|
| Site address in the code (preferred host) | `https://www.palanikumaranvilas.com` |
| Chat server (Render) | `https://kumarran-vilas.onrender.com` |
| Preview address of the existing Vercel project | `https://kumarran-vilas.vercel.app` |
| Website root directory in the hosting project | `client` |
| Build command / output directory | `npm run build` / `build/client` (already in `client/vercel.json`) |

---

## A. Before the launch day (decisions, no risk)

| # | Step | Who |
|---|---|---|
| A1 | Decide brand spelling: "Kumarran" (site today) or "Kumaran" (domain, email, old site). Tell Claude Code which. | Owner only (decision), then Needs Claude Code (`client/src/config/site.js`: `brandName`, `shortName`, `legalName`; then `npm run vercel-config`, `npm run build`) |
| A2 | Decide preferred host: `www.palanikumaranvilas.com` (current) or `palanikumaranvilas.com`. | Owner only (decision), then Needs Claude Code (`site.js` `url`; `npm run vercel-config`; `npm run build`) |
| A3 | Answer the stock, shipping, returns, hours, coordinates, payment, and social-profile questions in `CONTENT_TO_VERIFY.md` (items 3 to 9). Then set the matching `confirmed.*` flags and fields. | Owner only (facts), then Needs Claude Code |
| A4 | Confirm the two uncertain redirects: `/poojaballs.php` and `/thattuvillai.php` both go to `/products/sandal-scented-balls-idly-villai`. Edit `redirects/old-site-redirects.json` if wrong. | Owner only (decision), then Needs Claude Code (`npm run vercel-config`) |
| A5 | Lawyer reviews `/privacy`, `/terms`, `/returns`, `/shipping` and the Panchamirtham naming point. | Owner only |
| A6 | Optional: shorten the loader from 3 s to about 2 s (`HOLD_MS` in `client/src/components/Splash.jsx`). | Needs Claude Code |
| A7 | Find out who controls DNS for `palanikumaranvilas.com` and who hosts the old PHP site. This blocks the cutover. | Owner only: `<TODO owner: DNS provider and login holder>` |

## B. Chat server and secrets (do before the site goes live)

| # | Step | Who |
|---|---|---|
| B1 | **Rotate the Groq API key** (the key shown in earlier project material must be treated as leaked): Groq console, create a new key, delete the old one. Never paste it into chat or commit it. | Owner only |
| B2 | Render dashboard, the chat service, Environment: set `GROQ_API_KEY` to the new key (value: `<TODO owner>`). | Owner only |
| B3 | Same place: set `CORS_ALLOWED_ORIGINS` to exactly this one line (no spaces, no trailing slashes): `https://palanikumaranvilas.com,https://www.palanikumaranvilas.com,https://kumarran-vilas.vercel.app,http://localhost:5173` | Owner only |
| B4 | Redeploy the Render service from the current code (Render is running older server code than the repo). | Owner only |
| B5 | Check CORS (does not call the paid model; each must return 200 with an `access-control-allow-origin` header): see commands below. | Owner only, or Needs Claude Code to run them |

```powershell
curl.exe -i -H "Origin: https://www.palanikumaranvilas.com" https://kumarran-vilas.onrender.com/
curl.exe -i -H "Origin: https://palanikumaranvilas.com" https://kumarran-vilas.onrender.com/
curl.exe -i -H "Origin: https://kumarran-vilas.vercel.app" https://kumarran-vilas.onrender.com/
```

First request after a quiet period on Render's free plan can take about a minute.

## C. Hosting project (Vercel)

| # | Step | Who |
|---|---|---|
| C1 | Choose a plan. The repo's recommendation: Vercel Pro, about $20 a month (Hobby is non-commercial). Render stays on free, or the $7 instance if visitors hit the one-minute wake-up. Check prices on the day. | Owner only |
| C2 | Import the GitHub repo into Vercel (this needs the branch pushed: **owner pushes `seo-demo-ready`**, nothing was pushed by Claude Code). | Owner only |
| C3 | Project settings: **Root Directory** = `client`. Node version: current LTS (built on Node 24). Everything else comes from `client/vercel.json`. | Owner only |
| C4 | Environment variables: `VITE_API_BASE_URL` = `https://kumarran-vilas.onrender.com` (already committed in `client/.env.production`, so nothing to set unless the Render address changes). `VITE_GA_ID` = `<TODO owner: only if analytics is wanted>`. | Owner only |
| C5 | Deploy a preview. Run the checks in section D against the preview address. | Owner only, or Needs Claude Code to run the commands |

## D. Verify the preview (replace `HOST` with the preview address, then again with the real domain)

```powershell
$h = "https://HOST"
curl.exe -sI "$h/about/"            # expect 308/301 to /about
curl.exe -sI "$h/product/1"         # expect 301, location: /products/special-javvathu-scented-viboothi
curl.exe -sI "$h/index.php"         # expect 301, location: /
curl.exe -sI "$h/viboothi.php"      # expect 301, location: /viboothi
curl.exe -sI "$h/dasangam.php"      # expect 301, location: /products/dasangam-dhoop-powder
curl.exe -sI "$h/nope"              # expect 404 (site 404 page)
curl.exe -sI "$h/products/99"       # expect 404
curl.exe -sI "$h/robots.txt"        # expect 200
curl.exe -sI "$h/sitemap.xml"       # expect 200
curl.exe -sI "$h/llms.txt"          # expect 200
```

Each old URL must give exactly one 301 to a real page. The full list is in `redirects/old-site-redirects.json` and `/product/1` to `/product/15`. Also: view-source of `/` and one product page shows title, description, canonical, one `h1`, and JSON-LD; the console has no errors; the chat opens and answers.

`has: host` redirect from the non-preferred host (apex to www): unconfirmed in Vercel's docs, test it for real once both hosts are attached (section E). If it does not work, tell Claude Code.

## E. DNS cutover

| # | Step | Who |
|---|---|---|
| E1 | 48 hours before: lower the TTL of the apex and `www` records to 300 seconds. Screenshot the current records for rollback. | Owner only |
| E2 | In Vercel, add `www.palanikumaranvilas.com` and `palanikumaranvilas.com` to the project; mark the preferred one primary. Vercel shows the exact DNS records: use those. Values: `<TODO owner: copy the A / CNAME records Vercel displays>`. | Owner only |
| E3 | Change DNS to those records. Wait for HTTPS certificates on both hosts. | Owner only |
| E4 | Re-run section D against `https://www.palanikumaranvilas.com` and `https://palanikumaranvilas.com` (the second must 301 to the first). | Owner only, or Needs Claude Code |
| E5 | Keep the old PHP hosting untouched for at least two weeks (rollback). Rollback: put the recorded old DNS records back. | Owner only |

## F. After the site is live

| # | Step | Who |
|---|---|---|
| F1 | **Search Console**: add a **Domain property** `palanikumaranvilas.com`, verify with the DNS TXT record Google shows (`<TODO owner: TXT value from Search Console>`), not the HTML-file method. | Owner only |
| F2 | Submit the sitemap: `https://www.palanikumaranvilas.com/sitemap.xml`. | Owner only |
| F3 | URL Inspection, then Request indexing for `/`, `/viboothi`, `/sandal`, `/products/special-javvathu-scented-viboothi`. | Owner only |
| F4 | Bing Webmaster Tools: import from Search Console. | Owner only |
| F5 | **Google Business Profile**: set the website link to the live domain; make name, address and phone identical to the site. | Owner only |
| F6 | **Merchant Center**: only after stock is confirmed (A3) and `confirmed.inStockDefault` is set. Regenerate with `npm run feed` (Needs Claude Code), fill `google_product_category` (`<TODO owner>`), then follow `feeds/README.md`. | Owner only (upload), Needs Claude Code (feed) |
| F7 | Update Facebook, Instagram, YouTube website links; then mark each confirmed profile `verified: true` in `config/site.js` so `sameAs` is emitted. | Owner only, then Needs Claude Code |
| F8 | After a week of live traffic, check the browser console for Content-Security-Policy-Report-Only messages, then change the header to enforcing in `client/vercel.json` (via `scripts/generate-vercel-config.mjs`). | Needs Claude Code |
| F9 | Run Google's Rich Results Test and PageSpeed Insights on `/` and one product page (could not be run offline). | Owner only |
| F10 | Two weeks of clean traffic: retire the old PHP hosting. | Owner only |
| F11 | Analytics and consent notice decision (GA4 is off by default). | Owner only (decision with lawyer) |

## G. Shop decisions (added with the cart and checkout UI)

| # | Step | Who |
|---|---|---|
| G1 | Choose `COMMERCE_MODE`: `demo` (default: the shop works but takes no orders, banner everywhere), `whatsapp` (checkout opens WhatsApp with the order written out; works today, nothing to connect), or `live` (not connected: needs an order API and payment gateway). Set it in `client/src/config/site.js` (`commerce.mode`) or as the build variable `VITE_COMMERCE_MODE` in the hosting project. Recommendation for launch day: `whatsapp`. | Owner only (decision), then Needs Claude Code |
| G2 | Supply delivery options and charges, payment options, any prepaid discount wording and any minimum order (`commerce.shippingOptions`, `paymentOptions`, `prepaidDiscountLabel`, `minimumOrder` in `site.js`). Values: `<TODO owner>`. | Owner only (facts), then Needs Claude Code |
| G3 | Rewrite `/faq`, `/shipping` and `/returns` so they describe how ordering really works in the chosen mode (they currently say there is no online checkout). | Owner only (facts), then Needs Claude Code |
| G4 | Run `npm run test:e2e` in `client/` after any change to the shop. | Needs Claude Code |
| G5 | For `live`: a developer connects an order API and Razorpay or Cashfree as described in `docs/COMMERCE_UI.md`. Never trust prices from the browser. | Owner only (accounts), Needs Claude Code (integration) |
