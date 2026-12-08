# First measurements and Phase 0 checks

Companion to `market-gap-and-growth-plan.md` (draft 1). It answers that plan's section 6 ("First measurements") and the parts of Phase 0 and section 7 that can be checked without the owner. Measured 2026-12-03 and 2026-12-04.

What I did:
- Fetched the live domain and the Vercel deployment.
- Tested the chat server's health and CORS (no paid chat calls).
- Measured page speed in headless Chrome with mobile throttling.
- Ran web searches.

What I could not do:
- Measure Google India rankings or the map pack. My search tool is US-based and is not Google.
- Get PageSpeed Insights results. Its keyless API quota was exhausted (HTTP 429).
- Check the Google Business Profile. The site's Maps short link would not resolve from this machine.

Those three need the owner's Google account or a browser in India; see section 5.

---

## 1. Findings that change the plan

### 1.1 The real domain still runs the old website

`www.palanikumaranvilas.com` (with and without `www`, http and https) serves an **older PHP site** on nginx. The new React site is not on it.

| | Old site (live on the domain) | New site (this repo) |
|---|---|---|
| Where | `www.palanikumaranvilas.com` | Only `kumarran-vilas.vercel.app` |
| Tech | PHP pages, Bootstrap and jQuery template, footer "© 2021" | React SPA |
| Pages | `index.php`, `about.php`, `contact.php`, `gallery.php`, `viboothi.php`, `dasangam.php`, `javvathupowder.php`, `panchamirtham.php`, `poojaballs.php`, `poojapowder.php`, `poojatablet.php`, `thattuvillai.php` (all HTTP 200) | `/`, `/product/1`–`/product/15` |
| Title | Same title on every page: ":: Palani Kumaran vilas viboothi store ::" | Per page |
| Meta description | Empty | Per page (set by JS) |
| robots.txt / sitemap.xml | Both 404 | Present |
| HTTP → HTTPS redirect | None (http serves the page with 200) | Vercel handles it |
| Open Graph, JSON-LD, analytics | None found | OG and JSON-LD present; no analytics |
| Facebook link | A "Hindu Temple" category page (`facebook.com/pages/category/Hindu-Temple/Palani-Kumaran-Vilas-…`) | `facebook.com/kumarranvilas` (unverified) |

**What this means for the plan:**
- Phase 1 is really a **site migration**, and the plan doesn't mention one. Any Google ranking the shop has today belongs to the old `.php` URLs.
- Switching the domain without **301 redirects** from each old URL to its new page would throw that ranking away.
- The new site's canonical tags already point to `www.palanikumaranvilas.com`, which currently serves the old site. Until the switch, that tells Google to prefer the old pages. That is harmless today, but the domain switch and the redirects must ship together.

Draft redirect map. The new targets depend on the slug scheme chosen in Phase 1, and the owner must confirm which product each old page is about.

| Old URL | Suggested new target | Confidence |
|---|---|---|
| `/index.php` | `/` | High |
| `/about.php` | About / story page (today `/#legacy`) | High |
| `/contact.php` | Contact page (today `/#contact`) | High |
| `/gallery.php` | `/` or a future gallery page | Medium |
| `/viboothi.php` | Viboothi category (today product 1) | Medium |
| `/dasangam.php` | Dasangam (product 11) | High |
| `/javvathupowder.php` | Javvathu Powder (product 12) | High |
| `/panchamirtham.php` | Panchamirtham (product 13) | High |
| `/poojapowder.php` | Sandal scented powder (product 6) | Medium |
| `/poojatablet.php` | Sandal scented tablets (product 8) | Medium |
| `/poojaballs.php` and `/thattuvillai.php` | Sandal balls / Idly Villai (product 10)? The new catalogue has one product for "balls, Idly Villai, Thattu Villai", but the old site has two pages. | **Owner to confirm** |

### 1.2 The Vercel deployment is out of date

`kumarran-vilas.vercel.app` still serves **PNG** images (`85_years.png`, `specialvibuthi/01.png`) and the "Kumaran" title. The repo deleted those PNGs and switched to WebP in the latest commit, which hasn't been pushed. So none of the newest work, committed or uncommitted, is live.

