# PROJECT_KNOWLEDGE — Palani Kumarran Vilas website

Audit date: 2026-12-03. Audited commit: `0ebf523` on `main`, **plus uncommitted changes in the working tree** (see §2). Read-only audit; the only file created is this report.

Conventions: `path:line` refers to the working-tree file. **[inferred]** = concluded, not directly observed. "Unknown" items are repeated in §21.

How the audit was done:
- Read every source file in `client/src`, `client/index.html`, `client/scripts`, `client/public/*.txt|xml`, all config files, and all of `server/*.js`.
- Ran `npm ls`, `npm run lint`, `npm run build`, `npm audit` and `npm outdated` in `client/`, and `npm ls`, `npm audit` and `npm outdated` in `server/`.
- Served the production build with `vite preview` and loaded 5 URLs in headless Chrome (via the Chrome DevTools Protocol) at 1440×900 and 375×812, recording console errors, failed requests, transfer size, `<h1>`, canonical tag, loaded fonts and horizontal overflow.
- I did **not** take or review screenshots, so visual layout quality is reviewed from code only.
- I did **not** start the API server or send chat messages, because each one calls a paid LLM API with the owner's key.
- `npm ci` was not run: `node_modules` was already present in both packages, and `npm ls --depth=0` reported no missing or invalid packages. `npm run build` rewrote `client/dist/` (git-ignored). No tracked file changed (`git status` before and after is identical).

---

## 1. Executive summary

**What it is.** A brand-and-catalogue website for *Palani Kumarran Vilas*, a family-run pooja-products maker in Palani, Tamil Nadu, India (since 1940). It sells Viboothi (sacred ash), sandal-scented powders and tablets, Dasangam dhoop, Javvathu powder and Panchamirtham, with prices as printed MRP in INR. Ordering is **not done online**: every "order" button opens WhatsApp with a pre-filled message, or the phone dialler.

**Stack.**
- Client: React 19 single-page app built with Vite 6, styled with Tailwind CSS 4, animated with `motion` 12, routed with react-router-dom 7. Hosted as a static site on Vercel.
- Server: a small **Express 5 server already exists** (`server/`). It does exactly one job: an AI chat assistant ("Rani") that proxies the Groq LLM API. It is hosted on Render.

The brief's premise that the site is "front-end only" is therefore only partly true: there is no data backend, but there is a chat backend.

**Completeness.**
- As a heritage catalogue with WhatsApp enquiry: about **85%** done.
- As a conventional e-commerce store: about **25%** done. There is no cart, checkout, payment, accounts, orders, search or admin.

**Five biggest problems or risks.**
1. **A Groq API key was hard-coded in git history.** It was in `server/index.js` in commits from 2025-06-01 to 2025-07-14. `git filter-repo` later scrubbed it from local history (2026-08-22). Whether the key was rotated, and whether old commits are still reachable on GitHub, is Unknown.
2. **Known vulnerabilities.**
   - Client: 8 (1 critical, 5 high, 2 moderate). Runtime-relevant ones: `react-router` (high) and `vite` (high, dev-server only).
   - Server: 3 (1 critical: `proxy-addr`, which is relevant because `trust proxy` is enabled; 1 high: `body-parser`; 1 moderate: `qs`).
   - All have fixes available with `npm audit fix`.
3. **All catalogue data is baked into the JS bundle** (`client/src/data/products.js`). Prices are duplicated in the chat server's knowledge base (`server/knowledge.js:52-69`), so there are two sources of truth.
4. **SEO and performance.**
   - The pages are client-rendered and their meta tags are set by JavaScript.
   - A 3-second minimum splash screen runs on every full page load.
   - The splash preloads every image on the site (~2.4–3.0 MB on first visit, including 5 images that are never displayed).
   - An invalid product URL redirects to the home page instead of showing the 404 page.
5. **Theming and design debt.**
   - The display font "Clarkson" is declared but never loaded, so headings fall back to Helvetica/Arial.
   - The brand ink colour `#4a1610` is hard-coded 74 times, while the defined theme tokens are barely used.
   - The brand name is spelled "Kumarran" in the UI but "Kumaran" in the domain, server and chat.

**Five facts a planner must know.**
1. The business deliberately has "no online payment or cart; every order is handled personally" (`server/knowledge.js:40`). Whether to become a real online store is a business decision that is not yet made (§21).
2. There are only 3 routes: `/`, `/product/:id` and the 404 page. There are 15 products and 5 categories.
3. A reusable fetch wrapper with timeouts already exists (`client/src/lib/api.js`). It is currently used only for chat.
4. A plain Vite SPA cannot host API routes. The existing Express server on Render's free tier sleeps and can take about a minute to wake (`client/src/lib/api.js:3`).
5. The working tree has **uncommitted design work** (6 modified files and 1 new file), and local `main` is 1 commit ahead of `origin/main`.

---

## 2. Project identity and history

### Identity

| Item | Value | Evidence |
|---|---|---|
| Brand name | "Palani Kumarran Vilas — Viboothi Stores" | `client/index.html:8` |
| Spelling variants | UI uses "Kumarran". Domain, email, chat persona and knowledge base use "Kumaran". Story text mixes both. | `client/src/hooks/useDocumentMeta.js:3` (`palanikumaranvilas.com`), `server/index.js:113`, `client/src/components/Story.jsx:76` |
| Legal or registration facts shown | Regd. trade mark No. 254739; a GSTIN is shown publicly | `client/src/components/Legacy.jsx:86`, `client/src/components/Footer.jsx:241` |
| What is sold | Viboothi (5 grades/packs); sandal-scented powder, tablets, tin, pouch and balls; Dasangam dhoop; Javvathu powder; Panchamirtham; hand-made paper packets | `client/src/data/products.js:54-310` |
| Categories in data | `viboothi`, `sandal`, `dhoop`, `packaging`, `other` | `client/src/data/products.js:4-52` |
| Target customers | Individual devotees, temples, pooja-item resellers; retail and wholesale | `server/knowledge.js:16,40`; `Legacy.jsx:85` |
| Country / region | India; shop in Palani, Tamil Nadu 624601; all-India delivery claimed | `client/src/pages/HomePage.jsx:20-27` |
| Currency | INR, formatted `₹` plus `toLocaleString('en-IN')` | `client/src/data/products.js:321-323` |
| Language(s) | Site is English only (`<html lang="en">`, `og:locale en_IN`). The chat bot answers in English, Tamil, Hindi or Telugu. | `client/index.html:2,15`; `server/index.js:118,123` |
| Business contact | 4 phone numbers, 1 Gmail address, a Google Maps short link (business contact details, intentionally public) | `client/src/components/Footer.jsx:10-35` |

### Docs in the repo

| File | Summary |
|---|---|
| `client/README.md` | The stock "React + Vite" template README. It says nothing about this project. |
| Root README | Not present |
| Licence file | Not present (no licence for the project code) |
| Changelog / planning docs | Not present. `claude-code-project-audit-prompt.md` (untracked) is this audit's brief. |
| `skills-lock.json` and `.claude/skills/**` (31 tracked files) | Third-party Claude Code design skills from GitHub `Leonxlnx/taste-skill`, committed into the repo. Their licence is Unknown. |
| `.taste-skill/` (git-ignored) | Output of that design tool: `direction.json` holds the design direction "name-as-monument", plus screenshots and a stale inspection report from 2026-10-15. |
| `kumarran_vilas_products.pdf` (root) | 0 bytes and git-ignored (`.gitignore:26-27`: "Price-list catalogues must never be committed"). |

### Git

| Item | Value |
|---|---|
| Commits | 29 on `main` (`git log --oneline \| wc -l`) |
| First commit | 2025-05-11, `d46d6f7` "Initial commit: Full stack app" |
| Last commit | 2026-10-16, `0ebf523` "new theme using claude 16 ovtober" |
| Branches | `main` only, plus `origin/main`. No upstream is configured (`git config branch.main.remote` is empty). |
| Ahead / behind | Local `main` is **1 ahead**, 0 behind `origin/main` (`0c0748c`) |
| Contributors | 1 (`anandjyothisg`) |
| Remote | GitHub: `github.com/anandjyothisg/kumarran-vilas` |
| Commit message quality | Poor: "1.06.25" ×4, "Update AI Assistant UI and logic" ×7, "22 Aug afternoon" |
| History rewrite | `.git/filter-repo/already_ran` is dated 2026-08-22, and history shows `***REMOVED-GROQ-KEY***` placeholders. History was rewritten to remove a key (§17). |
| Repo size | `.git` is 52 MB. Earlier history committed `server/node_modules` and a 28 MB `client/ngrok.exe` (removed in `0c0748c` but still in history). |
| Uncommitted changes (`git status`) | Modified: `client/src/App.jsx` (page-transition curtain), `client/src/components/Legacy.jsx` (redesigned layout), `ProductCard.jsx` (new card design using `tint`), `ProductGallery.jsx`, `ScrollToTop.jsx`, `client/src/data/products.js` (adds a `tint` colour to all 15 products). Untracked: `client/src/components/PageCurtain.jsx`, `claude-code-project-audit-prompt.md`. **The committed `ProductCard` and the uncommitted `products.js` must be committed together, because the new card reads `product.tint`.** |

### Template or theme

- Not a purchased theme.
- The client was scaffolded from **Vite's official React template**. Evidence: the stock `client/README.md`, the leftover unused `client/src/assets/react.svg`, and the package name `"tailwindcss4"` (`client/package.json:2`), which suggests a Tailwind v4 starter **[inferred]**.
- No credit comments or template names were found in any CSS or JS.
- Licensing implications: none from a template. The licence of the committed third-party skill files is Unknown, and so are image rights (§14).

---

## 3. Repository structure

### Tree (4 levels; excludes `node_modules`, `.git`, `client/dist`; `.claude/` and `.taste-skill/` collapsed)

```
.
├── .claude/skills/            (31 tracked files: third-party design skills)
├── .taste-skill/              (git-ignored design-tool output)
├── .gitignore
├── claude-code-project-audit-prompt.md   (untracked)
├── kumarran_vilas_products.pdf           (0 bytes, ignored)
├── skills-lock.json
├── client/
│   ├── .env                   (untracked, ignored; VITE_API_BASE_URL → localhost)
│   ├── .env.production        (tracked; VITE_API_BASE_URL → Render URL)
│   ├── .gitignore  README.md  eslint.config.js  index.html
│   ├── package.json  package-lock.json  vercel.json  vite.config.js
│   ├── public/
│   │   ├── robots.txt  sitemap.xml
│   │   └── images/            (86 files: banners, story photos, logo, favicons)
│   │       ├── dasangam/  handmadevibuthi/  javvadhu/  panchamirtham/
│   │       ├── plainvibuthi/  ppvibuthi/  regularsandal/  regularvibuthi/
│   │       ├── sandalpouch/  specialsandal/  specialvibuthi/  standupvibuthi/
│   │       └── tabletsandal/  tinsandal/  villaisandal/
│   ├── scripts/optimize-images.mjs
│   └── src/
│       ├── main.jsx  App.jsx  index.css
│       ├── assets/react.svg   (unused)
│       ├── components/        (19 .jsx, 1 .js, 1 .css)
│       ├── data/products.js
│       ├── hooks/useDocumentMeta.js
│       ├── lib/               (api.js, motionFeatures.js, preloadAssets.js, ready.js)
│       └── pages/             (HomePage.jsx, ProductPage.jsx, NotFoundPage.jsx)
└── server/
    ├── .env                   (untracked, ignored; holds the real GROQ_API_KEY)
    ├── .env.example           (placeholders)
    ├── index.js  knowledge.js  retrieval.js (unused)
    └── package.json  package-lock.json
```

