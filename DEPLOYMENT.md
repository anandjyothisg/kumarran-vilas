# Deployment runbook (nothing here has been run)

Branch `seo-demo-ready` is built and tested locally only. Nothing was pushed, deployed, or changed at any DNS, Vercel, Render, Groq or Google account. Facts below about prices and platform rules were read from the vendors' official pages on 2026-12-08; check them again on the day.

## 1. Hosting options and cost

| Part | Option | Monthly cost | Notes (source) |
|---|---|---|---|
| Website (static files) | **Vercel Pro** | about **$20** (one paid seat) | Vercel's Terms say a Hobby plan is only for "personal or non-commercial use" (vercel.com/legal/terms, section 4); a shop's website is commercial, so Pro is the safe choice. Pro price: vercel.com/pricing. |
| Website | Vercel Hobby | $0 | Not suitable for a business site (above). |
| Chat server ("Ask Rani") | Render free web service | $0 | Spins down after 15 minutes without traffic; first request after that takes about one minute (render.com/docs/free). The chat's "connecting" state hides this, but a first visitor may wait. |
| Chat server | Render smallest paid instance | about **$7** | Price from render.com/pricing. Paid instances not sleeping is widely reported but I could not confirm it on an official Render page. Confirm before paying. |
| Chat server | Move chat to a serverless function on Vercel | included in Pro usage | No sleeping and one bill, but needs a rewrite of `server/index.js` (about 1 to 2 days) and changes the CORS story. Not done. |
| Groq API (chat answers) | pay per use | depends on chat volume | Owner's Groq account. |

**Recommendation:** Vercel Pro ($20) for the website, and keep the chat on Render. Start on Render free; move to the $7 instance only if the owner sees visitors hitting the one-minute wake-up. Total about $20 to $27 a month. This puts the money where it matters (a commercially compliant host with fast static delivery); the chat is optional extra and should not drive cost until it proves it earns it.

## 2. Vercel project settings (when you deploy)

- Import the GitHub repo, set **Root Directory** to `client` (this is a dashboard setting; it is not a `vercel.json` property).
- `client/vercel.json` already sets install command, build command, output directory `build/client`, `cleanUrls`, `trailingSlash: false`, the redirects and the headers. It is generated: run `npm run vercel-config` in `client/` after changing products, slugs, `redirects/old-site-redirects.json` or the preferred host.
- Node version: use the current LTS; the repo was built on Node 24.
- Environment variables: `VITE_API_BASE_URL` is in `client/.env.production` (the Render URL). `VITE_GA_ID` only if analytics is wanted (see section 7).
- Real 404s: Vercel serves `404.html` from the output root with status 404 for every unmatched path and needs no configuration, and a catch-all rewrite would break it (docs: vercel.com/docs/routing/custom-404-pages). The old blanket rewrite to `index.html` was removed.
- **Must be tested on the first preview deployment** (the local test server mimics the rules; the real host is the proof): `/about` loads, `/about/` redirects to `/about`, `/product/3` returns 301 to `/products/pouch-packing-viboothi`, `/nope` returns 404 with the site's 404 page, `/products/99` returns 404. Redirect `statusCode: 301` is documented as valid in `vercel.json` (docs: vercel.com/docs/project-configuration/vercel-json). The `has: host` rule syntax was not confirmed in the docs I could read; test the apex to www redirect for real.
- `postbuild` writes both `about/index.html` and `about.html` so clean URLs work whichever way the host looks the file up.

### Content-Security-Policy is report-only
`vercel.json` sends `Content-Security-Policy-Report-Only`. It blocks nothing; violations show in the browser console. Review for a week on the live site (look for blocked Google Maps assets), then switch the header name to `Content-Security-Policy`. Inline scripts have to be allowed because React Router injects inline bootstrap code.

## 3. Fix the chat (Render CORS)

Found on 2026-12-03: the Render server answers `403 Origin not allowed` for every website origin, so chat fails for all visitors (FIRST_MEASUREMENTS 1.3). Cause: `CORS_ALLOWED_ORIGINS` on Render does not list the website's address.

Exact fix:
1. Render dashboard, the chat service, Environment.
2. Set `CORS_ALLOWED_ORIGINS` to exactly (one line, commas, no spaces, no trailing slashes, no paths):
   `https://palanikumaranvilas.com,https://www.palanikumaranvilas.com,https://kumarran-vilas.vercel.app,http://localhost:5173`
3. Redeploy the service from the current `main`/this branch: Render is also running older server code than the repo (its health reply has a `port` field the repo does not send).
4. Check from a terminal (does not use the paid model): `curl -i -H "Origin: https://www.palanikumaranvilas.com" https://kumarran-vilas.onrender.com/` must return 200 with `access-control-allow-origin`. Repeat for the other origins.
5. Confirm the Groq key was rotated (PROJECT_KNOWLEDGE section 17). `server/.env.example` now lists all needed origins. `npm audit` on the server shows 0 issues after `npm audit fix`.