### 1.3 The chat ("Ask Rani") is broken in production

The chat server on Render answered its health check (after a **22.7 s** cold start). However, it rejected the CORS check from **every** origin I tried: the Vercel site itself, `localhost:5173`, and the real domain. Each returned **HTTP 403**.

A browser cannot call `/chat` unless that check passes, so the chat on the live site fails for every visitor. Its health reply also includes a `port` field that the repo's server code doesn't send, so Render is running **older server code** too.

Likely cause: `CORS_ALLOWED_ORIGINS` is unset or wrong on Render **[inferred]**. The fix is to set it to the Vercel URL plus `https://www.palanikumaranvilas.com` and `https://palanikumaranvilas.com`, then redeploy.

### 1.4 Every version fails the speed target

Lab test settings: headless Chrome at a 375 px phone width, about 1.6 Mbps download, 150 ms latency, 4× CPU slowdown, empty cache, **one run each**. These are rough figures from my own script, not Lighthouse. "Content visible" is when the splash screen goes away.

| Page | First paint | Largest content paint (target ≤ 2.5 s) | Content visible | Downloaded |
|---|---|---|---|---|
| Old site, home | 3.7 s | 3.7 s | — | ≥ 768 KB; still loading at 45 s |
| Old site, `viboothi.php` | 4.1 s | 4.4 s | — | 2.1 MB; load finished at 15.5 s |
| Vercel (deployed, old build), home | 2.4 s | **32.6 s** (a late PNG) | — | 3.2 MB |
| Vercel (deployed), `/product/1` | 2.1 s | 9.1 s | — | 2.0 MB |
| Current repo build, home | 4.5 s (splash) | 18.1 s | **16.6 s** | 2.4 MB, 89 requests |
| Current repo build, `/product/1` | 1.8 s (splash) | 20.0 s | **14.5 s** | 2.3 MB, 87 requests |

On a slow phone connection, the current build keeps visitors on the splash screen for about 15 seconds, because it waits to download every image on the site first. This strongly supports the plan's "remove the splash and preloader" item, and it should be the first code change.

Field data (real visitors' Core Web Vitals) is Unknown. PageSpeed Insights was unavailable, and a site this small may have no field data at all **[inferred]**.

### 1.5 The Panchamirtham GI claim is confirmed, with one useful detail

According to the IP India record (application 550), Palani Panchamirtham is a registered Geographical Indication:
- Class 29 (food), filed 2016-06-15, granted in August 2019.
- Applicant: Arulmigu Dhandayuthapani Swamy Thirukkoil.

News reports add that the GI's geographical area is **the whole of Palani town**, not only the temple. Indian GI law lets producers in the area apply to become **authorised users** of a GI **[inferred; needs a lawyer's confirmation]**. That could turn the risk into an asset: if the shop qualifies, it may legitimately say "Palani Panchamirtham". Until then, keep the current "Special Panchamirtham" name.

### 1.6 Address details are not consistent across the web

- The old site, the new site and the chat all say **No. 105, Sannathi Street, Adivaram**. This is consistent.
- One directory (worldorgs) lists the shop at **"Giri Veethi, Adivaram"**.
- The brand name is spelled both "Kumaran" and "Kumarran", even within the old site's own pages.

Local ranking depends on the name, address and phone being identical everywhere, so fix this together with the Business Profile.

---

## 2. Answers to the plan's section 6