### File and line counts (source only; lockfiles excluded)

| Type | Files | Lines / size |
|---|---|---|
| JSX | 23 | 2,964 lines |
| JS (incl. vite and eslint configs, server) | 12 | 1,079 lines |
| MJS | 1 | 79 lines |
| CSS | 2 | 285 lines (`index.css` 222, `ChatPanel.css` 63) |
| HTML | 1 | 52 lines |
| JSON (package.json ×2, vercel.json) | 3 | 92 lines |
| Lockfiles | 2 | 4,170 + 1,191 lines |
| Images | 86 | 3.5 MB (83 WebP, 2 PNG, 1 JPG) |
| Fonts (local) | 0 | — |
| Other | robots.txt, sitemap.xml, .env.production, README | — |

### Entry points

- `client/index.html` loads `/src/main.jsx` (`client/index.html:50`).
- `client/src/main.jsx` renders `App.jsx`.
- `server/index.js` is the server entry (`npm start`).

### Organisation and naming

- Pages live in `src/pages`. Sections and widgets live in `src/components`. Data is in `src/data`. Helpers are in `src/lib` and `src/hooks`.
- `ProductDetailPage.jsx` is a component, not a page, despite its name.
- Image folders mix spellings and abbreviations ("vibuthi" vs "viboothi", "javvadhu" vs "javvathu", `ppvibuthi`, `handmadetranscopy.webp`).

### Unused or orphaned items

| Item | Status | Evidence |
|---|---|---|
| `client/src/assets/react.svg` | Unreferenced | grep found 0 references |
| `server/retrieval.js` | Not imported. Superseded by sending the whole knowledge base. | `server/index.js:1-6` imports; comment at `server/index.js:132-134` |
| 8 icon exports: `IconCheck`, `IconCalendar`, `IconLeaf`, `IconStarOutline`, `IconSparkle`, `IconSend`, `IconClose`, `IconAlert` | Unused | `client/src/components/Icons.jsx` |
| `group`, `rise` exports | Unused (every file defines its own) | `client/src/components/motion-tokens.js:10-18` |
| CSS `.media-contain`, `.t-h1`, `.t-h3`, `.t-small`, `--shadow-gold-glow`, `--color-gold-*`, `--ease-fluid`, `--ease-snappy` (only `btn-sky` uses `ease-snappy`), `--breakpoint-3xl` | Unused | `client/src/index.css` |
| Images `1940_image.webp`, `workers.webp`, `Crowd.webp`, `Old_shop.webp`, `regularvibuthi/03trans.webp` | Preloaded on every visit but never displayed (≈341 KB) | Only referenced in `client/src/lib/preloadAssets.js:8-11,15` |
| `/product` route | Redirects to `/#products` | `client/src/App.jsx:99` |

---

## 4. Tech stack and exact versions

| Aspect | Value | Evidence |
|---|---|---|
| Languages | JavaScript (ES modules) and JSX, CSS. No TypeScript, no Sass. | file list |
| Framework | React 19.1.0 | `npm ls` |
| Rendering | Client-side SPA (no SSR, SSG or prerendering) | `client/index.html:49-50`, `client/vercel.json:34-38` (rewrite all to index.html) |
| Router | react-router-dom 7.18.2, `BrowserRouter` | `client/src/App.jsx:2,115` |
| Build tool | Vite 6.4.3 with `@vitejs/plugin-react` and `@tailwindcss/vite`. `server.host: true` exposes the dev server on the LAN. | `client/vite.config.js` |
| Package manager | npm 11.16.0; `package-lock.json` present in both packages | `npm -v` |
| Node required | client: not declared; server: `>=18.0.0` | `server/package.json:15-17` |
| Node version files | No `.nvmrc`, `.node-version` or `.tool-versions` | `ls` |
| Node on this machine | v24.18.0 | `node -v` |
| CSS approach | Tailwind CSS v4 utility classes, theme tokens in `@theme` in `client/src/index.css`, many arbitrary values (`text-[#4a1610]`); one plain CSS file for chat | `client/src/index.css:4-113` |
| Server | Node ESM, Express 5, Groq SDK | `server/package.json` |

### Dependency table

"Latest" values come from `npm outdated`, run on 2026-12-03.

| Name | Declared | Installed | Latest | Loaded via | Used for | Used in | Dev/runtime |
|---|---|---|---|---|---|---|---|
| react | ^19.0.0 | 19.1.0 | 19.3.1 | npm | UI | everywhere | runtime |
| react-dom | ^19.0.0 | 19.1.0 | 19.3.1 | npm | rendering | `main.jsx` | runtime |
| react-router-dom | ^7.6.1 | 7.18.2 | 7.18.7 | npm | routing, `Link`, `useParams` | App, pages, most components | runtime |
| motion | ^12.43.0 | 12.43.0 | 14.14.0 | npm | all animation (`LazyMotion`, `m.*`, `AnimatePresence`) | App and nearly every component | runtime |
| lucide-react | ^0.511.0 | 0.511.0 | 1.86.0 | npm | 6 icons in the chat panel only | `ChatPanel.jsx:2` | runtime |
| tailwindcss | ^4.1.3 | 4.1.3 | 4.3.5 | npm | styling | `index.css:1` | runtime dep (build-time in practice) |
| @tailwindcss/vite | ^4.1.3 | 4.1.3 | 4.3.5 | npm | Vite plugin | `vite.config.js` | runtime dep (build-time in practice) |
| vite | ^6.2.0 | 6.4.3 | 8.4.1 | npm | dev server, build | — | dev |
| @vitejs/plugin-react | ^4.3.4 | 4.3.4 | 6.3.1 | npm | JSX and React refresh | `vite.config.js` | dev |
| eslint | ^9.21.0 | 9.39.5 | 10.16.0 | npm | lint | `eslint.config.js` | dev |
| @eslint/js | ^9.21.0 | 9.39.5 | 10.0.1 | npm | lint rules | `eslint.config.js` | dev |
| eslint-plugin-react-hooks | ^5.1.0 | 5.2.0 | 7.1.1 | npm | lint | `eslint.config.js` | dev |
| eslint-plugin-react-refresh | ^0.4.19 | 0.4.19 | 0.5.8 | npm | lint | `eslint.config.js` | dev |
| globals | ^15.15.0 | 15.15.0 | 17.15.0 | npm | lint globals | `eslint.config.js` | dev |
| @types/react | ^19.0.10 | 19.1.0 | 19.3.3 | npm | editor types only (no TS) | — | dev |
| @types/react-dom | ^19.0.4 | 19.1.2 | 19.3.0 | npm | editor types only | — | dev |
| sharp | ^0.35.5 | 0.35.5 | 0.35.6 | npm | image conversion script | `client/scripts/optimize-images.mjs` | dev |
| express | ^5.1.0 | 5.1.0 | 5.3.0 | npm | HTTP server | `server/index.js` | runtime (server) |
| cors | ^2.8.5 | 2.8.5 | 2.8.6 | npm | CORS allow-list | `server/index.js:40-49` | runtime (server) |
| dotenv | ^17.2.0 | 17.2.0 | 18.0.10 | npm | load `.env` | `server/index.js:9` | runtime (server) |
| express-rate-limit | ^7.5.1 | 7.5.1 | 8.7.5 | npm | 10 req/min on `/chat` | `server/index.js:57-63` | runtime (server) |
| groq-sdk | ^0.4.0 | 0.4.0 | 1.6.0 | npm | LLM API | `server/index.js:3,91,183` | runtime (server) |
| Plus Jakarta Sans | wght 300..800 | — | — | Google Fonts CDN `<link>` | body font | `client/index.html:44-46` | runtime |
| Google Maps embed | — | — | — | `<iframe>` | shop map | `Footer.jsx:195-201` | runtime |
| WhatsApp `wa.me` / `tel:` links | — | — | — | plain links | ordering and contact | `ProductDetailPage.jsx:63`, `MobileNav.jsx`, `Footer.jsx` | runtime |

### Flags

- **Outdated majors:**
  - `vite` 6 → 8
  - `@vitejs/plugin-react` 4 → 6
  - `motion` 12 → 14
  - `lucide-react` 0.x → 1.x
  - `eslint` 9 → 10
  - `eslint-plugin-react-hooks` 5 → 7
  - `globals` 15 → 17
  - `groq-sdk` 0.4 → 1.6 (very old)
  - `express-rate-limit` 7 → 8
  - `dotenv` 17 → 18
- **`npm audit` (client): 8 vulnerabilities (1 critical, 5 high, 2 moderate).**
  - `cross-spawn` (critical, transitive dev)
  - `brace-expansion` (high, dev)
  - `js-yaml` (high, dev)
  - `source-map-js` (high)
  - `react-router` (high, runtime: SSR, redirect and XSS advisories, mostly for SSR or framework mode **[inferred]**)
  - `vite` ≤6.4.3 (high, dev server)
  - `react-router-dom` (moderate)
  - `@humanfs/node` (moderate)
- **`npm audit` (server): 3 vulnerabilities.**
  - `proxy-addr` (critical: IP spoofing; relevant because `app.set("trust proxy", 1)` at `server/index.js:20` feeds the rate limiter)
  - `body-parser` (high: DoS)
  - `qs` (moderate)
  - All fixable with `npm audit fix`. Raw output is in §22.
- **Peer-dependency warnings:** none shown by `npm ls`.
- **Same library loaded twice:** no.
- **Overlapping libraries doing the same job:** two icon systems. `lucide-react` is used for 6 chat icons, and a hand-written `Icons.jsx` set is used everywhere else. Its header says it "replaces the emoji/inline-SVG mix" (`Icons.jsx:1-5`), yet the Hero still uses inline SVG (`Hero.jsx:90-92,102-104`) and the chat uses emoji (`ChatPanel.jsx:152,181`).
- **Unused dependencies:** none outright. The `@types/*` packages have no TypeScript to serve. `sharp` is used only by a manual script.

---

## 5. Configuration files