The site only contacts the chat server after a visitor opens the chat panel (`ChatPanel.jsx` runs the health check on mount of the panel, not on page load). Rate limit is 10 requests a minute per IP.

## 4. Preferred host: www or apex?

Canonical URLs, Open Graph, the sitemap and the feed all use `https://www.palanikumaranvilas.com`, set in one value, `client/src/config/site.js` `url`. The owner refers to the apex (`palanikumaranvilas.com`). **Decide with the owner**, change that one value if needed, run `npm run vercel-config` and `npm run build`. Vercel then redirects the other host to the chosen one with a 301 (single hop). Both hosts must be added to the Vercel project.

## 5. DNS cutover (the old PHP site stops being served)

Prerequisites: owner confirms who controls DNS and the old nginx/PHP hosting; redirect map confirmed (`redirects/old-site-redirects.json`, two rows marked `needsOwnerConfirmation`).

1. **48 hours before**: lower the TTL of the A/CNAME records for the apex and `www` to 300 seconds. Write down the current records (screenshot) for rollback.
2. In Vercel, add `www.palanikumaranvilas.com` and `palanikumaranvilas.com` to the project; set the preferred one as primary. Vercel shows the exact DNS records to add; do not guess them.
3. Run the pre-launch checklist (section 6) on the Vercel preview URL first.
4. Change DNS to the records Vercel shows. HTTPS certificates are issued by Vercel automatically after DNS resolves; wait until both hosts show valid certificates.
5. Immediately re-run the checks against the real domain.
6. Leave the old hosting running (not deleted) for at least two weeks as the rollback target.

## 6. Pre-launch checklist (on the preview URL, then on the live domain)

- `npm run build`, `npm run lint`, `npm run verify:seo` pass locally.
- Every old URL returns exactly one 301 to a real page: `/index.php`, `/about.php`, `/contact.php`, `/gallery.php`, `/viboothi.php`, `/dasangam.php`, `/javvathupowder.php`, `/panchamirtham.php`, `/poojapowder.php`, `/poojatablet.php`, `/poojaballs.php`, `/thattuvillai.php` (also tested automatically by `verify:seo`, against the local rules; repeat with `curl -I` on the real host).
- `/product/1` to `/product/15` return 301 to the slug pages; `/products/99` and `/nope` return 404.
- `https://www.…/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/site.webmanifest` load. The sitemap lists only indexable pages.
- View-source (not DevTools) on `/`, a category page and a product page: title, description, canonical, one `<h1>`, JSON-LD all present.
- Console has no errors on `/`, `/viboothi`, a product page and `/does-not-exist`.
- Chat opens and answers (after section 3).
- Owner has answered the questions in `CONTENT_TO_VERIFY.md` that affect public text.
- Google's Rich Results Test and PageSpeed Insights (could not be run here) on the home page and one product page.

## 7. Analytics and consent (off by default)

`client/src/lib/analytics.js` does nothing unless `VITE_GA_ID` is set at build time. When set it loads Google Analytics 4 with ad personalisation off, respects Do Not Track, and sends only event names (order on WhatsApp, call, directions, share, category filter, chat open) with a coarse place label, never personal data. Owner and lawyer should decide whether a cookie/consent notice is needed for GA4 for Indian visitors (and any EU visitors); the site currently has no consent banner. If a banner is added, call `track` only after consent.

## 8. Rollback

Within minutes: set DNS back to the recorded old records (low TTL makes this fast). The Vercel project can stay. If only a page is wrong, redeploy the previous Vercel deployment (Instant Rollback in the dashboard). Redirect rules live in `vercel.json` and roll back with the deployment.

## 9. Post-launch checklist

1. **Search Console**: add a **Domain property** `palanikumaranvilas.com` and verify by **DNS TXT record** (this covers apex, `www`, http and https at once; do not use the HTML-file method). Submit `https://www.palanikumaranvilas.com/sitemap.xml`. Use URL Inspection on `/`, `/viboothi`, `/sandal`, `/products/special-javvathu-scented-viboothi` and request indexing. Watch the Pages report for "Soft 404" or "Duplicate" entries.
2. **Bing Webmaster Tools**: import from Search Console.
3. **Google Business Profile**: update the website link to the live domain; make name, address and phone identical to the site (FIRST_MEASUREMENTS 1.6: one directory lists "Giri Veethi").
4. **Merchant Center**: after the owner confirms stock, follow `feeds/README.md`.
5. Update Facebook, Instagram and YouTube "website" links to the live domain; then set `verified: true` for each confirmed profile in `config/site.js` so `sameAs` is emitted.
6. Re-measure the 30 target phrases (FIRST_MEASUREMENTS section 4) monthly from Search Console Performance.
7. Check the browser console on the live site for Content-Security-Policy-Report-Only messages, then enforce the CSP.
8. After two weeks of clean traffic, retire the old PHP hosting.