| # | Question | Answer | Status |
|---|---|---|---|
| 1 | What do the 30 target phrases return in Google India and the map pack? | Not measurable from here: my search tool is US-based and not Google. On that tool, brand searches found **no page from palanikumaranvilas.com** and only one directory entry for the shop. "Palani" long-tail searches were dominated by marketplaces and other Palani shops (see section 3). The 30 phrases are listed in section 4 for checking in Google India. | Needs owner (Search Console plus searches in India) |
| 2 | Is `palanikumaranvilas.com` indexed, and which pages? | Unknown for Google. The site has no robots.txt or sitemap, and every page shares one title and an empty description, so indexing is likely weak **[inferred]**. Search Console's Pages report will answer this exactly. | Needs owner |
| 3 | PageSpeed field data for the home page on mobile | PageSpeed API quota exhausted. Lab substitute in section 1.4: every version fails the 2.5 s target, and the current build shows a ~15 s splash on a slow phone connection. | Partly answered |
| 4 | Is the Google Business Profile claimed? Rating and review count? | Unknown. The search tool found no Maps or review listing. The site's Maps short link would not resolve from this machine. Open `maps.app.goo.gl/KmhuoCn2KzfwA7DG7` on a phone: if it opens a business listing with "Own this business?", it is unclaimed. | Needs owner |
| 5 | Which competitors appear for the "Palani" long-tail terms? | See section 3. | Answered (US search tool) |

---

## 3. Competitors seen

These were found with a US-based search tool. Google India results will differ.

| Who | What they sell | Why it matters |
|---|---|---|
| Palani temple (Devasthanam) prasadam kit, booked at post offices or on the Devasthanam site | Kit for ₹250 by Speed Post, including about 10 g vibhuti | The temple is the default "Palani" choice for devotees. We can't beat it on authority, but we can on range and pack sizes. |
| OnlinePrasad, RetailMaharaj | Palani prasadam bundles (₹851) and Panchamirtham "from the temple" | They resell the Palani name online |
| Rudraksha-Ratna | "Palani Vibhuti" incense sticks (₹135–205) and Chamundeswari dasangam (50 g for ₹50) | Their dasangam price matches ours (₹50) |
| Flipkart, BigBasket, Swadesii, Patanjali (via resellers), Isha | Generic javadhu, dasangam and sandal powders | Broad searches go to them, as the plan expects |
| Other Palani shops on IndiaMART and in GST directories: Sri Gnanavel Vilas Viboothi Stores, Sri Kanda Vilas Vibuthi Store, Bhaskaran Vibuthi Store | Local viboothi makers and sellers | The direct "Palani viboothi" rivals in the map pack **[inferred]** |

None of them shows the "since 1940, registered trade mark" lineage. The plan's "origin plus lineage" angle stands.

---

## 4. The 30 target phrases (for tracking from Google India)

Check monthly in an incognito window from Palani, Chennai and one city outside Tamil Nadu, or use Search Console's Performance report once the site is verified.

| Group | Phrases |
|---|---|
| Brand (5) | palani kumarran vilas · palani kumaran vilas · kumaran vilas viboothi · kumarran vilas palani · palani kumaran vilas viboothi store |
| Brand + product (4) | kumaran vilas javvathu viboothi · kumaran vilas sandal powder · kumaran vilas dasangam · kumaran vilas panchamirtham |
| Local / origin (8) | palani viboothi · palani viboothi shop · viboothi manufacturer palani · palani sandal powder · palani javvathu viboothi · pooja items shop palani · sannathi street palani shop · பழனி விபூதி |
| Product long-tail (9) | special javvathu viboothi 1 kg · javvathu scented viboothi · dasangam dhoop powder · javvathu powder · sandal scented pooja powder · sandal pooja tablets · idly villai sandal · viboothi wholesale tamil nadu · ஜவ்வாது விபூதி |
| Broad (4) | buy vibhuti online · pooja items online · vibhuti online india · sandal powder for pooja online |

---

## 5. Phase 0 checklist status