| File | Purpose / notes |
|---|---|
| `client/package.json` | Scripts: `dev` (vite), `build` (vite build), `lint` (eslint .), `preview` (vite preview), `optimize-images` (node script; **deletes the original PNG/JPG files after converting**, `scripts/optimize-images.mjs:75`) |
| `server/package.json` | Script: `start` (`node index.js`). No dev, lint or test scripts. |
| `client/vite.config.js` | React and Tailwind plugins; `server.host: true` |
| `client/eslint.config.js` | Flat config: JS recommended, react-hooks, react-refresh; `no-unused-vars` ignores `^[A-Z_]` and `m` |
| `client/vercel.json` | Legacy `builds` with `@vercel/static-build` (distDir `dist`); cache headers (assets 1 year immutable, images 30 days with stale-while-revalidate); security headers (nosniff, Referrer-Policy, X-Frame-Options SAMEORIGIN, Permissions-Policy, HSTS 2 years); SPA rewrite `/(.*)` → `/index.html`. No CSP. |
| `client/public/robots.txt` | `Allow: /`; sitemap at `https://www.palanikumaranvilas.com/sitemap.xml` |
| `client/public/sitemap.xml` | 16 static URLs (`/` and `/product/1`…`/product/15`); no `lastmod` |
| `.gitignore` (root) | node_modules, logs, dist, `.env` files (except `client/.env.production`), ngrok.exe, Untitled.zip, `.taste-skill/`, `*.pdf` |
| `client/.gitignore` | Vite template default |
| `client/.env.production` (tracked) | `VITE_API_BASE_URL` = Render URL (public, compiled into the bundle anyway) |
| `client/.env` (untracked) | `VITE_API_BASE_URL` = localhost |
| `server/.env` (untracked) | `PORT`, `NODE_ENV`, `GROQ_API_KEY` (**real secret, line 3**), `CORS_ALLOWED_ORIGINS` |
| `server/.env.example` (tracked) | The same 4 names, with placeholder values |
| `skills-lock.json` | Lock for the third-party Claude design skills |
| Not present | tsconfig/jsconfig, PostCSS config, Tailwind config file (v4 uses CSS `@theme`), Prettier, Stylelint, browserslist, `.editorconfig`, netlify.toml, `_redirects`, `.htaccess`, firebase.json, web manifest, service worker, CI workflows (`.github/` absent), Husky |

### Environment variables

| Name | Where used | Notes |
|---|---|---|
| `VITE_API_BASE_URL` | `client/src/lib/api.js:1` | Falls back to `http://localhost:3000` |
| `PORT` | `server/index.js:12` | Default 3000 |
| `NODE_ENV` | `server/index.js:243,290` | In `development`, error JSON includes debug details |
| `GROQ_API_KEY` | `server/index.js:84` | Server exits if missing |
| `CORS_ALLOWED_ORIGINS` | `server/index.js:33-36` | Comma-separated. The local and example values list `localhost:5173` and `kumarran-vilas.vercel.app` only, **not** `www.palanikumaranvilas.com`. Render's production value is Unknown. |

No `.env` file containing a secret is committed (`git ls-files`). `client/.env.production` is committed, but it holds only a public URL.

---

## 6. Pages and routes

Routes are defined in `client/src/App.jsx:97-102`.

| File | URL path | Purpose | Main sections | Status | Notes |
|---|---|---|---|---|---|
| `src/pages/HomePage.jsx` | `/` | Landing page with brand, heritage and full catalogue | Navbar, NameBand (giant name), Hero carousel (5 banners), Legacy (3 cards), ProductStage (spotlight carousel), ProductGallery (filterable grid, `#products`), Story (`#story`), Footer (`#contact`), chat launcher, mobile bottom nav | Complete | Store JSON-LD at `HomePage.jsx:13-36,49` |
| `src/pages/ProductPage.jsx` and `components/ProductDetailPage.jsx` | `/product/:id` (1–15) | Product detail and WhatsApp order | Breadcrumb, swipe gallery with thumbnails, name, MRP and pack selector, quantity stepper, "Order on WhatsApp", Call, Share, proof list, About, Specifications, "You May Also Like" | Complete | Invalid id **redirects to `/`** instead of the 404 page (`ProductPage.jsx:21-23`) |
| — | `/product` | — | — | Redirect | Goes to `/#products` (`App.jsx:99`) |
| `src/pages/NotFoundPage.jsx` | `*` | 404 page | Message, Home and "Browse products" buttons | Complete | Sets `robots: noindex`, but the server returns HTTP 200 (SPA rewrite), and the canonical tag stays `/` (observed) |

### E-commerce page checklist

| Page | Status | File / note |
|---|---|---|
| Home | Present | `pages/HomePage.jsx` |
| Category/collection listing | Partial | In-page filter chips on the home grid (`ProductGallery.jsx:8-22`); no category URLs |
| Product listing with filters | Partial | Same grid; 6 filter chips; no sorting, price filter or pagination |
| Product detail | Present | `components/ProductDetailPage.jsx` |
| Search results | Missing | — |
| Cart (page or drawer) | Missing | — |
| Checkout (any step) | Missing | Replaced by a WhatsApp message (`ProductDetailPage.jsx:60-63`) |
| Order confirmation / thank-you | Missing | — |
| Login, Register, Forgot/reset password | Missing | — |
| Account dashboard, Order history, Order detail/tracking, Addresses | Missing | — |
| Wishlist, Compare | Missing | — |
| About | Partial | Legacy and Story sections on the home page (`#legacy`, `#story`) |
| Contact | Partial | Footer `#contact`: phones, email, address, map; no contact form |
| FAQ, Blog | Missing | — |
| Privacy, Terms, Shipping, Returns/refund policies | Missing | No legal pages at all |
| 404 / error | Present | `pages/NotFoundPage.jsx` (soft 404) |
| Maintenance / coming soon | Missing | — |
| Admin pages | Missing | — |

### Navigation

- **Header** (`Navbar.jsx:6-12`): Home `/#home`, Our Legacy `/#legacy`, Our Story `/#story`, Products `/#products`, Contact `/#contact`. All anchors exist (`Hero.jsx:39`, `Legacy.jsx:14`, `Story.jsx:13`, `ProductGallery.jsx:29`, `Footer.jsx:58`).
- **Mobile menu:** the same links in a collapsible menu (`Navbar.jsx:114-148`).
- **Mobile bottom bar** (`MobileNav.jsx`): Home, Products, WhatsApp, Call, Maps.
- **Footer:** About links (anchors), product links to `/product/1,6,8,11,12,13`, 4 phone numbers, email, 3 social profiles plus WhatsApp, Maps link, a "Developed by" link to the developer's portfolio (`Footer.jsx:245-253`), and "Back to top".
- **Breadcrumbs:** on the product page only (`ProductDetailPage.jsx:88-94`); no BreadcrumbList schema.
- **Broken internal links:** none found. Every `/product/N` link targets ids 1–15, which exist, and every hash target exists.
- **Placeholder links** (`#`, `javascript:`): none (grep count 0).
- **External links not verified:** the social profiles (`facebook.com/kumarranvilas`, `instagram.com/kumarranvilas`, `youtube.com/@kumarranvilas`). Whether they exist is Unknown.

---

## 7. Layout, components and reuse

- **Reuse model:** React components. Pages compose shared components. There is no copy-pasted HTML.
- **Repeated per-page layout:** `Navbar`, `Footer`, `AIAssistant` and `MobileNav` are listed again inside each page (`HomePage.jsx:50-63`, `ProductPage.jsx:52-58`, `NotFoundPage.jsx:17,38-39`) instead of in a shared layout route. That is 3 near-identical shells. The 404 page has no chat.
- **Duplicated constants:**
  - WhatsApp and phone numbers are defined separately in `ProductDetailPage.jsx:13-14`, `MobileNav.jsx:4-5` and `Footer.jsx:10,30-35,77`, and also in `HomePage.jsx:28` and `server/knowledge.js:46`.
  - `MAPS_URL` appears twice (`MobileNav.jsx:6`, `Footer.jsx:11`).
  - The `INK` colour constant is redefined in 4 files.
  - Local `rise` and `group` motion variants are redefined in several files.

### Components

| Component | File | Purpose | Props / inputs |
|---|---|---|---|
| App / AppContent | `App.jsx` | Router, splash screen, page curtain, lazy routes | — |
| LoadingPage | `components/LoadingPage.jsx` | Branded splash with progress bar | `progress` (0–100) |
| PageCurtain (uncommitted) | `components/PageCurtain.jsx` | Maroon wipe between routes | — |
| ScrollToTop | `components/ScrollToTop.jsx` | Scroll and hash handling | `ready` |
| Navbar (+ NavLink, Logo) | `components/Navbar.jsx` | Sticky header, mobile menu | — |
| MobileNav | `components/MobileNav.jsx` | Fixed bottom bar below 768px | — |
| NameBand | `components/NameBand.jsx` | Full-width "KUMARRAN VILAS" lettering | — |
| FitText | `components/FitText.jsx` | Sizes text to its container's width | `lines`, `className`, `lineClassName`, `fallback`, `max`, `renderLine` |
| Hero | `components/Hero.jsx` | 5-slide autoplay banner carousel, swipeable | — |
| Legacy (+ FeatureCard, SideCard, Figure, Bar, Proof, HeritagePack, TrademarkSeal) | `components/Legacy.jsx` | Heritage cards | SideCard: `tone, figure, figureNote, title, description, proof, tagline, plate` |
| ProductStage | `components/ProductStage.jsx` | Spotlight carousel of products that have cut-out images | — |
| ProductGallery | `components/ProductGallery.jsx` | Filter chips and product grid | — |
| ProductCard | `components/ProductCard.jsx` | Grid and related-product card | `product` |
| ProductDetailPage | `components/ProductDetailPage.jsx` | Full product view | `product` |
| Story (+ P, Figure, CountUp) | `components/Story.jsx` | Brand story and figures | — |
| Footer (+ FooterHeading) | `components/Footer.jsx` | Contact, links, map | — |
| AIAssistant | `components/AIChat.jsx` | Chat launcher; lazy-loads the panel | — |
| ChatPanel | `components/ChatPanel.jsx` (+ `ChatPanel.css`) | Chat dialog | `onClose` |
| Icons | `components/Icons.jsx` | 28 SVG icon components | SVG props; `IconStatusDot` takes `tone` |
| motion-tokens | `components/motion-tokens.js` | Shared easings and viewport | — |
| useDocumentMeta | `hooks/useDocumentMeta.js` | Sets and restores title, description, canonical, OG/Twitter, robots | `{title, description, path, image, robots}` |
| api | `lib/api.js` | fetch wrapper with timeout and typed errors | — |
| preloadAssets | `lib/preloadAssets.js` | Preloads all images and chunks during the splash | `(pathname, onProgress)` |
| ready | `lib/ready.js` | `SiteReadyContext`: true once the splash lifts | — |