| Phase 0 item | Status | Who |
|---|---|---|
| Confirm the Groq key was rotated | Unknown | Owner (Groq console) |
| Commit or branch the uncommitted redesign; set upstream | Not done: it needs your go-ahead. 6 modified files plus `PageCurtain.jsx`; local `main` is 1 commit ahead. | Developer, with your OK |
| **New:** fix chat CORS on Render and redeploy the server | Found broken (section 1.3) | Developer |
| **New:** deploy current work to Vercel | The deployment is stale (section 1.2) | Developer |
| Decide the "Kumarran" vs "Kumaran" spelling | Open: both are used, including on the old site | Owner |
| Confirm the live domain | **Answered:** it serves the old PHP site (section 1.1) | — |
| **New:** who controls the domain's DNS and the old nginx/PHP hosting? | Needed for the switch and the 301 redirects | Owner |
| **New:** confirm the redirect map (section 1.1), especially `poojaballs` vs `thattuvillai` | Draft ready | Owner |
| Verify in Search Console and Bing Webmaster Tools | Not started (needs the owner's Google account and DNS or file access) | Owner and developer |
| Google Business Profile (steps 1–5 in the plan) | Status unknown (section 2, #4) | Owner |
| **New:** make the name and address identical everywhere, including the directory listing at "Giri Veethi" | Found inconsistent (section 1.6) | Owner |
| **New:** ask a lawyer whether the shop can become an authorised user of the Palani Panchamirtham GI | Raised in section 1.5 | Owner |

## 6. The plan's section 7 open questions

| Question | Status after these checks |
|---|---|
| Who owns the "Palani Panchamirtham" naming? | **Partly answered:** the temple is the registered applicant, and the GI area covers all of Palani town. Whether the shop can become an authorised user is a legal question. |
| Budget and timeline? | Open (owner) |
| Who produces product photos, reviews and Tamil content? | Open (owner) |
| Is wholesale a priority? | Open (owner) |
| **New:** Who hosts the old site, and who holds the domain registrar login? | Open (owner); this blocks Phase 1 |
| **New:** Should the old site's Facebook page or `facebook.com/kumarranvilas` be the official one? | Open (owner) |

## Sources

- IP India GI registry, application 550 (Palani Panchamirtham): https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/550
- The News Minute, Palani Panchamirtham given GI tag: https://www.thenewsminute.com/tamil-nadu/tamil-nadu-s-palani-panchamirtham-prasadam-given-gi-tag-107226
- PIB press release on the GI grant: https://pib.gov.in/PressReleasePage.aspx?PRID=1582173
- Wikipedia, Palani Panchamirtham: https://en.wikipedia.org/wiki/Palani_Panchamirtham
- India Post, holy blessing (Palani prasadam kit): https://www.indiapost.gov.in/MBE/Pages/Content/holy_blessing.aspx
- India Post Palani prasadam order form: https://indiapost.gov.in/VAS/DOP_PDFFiles/Holy_Blessing_Images/Palani%20Form.pdf
- OnlinePrasad, Palani Murugan prasadam: https://onlineprasad.com/products/karthik-masam-special-palani-murugan-prasadam-gold-poster-of-karthikeya-swamy
- RetailMaharaj, Palani Panchamritham: https://www.retailmaharaj.com/products/palani-panchamritham-prasadham-from-lord-murugan-temple
- Rudraksha-Ratna, Palani vibhuti incense: https://www.rudraksha-ratna.com/buy/palani-vibhuti-incense-sticks-natural-fragrance
- Rudraksha-Ratna, Chamundeswari dasangam: https://www.rudraksha-ratna.com/buy/chamundeswari-dasangam-dhoop-powder
- Swadesii, 3V dasangam powder: https://swadesii.com/products/3v-products-dasangam-powder-100g-yoganathan-dasangam-dhoop-powder-for-pooja-home-pack-of-2x50g
- Flipkart, Mukkudal javadhu powder: https://www.flipkart.com/mukkudal-sarvodaya-javadhu-powder-10gms-5pack-x-2gms-each/p/itmdde5e25e2fbee
- Isha, handmade dasangam: https://ishalife.sadhguru.org/in/handmade-dasangam-with-cow-dung-cups-12-pcs
- Sri Gnanavel Vilas Viboothi Stores (GST directory): https://piceapp.com/gst-number-search/sri-gnanavel-vilas-viboothi-stores-33biopv3508h1z0/
- Bhaskaran Vibuthi Store (IndiaMART): https://m.indiamart.com/bhaskaran-vibuthi-store
- worldorgs directory, Palani: https://in.worldorgs.com/catalog/palani/convenience-store
- Direct checks (curl and headless Chrome): `www.palanikumaranvilas.com`, `kumarran-vilas.vercel.app`, `kumarran-vilas.onrender.com`