- **Templating approach:** JSX. Markup duplication is low. Styling duplication is high: long arbitrary-value class strings are repeated (for example the WhatsApp button styles in `ProductDetailPage.jsx:270` and `Footer.jsx:71`), and there are no shared Button or Badge components.

---

## 8. Design system and theming

### Colours

Theme tokens are defined in Tailwind v4 `@theme` (`client/src/index.css:4-113`).

| Token group | Values | Role | Actually used? |
|---|---|---|---|
| `--color-maroon-50…900` | `#F7EFED` … `#491C14` (anchor brand colour `#791603`, desaturated) | Brand | 7 class uses (`text-maroon-800/900/600`) |
| `--color-gold-50…900` | `#FBF9EF` … `#4A4012` | Brand gold | 0 uses |
| `--color-amber-*`, `--color-red-*`, `--color-yellow-*` | Overrides of Tailwind's defaults (softened) | Backgrounds, legacy classes | Many (`bg-amber-50`, `text-red-900`, …) |
| `--color-sky-50…950` | `#EFF6FE` … `#16224A`; `sky-600 #1B6FC4` | Commented "primary action colour" | 12 uses (navbar hamburger, nav underline, 404 button, chat status) |
| `--color-accent-400/500/600`, `--color-accent-metal` | `#FFD65C`, `#F7C22E`, `#E0A916`, `#C9A24B` | Accents and hairlines | 3 uses |

**Hard-coded colours in JSX/JS** (counted with `grep`):
- 189 hex values in total. The top ones are `#4a1610` (brand ink) ×74, `#8a6a52` (muted text) ×20, `#fbf7ee` (paper) ×18, `#c9a24b` (gold hairline) ×14, `#1f8f4e` and `#187a42` (WhatsApp green), and `#742d20` (chat maroon).
- 28 `rgb/rgba()` literals.
- `ChatPanel.css` and `LoadingPage.jsx:12-17` have their own palettes.
- The 15 per-product `tint` colours live in data.

**The palette actually in use** is maroon ink `#4a1610`, paper `#fbf7ee`/`#f1e5ca`, gold `#c9a24b`, WhatsApp green `#1f8f4e` and royal blue `sky-600` (used in a few places). The tokens no longer describe the real design.

### Typography

| Item | Value |
|---|---|
| Body | Plus Jakarta Sans, variable weights 300–800, Google Fonts, `display=swap` (`index.html:46`) |
| Display / headings | `"Clarkson", "Helvetica Neue", Helvetica, Arial` (`index.css:7`). **Clarkson is never loaded**: there is no `@font-face` and no font file. Headless Chrome reported only "Plus Jakarta Sans" as loaded, so headings render in Helvetica Neue or Arial. Whether Clarkson is licensed is Unknown. |
| Scale | `.t-eyebrow` 0.75rem; `.t-h1` 1.875→2.5rem; `.t-h2` 1.75→2.125rem; `.t-h3` 1.125→1.25rem; `.t-body` 0.9375→1rem; `.t-small` 0.8125rem; the step-up is at ≥768px (`index.css:150-190`). In practice most headings use ad-hoc `clamp()` or arbitrary sizes, for example `text-[clamp(3rem,10vw,6.5rem)]` (`Story.jsx:25`). |
| Line heights | 1.15–1.65 in the scale; many ad-hoc `leading-[0.82]`… values |

### Layout, spacing and motion

- **Spacing:** Tailwind default spacing. Containers are mostly `max-w-7xl` (1280px), and the product grid uses `max-w-6xl` (1152px).
- **Grid:** CSS grid with 12 columns on desktop sections. The product grid has 2, 3 or 4 columns (`ProductGallery.jsx:82`).
- **Breakpoints:** Tailwind defaults (sm 640, md 768, lg 1024, xl 1280, 2xl 1536) plus a custom `3xl` at 120rem (1920px), which is unused.
- **Border radius:** tokens are overridden to sharp values (`--radius-md` .25rem … `--radius-3xl` .75rem, `index.css:105-109`), but most components use arbitrary `rounded-[3px]` or `rounded-[4px]`.
- **Shadows:** mostly arbitrary, for example `shadow-[0_1px_0_rgba(74,22,16,0.05),0_14px_34px_-22px_rgba(74,22,16,0.4)]`.
- **Animation:**
  - `motion` 12 (LazyMotion with `domMax`, loaded as a separate chunk) with easing tokens in `motion-tokens.js`.
  - Scroll-reveal on almost every block, letter-by-letter name reveal, odometer digits, spotlight flicker, a page curtain, and CSS keyframes in `LoadingPage.jsx:143-177`.
  - Reduced motion is respected through `MotionConfig reducedMotion="user"` (`App.jsx:119`) and a CSS `prefers-reduced-motion` block (`index.css:137-144`).

### UI elements

| Element | Variants found | Consistency |
|---|---|---|
| Buttons | `.btn-sky` (blue, 404 page only); WhatsApp green solid; outlined maroon ring; chat maroon gradient; icon buttons | Inconsistent: no Button component; blue vs maroon vs green primaries |
| Inputs | Chat text input only | — |
| Badges | "Premium" (on featured products) in the card and detail versions, styled differently | Mostly consistent |
| Cards | ProductCard (tinted plate), Legacy cards, Story figure tiles | Consistent within the new design |

- **Icons:** custom `Icons.jsx` (24×24 stroke SVGs) plus `lucide-react` 0.511.0 (chat only), inline SVG in the Hero, and emoji in the chat (🛕 👑).

### Theme support and re-theming

- **Dark mode / theme switcher:** Not present.
- **Can it be re-themed from one file?** No. Changing the primary colour means editing `index.css` and roughly 12 component files that hard-code `#4a1610` and its relatives (Legacy, Story, Footer, ProductCard, ProductDetailPage, ProductGallery, PageCurtain, ProductStage, ChatPanel.css, LoadingPage, AIChat, NotFoundPage) **[inferred from grep counts]**.

### CSS health

| Metric | Value |
|---|---|
| Methodology | Utility-first (Tailwind); no BEM |
| Built CSS size | `index-*.css` 60.99 KB (11.58 KB gzip) plus `ChatPanel-*.css` 1.19 KB |
| `!important` | 3 (reduced-motion block only) |
| Inline `style={{…}}` | 46 occurrences in JSX |
| Arbitrary Tailwind values (`x-[…]`) | 377 |
| Unused rules / tokens | See §3 |
| Specificity problems | None observed (utility classes) |

### Brand assets

| Asset | Details |
|---|---|
| Logo | `images/logo_foot.webp` 400×143 with transparency. Only a WebP raster exists; there is no SVG or vector logo. |
| Favicon | `images/favicon-32.png` 32×32 and `images/apple-touch-icon.png` 180×180, both generated from `om_symbol` by the optimize script. No `.ico`, no 192/512 icons, no manifest. |
| Open Graph image | `images/og-image.jpg` 1200×630, generated from banner1 |

---

## 9. Data, and how dynamic the site is

### Where data lives

| Data | Location | Format |
|---|---|---|
| Products (15) | `client/src/data/products.js:54-310` | JS array, imported synchronously |
| Category copy and specs (5) | `client/src/data/products.js:4-52` (`categoryContent`) | JS object |
| Filter chips (6) | `client/src/components/ProductGallery.jsx:8-15` | JS array |
| Hero banners (5) | Fixed filenames `banner1..5` (`Hero.jsx:6-9`) | Convention |
| Legacy and Story copy, figures | Hard-coded JSX (`Legacy.jsx:62-89,190-206`, `Story.jsx:39-102`) | Markup |
| Store contact info | `Footer.jsx`, `MobileNav.jsx`, `ProductDetailPage.jsx`, `HomePage.jsx:13-36` | Constants |
| Chat knowledge base (7 docs, including the MRP list) | `server/knowledge.js:5-69` | JS array on the server |
| localStorage / sessionStorage / IndexedDB / cookies | Not present (grep found 0) | — |
| External API or CMS | Not present (chat LLM only) | — |

### Sample product, exactly as stored

From `client/src/data/products.js:55-73`, working tree:

```js
  {
    id: 1,
    name: 'SPECIAL QUALITY JAVVATHU SCENTED VIBOOTHI',
    category: 'viboothi',
    subcategory: 'Incense & Viboothi',
    images: [
      '/images/specialvibuthi/01.webp',
      '/images/specialvibuthi/03.webp',
      '/images/specialvibuthi/04.webp',
      '/images/specialvibuthi/05.webp',
    ],
    featured: true,
    tint: '#f0e7cc', // soft plate colour taken from the product photo
    stage: '/images/specialvibuthi/01.webp', // cut-out for the spotlight stage
    mrp: [
      { size: '1 kg', price: 300 },
      { size: '500 g', price: 150 },
    ],
  },
```

#### Product fields

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | integer | yes | 1–15; used in the URL |
| `name` | string | yes | Stored in UPPERCASE except id 13; shown through `titleCase()` |
| `category` | enum `viboothi\|sandal\|dhoop\|packaging\|other` | yes | Drives filters, related products and category copy |
| `subcategory` | string | yes | Display label. Values: "Incense & Viboothi", "Cup & Dhoops", "Packaging", "Special Products". "Cup & Dhoops" is applied to sandal products. |
| `images` | string[] | yes | 1–6 paths |
| `featured` | boolean | yes | Shows the "Premium" badge and feeds the "Trending" filter |
| `tint` | hex string | no (all 15 have one, uncommitted) | Card background |
| `stage` | string | no (8 of 15) | Cut-out image for the spotlight stage and card |
| `mrp` | `{size: string\|null, price: integer}[]` | no (12 of 15) | Price in whole rupees. Missing for ids 5, 10 and 13, which show "Price on request". |
| `description` | string | no (ids 12, 13) | Overrides the category copy |

#### Other entities

- **Category content:** `categoryContent[key] = { description: string, specs: Record<string,string> }`. For example `viboothi.specs = {Material, Texture, Usage, Storage}` (`products.js:5-14`).
- **Filter chip:** `{ id: 'all'|'new'|'trending'|'viboothi'|'sandal'|'dhoop', name: string, thumb: string }` (`ProductGallery.jsx:8-15`).
- **Knowledge document (server):** `{ id: string, title: string, keywords: string[], content: string }` (`server/knowledge.js:6-12`).
- **Chat message (client state):** `{ id: number, sender: 'user'|'ai', text: string, isError?: boolean }` (`ChatPanel.jsx:84,90,94`).
- **Banners, reviews, users, orders, coupons, testimonials, blog posts:** Not present.

#### Counts

- 15 products.
- 5 data categories and 6 filter chips (2 of them synthetic: "New Products" and "Trending").
- Images per product: 1–6 (total 64 across `images`, plus 8 `stage` cut-outs).
- Variants: pack sizes only, 1–4 per product, 25 MRP entries in total.

#### Product model features

| Feature | Present? |
|---|---|
| Variants | Pack size and price only (`mrp[]`); no colour or other options |
| SKU | Not present |
| Stock / inventory | Not present |
| Price fields | MRP only; no sale price, discount % or wholesale price |
| Tax | Not present (MRP in India is tax-inclusive **[inferred]**) |
| Ratings and reviews | Not present |
| Related products | Same category, first 4 (`products.js:333-338`) |
| Tags | Not present |
| Brand | Hard-coded "Palani Kumarran Vilas" in JSON-LD |
| Weight / dimensions for shipping | Not present (the size string is free text) |

### Network calls

| Call | URL | Method | Purpose | Response handling | Errors |
|---|---|---|---|---|---|
| `checkHealth()` | `${VITE_API_BASE_URL}/` | GET | Wakes the server and sets the online/offline dot when the chat opens | Sets status to `connected` | Catch sets status to `error`; 60s timeout (`api.js:3,41-43`; `ChatPanel.jsx:44-52`) |
| `sendChatMessage()` | `${VITE_API_BASE_URL}/chat` | POST JSON `{message}` | Asks Rani | Appends `data.reply` as an AI bubble | `ApiError` carries `status` ('network', 'timeout' or HTTP code); `friendlyError()` maps it to a friendly bubble; 30s timeout (`api.js:45-54`; `ChatPanel.jsx:15-28,88-98`) |
| Server → Groq | Groq chat completions, model `openai/gpt-oss-20b` | SDK | LLM answer | Strips markdown and returns `{reply, timestamp}` | Maps 401→503, 429→429, timeout→504, 400→400, otherwise 500 (`server/index.js:183-250`) |
| Image preloads | `/images/*` | GET | Splash preload | — | Errors ignored (`preloadAssets.js:52-63`) |

### Feature dynamism

| Feature | Rating | Current behaviour |
|---|---|---|
| Search | — | Not present |
| Filtering | Client-side | 6 chips. "New" means the first 4 products in array order (`ProductGallery.jsx:19`). "Trending" means `featured`. `packaging` and `other` products (ids 4, 12, 13) appear only under "Show All". |
| Sorting | — | Not present |
| Pagination | — | Not present (all 15 shown) |
| Quick view | — | Not present |
| Image gallery / zoom | Client-side | Scroll-snap swipe track, arrows, thumbnails; no zoom |
| Variant selection | Client-side | Pack-size buttons change the displayed MRP (`ProductDetailPage.jsx:215-240`) |
| Add to cart | — | Not present; replaced by "Order on WhatsApp" |
| Cart quantity update / remove | — | Not present. The quantity stepper (1–999) on the product page only changes the WhatsApp message. |
| Cart totals, tax, shipping, discounts, coupons | — | Not present. `total = pack.price * qty` is shown and sent in the WhatsApp text (`ProductDetailPage.jsx:46,60-62`). |
| Mini-cart / cart badge | — | Not present |
| Wishlist, Compare, Recently viewed | — | Not present |
| Login / register / logout, account pages | — | Not present |
| Checkout form, address handling | — | Not present |
| Payment | — | Not present (`Permissions-Policy: payment=()` in `vercel.json:28`) |
| Order placement | Static (external) | A `wa.me/919443060703?text=…` link with the pre-filled order (`ProductDetailPage.jsx:60-63`) |
| Order tracking | — | Not present |
| Contact form | — | Not present (contact by tel, mailto, WhatsApp and map links) |
| Newsletter signup | — | Not present |
| Review submission | — | Not present |
| Currency / language switching | — | Not present |
| Share | Client-side | `navigator.share`, falling back to copying the link (`ProductDetailPage.jsx:65-82`) |
| AI chat | **Server-backed** | Express plus Groq. Single-turn: only the latest message is sent, so there is no conversation memory. Messages are lost when the chat closes. |

### Cart

Not present. The nearest equivalent is the product page's local React state `{packIndex, qty}`.
- Total: `pack.price * qty`, an integer in rupees with no rounding needed.
- Formatting: `₹` plus `toLocaleString('en-IN')` (`products.js:321-323`).
- Nothing persists. Reloading the page or navigating away resets it to pack 0 and quantity 1.

### Forms

| Page | Fields | Validation | Submits to | User sees afterwards |
|---|---|---|---|---|
| Any page with chat (Home, Product) | `chat-input` (text, `maxLength` 1000) | JS: trimmed, non-empty; send disabled while loading. Server checks type, empty and length ≤1000, and limits body size to 16 KB. | JS handler → `POST /chat` | User bubble, then a "Rani is crafting a response…" indicator, then a reply or a friendly error bubble |

There are no other forms. The pack and quantity controls are buttons, not a `<form>`.

### Auth, state and third parties

- **Auth:** none. There is no login logic, no credentials, and no tokens or sessions. The chat endpoint is unauthenticated and protected only by CORS and a rate limit of 10 requests per minute per IP.
- **State management:** React local state plus one context (`SiteReadyContext`, `lib/ready.js`). No store library and no globals, apart from the module-level `nextId` counter in `ChatPanel.jsx:30`.

| Third-party service | Status |
|---|---|
| Groq LLM API | Wired up (server) |
| Google Fonts | Wired up |
| Google Maps embed (`maps?q=…&output=embed`) and a maps short link | Wired up |
| WhatsApp (`wa.me`) | Wired up as links |
| Social links | Links only; whether the profiles exist is Unknown |
| Analytics, tag manager, pixels, chat widgets, payment SDKs, Firebase/Supabase, email services | Not present |

---

## 10. JavaScript architecture and code quality

- **Module system:** ES modules bundled by Vite.
  - `ProductPage`, `NotFoundPage`, `ChatPanel` and the motion feature bundle are code-split with `lazy()` or dynamic `import()` (`App.jsx:14-17`, `AIChat.jsx:6-7`).
  - The splash prefetches the `ProductPage` and `ChatPanel` chunks (`preloadAssets.js:73-74`).
  - There are no load-order globals.
- **Organisation:** one component per feature or section. Data and helpers are in `data/products.js`.

### JS files

Lines are counted with `wc -l`.

| File | Lines | Responsibility |
|---|---|---|
| `App.jsx` | 127 | Router, splash timing, curtain transitions |
| `components/ProductDetailPage.jsx` | 388 | Product page UI and WhatsApp order text |
| `components/Legacy.jsx` | 285 | Heritage section |
| `components/Footer.jsx` | 273 | Footer |
| `components/ChatPanel.jsx` | 250 | Chat dialog |
| `components/LoadingPage.jsx` | 181 | Splash |
| `components/Navbar.jsx` | 166 | Header |
| `components/ProductStage.jsx` | 160 | Spotlight carousel |
| `components/Story.jsx` | 157 | Story section |
| `components/Icons.jsx` | 138 | Icons |
| `components/Hero.jsx` | 131 | Banner carousel |
| `components/ProductGallery.jsx` | 105 | Grid and filters |
| `lib/preloadAssets.js` | 94 | Asset preloader |
| `hooks/useDocumentMeta.js` | 90 | SEO meta |
| `components/ProductCard.jsx` | 68 | Card |
| `components/ScrollToTop.jsx` | 68 | Scroll handling |
| `pages/HomePage.jsx` | 68 | Home composition and JSON-LD |
| `components/MobileNav.jsx` | 65 | Bottom bar |
| `pages/ProductPage.jsx` | 63 | Product route and JSON-LD |
| `components/NameBand.jsx` | 60 | Name lettering |
| `components/PageCurtain.jsx` | 56 | Route curtain (uncommitted) |
| `lib/api.js` | 54 | HTTP client |
| `components/FitText.jsx` | 51 | Text fitting |
| `components/AIChat.jsx` | 50 | Chat launcher |
| `pages/NotFoundPage.jsx` | 44 | 404 page |
| `data/products.js` | 342 | Catalogue and helpers |
| `components/motion-tokens.js` | 18 | Easings |
| `main.jsx` | 10 | Mount |
| `lib/ready.js` | 6 | Context |
| `lib/motionFeatures.js` | 3 | Lazy motion features |
| `server/index.js` | 302 | API |
| `server/knowledge.js` | 70 | Knowledge base |
| `server/retrieval.js` | 52 | Unused keyword retriever |

### Patterns

- Idiomatic React: no direct DOM manipulation, except in `useDocumentMeta` (head tags), `FitText` (sets `fontSize`), and the chat's body scroll lock.
- `IntersectionObserver` in ProductStage, `ResizeObserver` in FitText, `visualViewport` in the chat.
- No `innerHTML`, `dangerouslySetInnerHTML` or `eval` (grep found 0).
- JSON-LD is rendered as `<script>` children with `JSON.stringify` of static data.
- Async code uses `async/await` with `AbortController` timeouts.
- Global variables: none.

### Console output

There are 0 `console.*` calls in client source. In headless Chrome on `/`, `/product/1`, `/product/13`, `/product/99` and `/does-not-exist`, at both 1440px and 375px, there were **no console errors, warnings, exceptions, failed requests or HTTP 4xx/5xx responses**. The chat was not exercised. The server logs heavily with emoji to stdout.

### TODO, dead code and comments

- TODO / FIXME / HACK / XXX: **none** in client or server source.
- Large commented-out blocks: none. Comments are explanatory and generally good.
- Dead code: `server/retrieval.js`, 8 unused icons, 2 unused motion-token exports, unused CSS classes and tokens, `react.svg`, and the "spinning82341" keyframe naming copied from a snippet (`LoadingPage.jsx:149`).

### Code-quality grade: **B**

Strengths:
- Clean, small components.
- Thoughtful comments.
- Lint passes with 0 problems.
- Accessible patterns (ARIA, focus trap, reduced motion).
- Code splitting.
- A typed error wrapper for the API.

Weaknesses:
- No tests and no TypeScript.
- Heavy duplication of constants and styles; 377 arbitrary values and 189 hard-coded hex colours.
- No shared layout route or Button component.
- A splash and preloader that fight performance.
- Leftover dead code.
- The newest work is uncommitted.

---

## 11. Responsiveness and browser compatibility

- **Approach:** mobile-first. Base classes apply to phones, and `sm:`, `md:` and `lg:` add layout above them.

| Area | Behaviour on small screens |
|---|---|
| Header | Below 768px: logo plus hamburger with a collapsible menu. A fixed bottom `MobileNav` is shown, and the footer has `pb-24` to clear it (`Footer.jsx:239`). |
| Product grid | 2 columns on phones, 3 at ≥768px, 4 at ≥1024px |
| Product page | Single column; gallery is a swipe track, and arrows are hidden below `md`; related products become a horizontal scroll row. At ≥1024px it is 7/5 columns with a sticky gallery. |
| Spotlight stage | 4:3 crop scaled 1.6× on phones |
| Chat | Full screen below 768px; follows the on-screen keyboard through `visualViewport` |
| Name band | Two lines below 1024px |
| Cart, checkout | Not present |

- **Measured:** no horizontal overflow at 375px or 1440px on any of the 5 URLs (`scrollWidth` equals the viewport width).
- **Not done:** no visual review, because no screenshots were taken. "Which layouts clearly break" is therefore Unknown from a visual standpoint; nothing breaks in code.
- **Browserslist:** none. Vite 6's default build target applies (modern ES modules).
- **Tailwind v4 browser floor:** Safari 16.4+, Chrome 111+, Firefox 128+ **[inferred, from Tailwind v4's documented browser support; not tested here]**. Older iOS Safari would mis-render.
- **Other modern features used:** `100dvh`, `clip-path` animation, `env(safe-area-inset-*)`, `navigator.share`, `ResizeObserver`, `visualViewport`, `fetchPriority`.
- **Polyfills:** none. Autoprefixing is handled internally by Tailwind v4 (Lightning CSS) **[inferred]**.

---

## 12. Accessibility

| Check | Finding |
|---|---|
| `lang` | `en` (`index.html:2`) |
| Landmarks | `nav` (Main, Quick navigation, Breadcrumb), `main`, `footer`, `section` with `aria-labelledby` in several places |
| `<h1>` | One per page (observed). On Home it is visually hidden (`sr-only`, `Hero.jsx:40`). |
| Heading order | Home: h1 → h2 Legacy → h3 cards → h2 stage (sr-only) → h2 products → h3 card titles → h2 Our Story → h3 → footer h2s. Logical. |
| Images missing `alt` | 0 (observed on all pages). Decorative images use `alt=""`. |
| Weak alt text | Hero banners use `alt="Palani Kumarran Vilas — banner N"` (`Hero.jsx:56`). If the banners contain text, that text is lost. |
| Inputs without labels | None (chat has an `sr-only` label, `ChatPanel.jsx:223`) |
| Clickable non-buttons | The spotlight product `<img onClick>` (`ProductStage.jsx:127`) is mouse-only, but an `sr-only` focusable link provides the same action (`ProductStage.jsx:153-155`) |
| ARIA | Generally correct: `aria-pressed` on filters and packs, `aria-expanded`/`aria-controls` on the hamburger, `role="dialog" aria-modal` plus a focus trap and Esc on the chat, `aria-live` on the product count, quantity and messages, `role=progressbar` on the splash. `aria-roledescription="carousel"` is used without slide-role semantics (minor). |
| Hidden content while loading | The site is `aria-hidden` behind the splash for 3–12s (`App.jsx:82`) |
| Keyboard | Menus, filters and chat are keyboard-operable with visible `focus-visible` rings on most controls. `ProductCard` removes the outline (`focus:outline-none`) but shows a ring on the plate (`ProductCard.jsx` group-focus-visible). |
| Autoplay | Hero autoplays every 6s and the stage every 3.6s, with **no pause or stop control** (WCAG 2.2.2). Both stop when reduced motion is set; the stage also stops when off screen. |
| Contrast (computed) | Muted `#8a6a52` on `#fbf7ee` = 4.61:1 (passes). **White on WhatsApp green `#1f8f4e` = 4.12:1 for 16px bold text: fails AA** (`ProductDetailPage.jsx:270`, `Footer.jsx:71`). Footer gold tagline `#9a6b1c` on `#f0e3c6` = 3.67:1 (passes only as large text, which it is). Stone-500 on white in MobileNav = 4.80:1 (passes). |

---

## 13. SEO and metadata

| Page | `<title>` | Meta description | Canonical | OG/Twitter | JSON-LD |
|---|---|---|---|---|---|
| `/` | Yes | Yes | `https://www.palanikumaranvilas.com/` | Yes (from index.html, OG image 1200×630) | `Store` with address, phones, email, socials (`HomePage.jsx:13-36`) |
| `/product/:id` | Yes, product name (UPPERCASE) | Yes (category copy) | Yes, per product | og:title, og:description, og:url and og:image updated by JS | `Product` with `brand` and one `Offer` per pack (`price`, `priceCurrency: INR`; no `availability`) (`ProductPage.jsx:25-46`) |
| 404 | Yes | Inherits the home description | **Stays `/`** (observed) | Inherits home | none; `robots=noindex` set by JS |

- **All metadata except index.html's defaults is set client-side.** Crawlers that do not run JavaScript see the home-page title, description and canonical for every URL. There is no prerendering.
- **Structured data:** Store, Product and Offer are present. BreadcrumbList is Not present; Organization is covered by Store.
- **robots.txt:** present. **sitemap.xml:** present, 16 URLs, static, no `lastmod`.
- **Favicon:** 32px PNG plus apple-touch icon. **Web manifest:** Not present.
- **URLs:** clean (`/product/3`), with no `.html`. Slugs are not used (numeric ids only).
- **Soft 404s:** unknown paths return HTTP 200 (SPA rewrite), and `/product/99` client-redirects to `/`.

---

## 14. Performance and assets

### Images

- 86 files, 3.5 MB: 83 WebP, 2 PNG (favicons), 1 JPG (OG image). None are over 300 KB.

10 largest files:

| Size | File |
|---|---|
| 291 KB | `banner1.webp` (1920×900) |
| 178 KB | `og-image.jpg` |
| 177 KB | `banner4.webp` |
| 160 KB | `banner2.webp` |
| 159 KB | `Crowd.webp` (**never displayed**) |
| 146 KB | `banner3.webp` |
| 143 KB | `stagebg.webp` |
| 141 KB | `banner5.webp` |
| 85 KB | `banner1-960.webp` |
| 60 KB | `Old_shop.webp` (**never displayed**) |

| Topic | Finding |
|---|---|
| Lazy loading | `loading="lazy"` on cards, gallery images after the first, and the Legacy, Footer and Stage images |
| Responsive images | `srcset` only on hero banners (960w and 1920w). Product images are single-size (resized to ≤900px edge by the optimize script). |
| Width/height attributes | Set on the logo, banners, founder, 85-years and stage images. Not set on product card and gallery images, which sit in aspect-ratio boxes so no layout shift **[inferred]**. |
| External image hosts | None. All images are self-hosted. |
| Real or placeholder | Real product photography and real heritage photos (founder portrait, old shop) per code comments (`products.js:1-2`, `Legacy.jsx:5-8`). Licence and ownership of the photos and banners is Unknown. |
| **Preloader** | During the splash, `preloadSiteAssets` downloads **every image on the site** plus 2 JS chunks before revealing the page (`App.jsx:40-49`; `preloadAssets.js:30-50`). Measured first-visit transfer on `/`: **≈3.0 MB / 89 requests at 1440px, ≈2.4 MB at 375px**. A cold load of a product page downloads the same set in a different order **[inferred]**. |

### Fonts

- 1 Google Fonts family (variable). `display=swap`, with `preconnect` to both Google hosts (`index.html:44-46`).
- The display font (Clarkson) is not loaded at all.

### JS, CSS and blocking

- The Google Fonts stylesheet is render-blocking in `<head>`. The app script is `type="module"`, so it is deferred.
- An inline script preloads hero banner 1 on `/` only (`index.html:31-42`).

Build output (`npm run build`, minified by Vite):

| Asset | Size | Gzip |
|---|---|---|
| `index-*.js` | 382.28 KB | 123.75 KB |
| `motionFeatures-*.js` | 57.07 KB | 17.73 KB |
| `ProductPage-*.js` | 14.37 KB | 4.70 KB |
| `ChatPanel-*.js` | 11.25 KB | 4.28 KB |
| `NotFoundPage-*.js` | 1.26 KB | 0.64 KB |
| CSS | 60.99 KB + 1.19 KB | — |
| `dist/` total | 4.0 MB (3.5 MB of it images) | — |

### Perceived load

- The **splash is shown for a minimum of 3,000ms** on every full load (up to 12,000ms), plus an 800ms slide-out (`App.jsx:19-21`), even when assets are cached. This sets a floor of about 3.8s before content is usable, which hurts LCP and bounce rate **[inferred]**.
- **Estimated page weight:** home page ≈3.0 MB on first visit (measured). Product page: same, because of the preloader. Without the preloader it would be roughly the JS/CSS (~200 KB gzip) plus that page's own images **[inferred]**.

### Caching and PWA

- Vercel cache headers are set (`vercel.json:9-20`).
- Service worker / PWA: Not present.

---

## 15. Build, run and deploy

### Commands

```bash
# client
cd client
npm ci                 # not run (deps already installed; npm ls clean)
npm run dev            # Vite dev server, default port 5173, exposed on LAN (host: true)
npm run build          # → client/dist
npm run preview        # serves dist (default 4173; I used --port 4317)
npm run lint
npm run optimize-images   # converts PNG/JPG in public/images to WebP and DELETES the originals

# server
cd server
npm ci
cp .env.example .env   # then fill GROQ_API_KEY and CORS_ALLOWED_ORIGINS
npm start              # node index.js, port 3000 by default
```

### Results when run

- `npm run lint`: completed with no output (0 errors, 0 warnings).
- `npm run build`: succeeded in 21.55s with 2,073 modules and no warnings. Output is listed in §14.
- `vite preview` plus headless Chrome: all pages rendered, with no console errors.
- The server was not started (it needs the secret key and spends money per call).

### Deployment

| Item | Value | Evidence |
|---|---|---|
| Client host | Vercel (`client/vercel.json`); preview domain `kumarran-vilas.vercel.app` | CORS list in `server/.env.example` |
| Server host | Render: `kumarran-vilas.onrender.com`. Probably the free tier, since a comment says "sleeping free-tier server can take ~a minute to wake" **[inferred]**. | `client/.env.production`, `client/src/lib/api.js:3` |
| Domain | `www.palanikumaranvilas.com` is used for canonical, sitemap and OG. Whether it points to this Vercel deployment is Unknown. `server/knowledge.js:2-3` mentions "its live website (palanikumaranvilas.com)". | `useDocumentMeta.js:3` |
| CI/CD | Not present (no `.github/`) | — |
| How changes go live | Probably Vercel's and Render's Git integrations deploying on push to GitHub `main` **[inferred]**. The latest local commit is not pushed, and no upstream is set. | git |

---

## 16. Testing and tooling

| Tool | Status |
|---|---|
| Tests | Not present (no framework, 0 tests) |
| Linting | ESLint 9 flat config; passes cleanly |
| Formatting | Not present (no Prettier). Line endings are mixed: git warns "LF will be replaced by CRLF". |
| Type-checking | Not present (JS only; `@types/*` installed but unused) |
| Pre-commit hooks | Not present |
| Server lint and tests | Not present |

---

## 17. Security

### Secrets

| Item | Finding |
|---|---|
| `server/.env:3` | Groq API key (`GROQ_API_KEY`). Untracked and git-ignored. OK as a local secret. |
| **Git history** | A Groq API key was hard-coded in `server/index.js` in commits from `04eaf66` (2025-06-01) through `78fcd26` (2025-06-02), then replaced by `process.env` in `0cec5a6` (2025-07-14). `git filter-repo` ran on 2026-08-22 and replaced the value with `***REMOVED-GROQ-KEY***` in the local history. `origin/main` points at a rewritten hash, suggesting the rewritten history was pushed **[inferred]**. Whether old commits remain reachable on GitHub, and whether the key was **rotated**, is Unknown. **Treat the original key as leaked.** |
| `server/.env.example` | Placeholder values only (shape check: `your_…_here`-style) |
| `client/.env.production` (tracked) | Public API base URL only; not a secret |
| Other | No other key, token or password patterns found in history (scanned for `sk-`, `gsk_`, `AIza`, `hf_`, `ghp_`, Bearer, Stripe and Razorpay key prefixes) |
| Published business data | The page shows a GSTIN and trade-mark number (`Legacy.jsx:86`), phones and email. Intentional business information. |

### Other checks

- **`.gitignore`:** covers `.env*`, `node_modules` and `dist`. However, `server/node_modules` and a 28 MB binary are still in early history.
- **Third-party scripts:** none, so there is nothing that needs SRI. The Google Fonts CSS and the Maps iframe come from Google.
- **CSP:** none is set (`vercel.json` headers).
- **Mixed content:** none in production. `http://localhost:3000` is only the dev fallback (`api.js:1`).
- **XSS:**
  - No `innerHTML` or `eval`.
  - LLM replies are rendered as React text, so they are escaped.
  - The only URL parameter, `id`, is validated with `/^[1-9]\d*$/` (`products.js:328`).
  - `encodeURIComponent` is used for the WhatsApp text.
- **Prices computed in the browser:** totals exist only inside a WhatsApp message that a human reads, so there is no payment trust issue today. Any future checkout must recompute prices on the server.

### Server

- CORS allow-list. Note that requests with no `Origin` header are allowed (`server/index.js:43`), so curl or bots can call `/chat`, limited only by the rate limit.
- `express-rate-limit` at 10 requests/min/IP (`server/index.js:57-63`). It sits behind `trust proxy: 1` and the vulnerable `proxy-addr`.
- 16 KB body cap; 1,000-character messages; nosniff headers.
- Prompt injection can steer the bot. The impact is limited to off-brand replies, but each call costs money.

---

## 18. Compatibility and upgrade health

**Fit:** React 19, react-router 7, Vite 6, Tailwind 4 and motion 12 are mutually compatible. Express 5 works with express-rate-limit 7. The server needs Node ≥18; this machine has Node 24. There are no conflicts, and no old pinned version is holding others back. `groq-sdk` 0.4.0 is very old; passing `reasoning_effort` through it works only if the SDK forwards unknown parameters, which is Unknown (not tested).

| Upgrade | Difficulty | What could break |
|---|---|---|
| react / react-dom 19.1 → 19.3 | Easy | Nothing expected |
| react-router-dom 7.18.2 → 7.18.7 | Easy | Patch release (fixes audit findings) |
| tailwindcss 4.1 → 4.3 | Easy | Minor utility changes **[inferred]** |
| vite 6 → 8 and plugin-react 4 → 6 | Moderate | Node version requirements, plugin APIs, config changes |
| motion 12 → 14 | Moderate | API changes in two majors; heavy usage in ~15 files |
| lucide-react 0.511 → 1.x | Easy–moderate | Icon renames; only 6 icons used |
| eslint 9 → 10 and plugins | Moderate | Rule and config changes |
| groq-sdk 0.4 → 1.6 | Moderate | Client construction and error classes (`APIConnectionTimeoutError` name check at `server/index.js:232`) |
| express-rate-limit 7 → 8, dotenv 17 → 18 | Easy–moderate | Option names, log output |

**Lock-in:**
- `vercel.json` uses Vercel's legacy `builds` key.
- Render hosts the API.
- Groq is the LLM provider, with model names that change often (see the comment at `server/index.js:65-66`).
- Google Maps and Google Fonts, and WhatsApp as the ordering channel.
- No paid template or library.

---

## 19. Backend readiness

**Separation of data from markup:** partial.
- Products and category copy are in one data module with helper functions (`getProductById`, `getRelatedProducts`, `getLowestMrp`, `getProductContent`). That is a natural seam to put an API behind.
- However, the data is imported **synchronously** by 6 modules, so the UI has no loading or error states for data.
- Content (story, legacy, contact, banners) is baked into JSX.
- An API layer exists (`lib/api.js`: `request()` with timeout and `ApiError`), but only chat uses it.

### Hard-coded data to replace

| File:line | Data |
|---|---|
| `client/src/data/products.js:4-52` | Category descriptions and specs |
| `client/src/data/products.js:54-310` | Product catalogue |
| `client/src/data/products.js:314-342` | Lookup helpers (would become API calls or selectors) |
| `client/src/components/ProductGallery.jsx:3,8-22` | Filter definitions and filtering logic |
| `client/src/components/ProductStage.jsx:4,11` | Staged products |
| `client/src/components/ProductCard.jsx:3` | Price helpers |
| `client/src/components/ProductDetailPage.jsx:8,13-23,35-37` | Contact numbers, proof points, related products |
| `client/src/pages/ProductPage.jsx:7,12` | `getProductById` |
| `client/src/pages/HomePage.jsx:13-36` | Store JSON-LD (address, phones, socials) |
| `client/src/components/Footer.jsx:10-42,176-201` | Links, phones, socials, address, map |
| `client/src/components/MobileNav.jsx:4-6` | Contact constants |
| `client/src/components/Hero.jsx:6-9` | Banners (fixed count and filenames) |
| `client/src/components/Legacy.jsx:62-89,190-206` and `Story.jsx:39-102` | Heritage copy and figures |
| `client/src/lib/preloadAssets.js:1,5-20,33,46-47` | Image list derived from static data (needs a rethink if data becomes remote) |
| `client/src/hooks/useDocumentMeta.js:3` | `SITE_URL` |
| `client/public/sitemap.xml:3-17` | Static product URLs |
| `server/knowledge.js:5-69` | Chat knowledge, including a **duplicate MRP list** (`49-69`) |

### Entities implied by the current UI

| Entity | Fields used today |
|---|---|
| Product | `id`, `name`, `category`, `subcategory`, `images[]`, `featured`, `tint`, `stage?`, `description?`, `packs[]` (currently `mrp`) |
| Pack (variant) | `size` (string or null), `price` (int INR, MRP) |
| Category | `key`, `name` (filter label), `thumb`, `description`, `specs{label:value}` |
| StoreInfo | name, founding year, address, factory address, phones[], whatsapp, email, maps URL, socials[], trade-mark no., GSTIN |
| Banner | image, 960w image, alt, order |
| ContentBlock | Legacy and Story text, figures |
| KnowledgeDoc | `id`, `title`, `keywords[]`, `content` (could be generated from Product and StoreInfo) |
| ChatMessage | `sender`, `text`, timestamp (not stored today) |
| Enquiry / Order (implied by the WhatsApp text) | product, pack, qty, total at MRP; currently never stored |

Only needed if real e-commerce is chosen: Cart, CartItem, Order, OrderItem, Customer/User, Address, Payment, Shipment, Coupon, Review, Stock/SKU. Nothing in the UI uses these yet.

### API endpoints

| Method | Path | Purpose | Basis |
|---|---|---|---|
| GET | `/` | Health / wake | Exists |
| POST | `/chat` | Rani chat | Exists |
| GET | `/products?category=&featured=` | Grid, filters, stage | Needed by the current UI |
| GET | `/products/:id` | Product page, related products | Needed by the current UI |
| GET | `/categories` | Filter chips and category copy | Needed by the current UI |
| GET | `/store` | Contact info and JSON-LD | Needed by the current UI |
| GET | `/banners`, `/content/:section` | Hero, Legacy, Story | Needed if content should be editable |
| POST | `/enquiries` | Log WhatsApp or phone order intents | Optional, **[inferred]** |
| Cart, checkout, orders, auth, payments, admin CRUD | — | — | Only if the business chooses online ordering (§21) |

### Constraints that affect the backend choice

- The front end is a **Vite SPA**: it cannot host API routes itself. Options would be a separate service (the existing Express app), or serverless functions on the static host. Vercel functions would require moving off the legacy `builds` config **[inferred]**.
- The existing Express server already handles CORS, rate limiting and secrets, but it sits on a host that sleeps, causing a cold start of up to ~60s (`api.js:3`).
- **SEO:** switching product pages to client-side fetching would make crawlability worse. Product SEO would then need SSR or prerendering, for example via a framework migration or build-time prerendering **[inferred]**.
- The splash and preloader assume every image is known at build time (`preloadAssets.js`). They would need rework.
- The duplicate price lists in the client and `server/knowledge.js` should come from one source.
- Nothing forces a rewrite. The component layer can stay; data access needs an async layer with loading and error UI.

---

## 20. Completeness scorecard and bugs

| Area / feature | % complete | What works | What's broken | What's missing |
|---|---|---|---|---|
| Home / brand storytelling | 95% | All sections, animations, JSON-LD | Clarkson font not loaded | — |
| Catalogue grid and filters | 75% | 6 filters, cards, prices | "New" and "Trending" are synthetic; 3 products are only visible under "Show All" | Search, sort, category URLs |
| Product detail | 90% | Gallery, packs, quantity, WhatsApp order, share, specs, related | Invalid id redirects home | Zoom, reviews, availability |
| Ordering | 40% (as enquiry) / 0% (as e-commerce) | WhatsApp deep link with order text; call link | — | Cart, checkout, payment, orders, confirmation |
| Accounts | 0% | — | — | Everything |
| AI chat | 85% | Multilingual answers grounded on business facts, rate-limited | No conversation memory; custom domain not in CORS list (if used) | History, analytics |
| Content and legal pages | 20% | Story, Legacy, contact in footer | — | Privacy, terms, shipping, returns, FAQ |
| SEO | 65% | Titles, descriptions, canonical, OG, JSON-LD, sitemap | Soft 404s; client-only meta | Prerender, BreadcrumbList, manifest |
| Performance | 55% | WebP, code split, cache headers | 3s splash; ~3 MB preload; 5 unused images | Responsive product images |
| Accessibility | 80% | Labels, focus trap, reduced motion, alt text | WhatsApp button contrast; no carousel pause | — |
| Tooling | 30% | ESLint | — | Tests, formatter, CI, TypeScript |
| Security and dependencies | 50% | Good headers, CORS, rate limit | 11 audit findings; leaked key in history | CSP |

### Bugs found

1. **Invalid product id gives a home redirect instead of a 404.** Open `/product/99`. The URL becomes `/` (observed). Cause: `ProductPage.jsx:21-23`.
2. **The 404 page keeps the home canonical.** Open `/does-not-exist`. `<link rel=canonical>` stays `https://www.palanikumaranvilas.com/` (observed). Cause: `NotFoundPage.jsx:10-13` passes no `path`. The HTTP status is also 200 (soft 404).
3. **The display font never loads.** On any page, `document.fonts` lists only Plus Jakarta Sans, so headings render in Helvetica or Arial. Cause: `index.css:7` declares "Clarkson" with no `@font-face`.
4. **5 images are preloaded but never shown** (~341 KB on every first visit). Load `/` with DevTools open and look for requests to `Crowd.webp`, `workers.webp`, `1940_image.webp`, `Old_shop.webp` and `regularvibuthi/03trans.webp`. Cause: `preloadAssets.js:8-11,15`.
5. **Mandatory 3s splash on every full load,** including repeat visits and deep links. Reload any page. Cause: `App.jsx:19,36`.
6. **Three products are only reachable under "Show All."** Click each filter chip in turn: Hand Made Paper Packets (4), Javvathu Powder (12) and Special Panchamirtham (13) never appear. "New Products" shows array items 1–4 (`ProductGallery.jsx:8-22`).
7. **The chat forgets context.** Ask "price of special sandal powder", then "and the other size?". The second request carries no history (`api.js:45-51`, `server/index.js:178-181`) **[inferred; not exercised]**.
8. **Chat would fail on the custom domain** if the site is served from `www.palanikumaranvilas.com` and Render's `CORS_ALLOWED_ORIGINS` matches the example. The server returns 403 "Origin not allowed" (`server/index.js:40-49,267-272`) **[inferred; Render config Unknown]**.
9. **WhatsApp button contrast** is 4.12:1 for 16px bold white text (`ProductDetailPage.jsx:270`, `Footer.jsx:71`).
10. **Uncommitted coupling.** If only `ProductCard.jsx` were committed without `products.js`, cards would render with no tint colour (they fall back to `#f3ead6`), so the risk is low. But the new design as a whole exists only in the working tree.

### Overall front-end completion

- **~85% as a catalogue-plus-WhatsApp site**: every page it intends to have exists and works, and what remains is polish, legal pages, SEO and performance fixes.
- **~25% as an e-commerce front end**: only home, listing and product detail exist, out of roughly 25 standard store pages.

The planner needs the owner's answer to the first question in §21 to know which of these two numbers applies.

---

## 21. Open questions for the owner

**Business model**
1. Should the site become a real online store (cart, online payment, order tracking), or stay a catalogue with WhatsApp and phone ordering? `server/knowledge.js:40` currently says "There is no online payment or cart … every order is handled personally."
2. If selling online: which payment gateway (Razorpay, PhonePe, Stripe…)?
3. What are the shipping rules (zones, courier, weight-based rates, free-shipping threshold)? Is COD needed?
4. Is MRP the selling price, or will there be discounts? Should wholesale or reseller pricing be shown to logged-in traders?
5. Tax and invoicing: are GST invoices required? HSN codes? Are prices tax-inclusive?
6. Inventory: should stock be tracked per pack size? Are SKUs needed?
7. What are the return, refund and cancellation policies? Who writes the Privacy and Terms pages?
8. Are customer accounts needed, or is guest checkout enough?
9. What prices and pack sizes apply to Plain Viboothi (5), Sandal Balls / Idly Villai (10) and Panchamirtham (13)? What is the pack size of Dasangam (11)?
10. "Instant Benzoin Sambirani" is mentioned in the Story and the chat but has no product entry. Should it be added?

**Content and admin**
11. Who will update products, prices, banners and story text, and how often? Is an admin panel or CMS wanted?
12. Should the site be offered in Tamil, Hindi or Telugu (the chat already answers in them)?
13. Which spelling is correct, "Kumarran" or "Kumaran"? The domain and the UI disagree.
14. Do the business own the rights to the banners, the founder portrait and the product photos? Is the "Clarkson" font licensed, and where are its files?
15. Do the social profiles (`facebook.com/kumarranvilas`, etc.) exist?

**Hosting and operations**
16. Is `www.palanikumaranvilas.com` live, and is it served by this Vercel project or by an older site?
17. What is the hosting budget? Is Render's free tier acceptable given ~60s cold starts? Who pays for Groq usage?
18. Has the leaked Groq key been rotated? Was the rewritten history force-pushed, and have old commits been purged from GitHub?
19. What is Render's production `CORS_ALLOWED_ORIGINS` value?
20. Is analytics or conversion tracking wanted (for example, clicks on "Order on WhatsApp")?
21. Should the chat keep conversation history and log questions for the shop?

**Repository housekeeping**
22. Should the uncommitted redesign (6 files plus `PageCurtain.jsx`) be committed? Should local `main` be pushed and its upstream set?
23. What is the licence of the committed `.claude/skills` (third-party) files, and should they stay in the repo?
24. Does `groq-sdk` 0.4.0 actually forward `reasoning_effort` to the API? This was not tested.
25. Visual layout on real devices was not reviewed (no screenshots taken). Is a visual QA pass wanted?

---

## 22. Appendices

### A. Top-level dependencies (`npm ls --depth=0`)

```
client (tailwindcss4@0.0.0)
+-- @eslint/js@9.39.5            +-- eslint@9.39.5
+-- @tailwindcss/vite@4.1.3      +-- globals@15.15.0
+-- @types/react-dom@19.1.2      +-- lucide-react@0.511.0
+-- @types/react@19.1.0          +-- motion@12.43.0
+-- @vitejs/plugin-react@4.3.4   +-- react-dom@19.1.0
+-- eslint-plugin-react-hooks@5.2.0   +-- react-router-dom@7.18.2
+-- eslint-plugin-react-refresh@0.4.19 +-- react@19.1.0
+-- sharp@0.35.5                 +-- tailwindcss@4.1.3
`-- vite@6.4.3

server (selvi-ai-server@1.0.0)
+-- cors@2.8.5   +-- dotenv@17.2.0   +-- express-rate-limit@7.5.1
+-- express@5.1.0   `-- groq-sdk@0.4.0
```

### B. TODO list

None found (`grep -rnE "TODO|FIXME|HACK|XXX"` over `client/src` and `server/*.js`).

### C. `npm outdated` (trimmed)

```
client
Package                      Current   Wanted   Latest
@eslint/js                    9.39.5   9.39.5   10.0.1
@tailwindcss/vite              4.1.3    4.3.5    4.3.5
@types/react                  19.1.0   19.3.3   19.3.3
@types/react-dom              19.1.2   19.3.0   19.3.0
@vitejs/plugin-react           4.3.4    4.7.0    6.3.1
eslint                        9.39.5   9.39.5  10.16.0
eslint-plugin-react-hooks      5.2.0    5.2.0    7.1.1
eslint-plugin-react-refresh   0.4.19   0.4.26    0.5.8
globals                      15.15.0  15.15.0  17.15.0
lucide-react                 0.511.0  0.511.0   1.86.0
motion                       12.43.0  12.43.0  14.14.0
react                         19.1.0   19.3.1   19.3.1
react-dom                     19.1.0   19.3.1   19.3.1
react-router-dom              7.18.2   7.18.7   7.18.7
sharp                         0.35.5   0.35.6   0.35.6
tailwindcss                    4.1.3    4.3.5    4.3.5
vite                           6.4.3    6.4.6    8.4.1

server
cors                  2.8.5   2.8.6    2.8.6
dotenv               17.2.0  17.4.2  18.0.10
express               5.1.0   5.3.0    5.3.0
express-rate-limit    7.5.1   7.5.1    8.7.5
groq-sdk              0.4.0   0.4.0    1.6.0
```

### D. `npm audit` (trimmed)

```
client — 8 vulnerabilities (2 moderate, 5 high, 1 critical); fix available via `npm audit fix`
  @humanfs/node      moderate  transitive  <0.16.8
  brace-expansion    high      transitive  <=1.1.20
  cross-spawn        critical  transitive  7.0.0 - 7.0.6   (command injection on Windows)
  js-yaml            high      transitive  4.0.0 - 4.3.1
  react-router       high      transitive  6.0.0 - 7.18.4  (SSR DoS, prototype pollution, XSS in meta refresh,
                                                          open redirect, ReDoS, CSRF origin bypass)
  react-router-dom   moderate  direct      7.11.0-pre.0 - 7.18.3
  source-map-js      high      transitive  1.0.0 - 1.2.1
  vite               high      direct      <=6.4.3         (launch-editor issues, cross-origin script
                                                          execution via middleware, fs.allow bypass)

server — 3 vulnerabilities (1 moderate, 1 high, 1 critical); fix available via `npm audit fix`
  body-parser  high      2.0.0 - 2.3.0   DoS via trailing bytes after compressed body
  proxy-addr   critical  1.1.0 - 2.0.7   IP spoofing via IPv4-mapped IPv6 trust subnet
  qs           moderate  2.2.5 - 6.16.0  array-limit bypass / DoS
```

### E. Build output (`npm run build`)

```
vite v6.4.3 building for production...
✓ 2073 modules transformed.
dist/index.html                         3.16 kB │ gzip:   1.17 kB
dist/assets/ChatPanel-Ba_wdExF.css      1.19 kB │ gzip:   0.46 kB
dist/assets/index-ZFSgQdDe.css         60.99 kB │ gzip:  11.58 kB
dist/assets/NotFoundPage-Cds0vDjn.js    1.26 kB │ gzip:   0.64 kB
dist/assets/ChatPanel-BsH1ZT7S.js      11.25 kB │ gzip:   4.28 kB
dist/assets/ProductPage-wGzAdXEf.js    14.37 kB │ gzip:   4.70 kB
dist/assets/motionFeatures-Cnev8GZ7.js 57.07 kB │ gzip:  17.73 kB
dist/assets/index-DwAkHcQT.js         382.28 kB │ gzip: 123.75 kB
✓ built in 21.55s
```

### F. Headless Chrome page check (production build)

| URL | Final path | `<h1>` | Canonical | Console problems | First-visit transfer |
|---|---|---|---|---|---|
| `/` | `/` | 1 | `/` | none | 3,033 KB (1440px) / 2,401 KB (375px), 89 requests |
| `/product/1` | `/product/1` | 1 | `/product/1` | none | cached |
| `/product/13` | `/product/13` | 1 | `/product/13` | none | cached |
| `/product/99` | **`/`** | 1 (home) | `/` | none | cached |
| `/does-not-exist` | `/does-not-exist` | 1 | **`/`** | none | cached |
