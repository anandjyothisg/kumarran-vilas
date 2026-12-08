# Full project audit (read-only)

You are auditing this repository so that a separate planning session can understand it completely. That session cannot see the code, so your report will be its only picture of the project. The project is a web e-commerce site. Right now it is front-end only (static, no backend) and partly built. The next phase is planning how to finish it and make it dynamic with a backend. Be exhaustive, concrete and honest.

## Ground rules

1. Read-only. Do not edit, move, delete, format or refactor any existing file. Do not add, remove or upgrade dependencies. Do not commit or push. The only file you create is the report described below.
2. You may run commands to inspect the project: list files, count lines, read configs, `git log`, the package manager's list/outdated/audit commands, and the project's own build, lint and test scripts. Install with the lockfile-respecting command (for example `npm ci`, `pnpm install --frozen-lockfile` or `yarn install --frozen-lockfile`). If any command changes a tracked file, restore it with `git checkout -- <file>` and say so in the report. Do not install new tools into the project. If you have no way to open the site in a browser, review it statically and say so.
3. Give evidence for every claim: cite `path/to/file:line` or the command you ran. Tag anything you inferred rather than saw as **[inferred]**.
4. Never guess. If something doesn't exist, write "Not present". If you can't tell, write "Unknown" and add it to section 21 (Open questions).
5. Never print secret values. If you find API keys, tokens, passwords or private URLs, report only the file, the line and the kind of secret.
6. Skip `node_modules`, `.git`, build output folders and minified vendor files, except to identify a vendored library's name and version.
7. Read every source file you need to answer accurately. Don't infer what a page does from its filename.

## Output

Write the full report to `PROJECT_KNOWLEDGE.md` in the repository root, with the section numbers below as headings. Use tables wherever the content is a list of similar items. Don't commit the report. When you finish, print the report's path and a 10-line summary in the chat.

---

## 1. Executive summary
- In 5 to 10 lines: what this site is, the stack, roughly how complete it is (%), the 5 biggest problems or risks, and the 5 most important facts a planner must know.

## 2. Project identity and history
- Project or brand name, what is being sold (product types and categories), target customers, country/region, currency, language(s).
- Summarise the README, docs, notes, changelogs, licence files and any planning documents in the repo.
- Git: number of commits, first and last commit dates, branches, contributors, uncommitted changes (`git status`), remote host (GitHub, GitLab, etc.).
- Is the site built on a purchased or free template or theme (ThemeForest, a Bootstrap theme, HTML5 UP, etc.)? Look for credit comments, licence files and template names in CSS/JS headers. Note any licensing implications.

## 3. Repository structure
- Directory tree to 4 levels, leaving out the skipped folders.
- File count and line count by type (HTML, CSS/SCSS, JS/TS, JSON, images, fonts, other).
- Entry points (index.html, main.js, app root, etc.).
- Naming conventions and folder organisation. Flag anything messy, duplicated, unused or orphaned (files nothing references).

## 4. Tech stack and exact versions
- Languages used (HTML, CSS, Sass/SCSS/Less, JavaScript, TypeScript).
- Framework, if any (none, React, Vue, Angular, Svelte, Next.js, Nuxt, Astro, etc.) and rendering mode (plain static HTML, SPA, SSG, SSR).
- Build tool or bundler (none, Vite, Webpack, Parcel, Gulp, etc.) and its configuration.
- Package manager and its version, and whether a lockfile exists. Required Node version (`engines`, `.nvmrc`, `.node-version`, `.tool-versions`) and the Node version installed on this machine.
- CSS approach: plain CSS, Sass, Tailwind, Bootstrap, CSS modules, CSS-in-JS, etc.
- Put every dependency in one table: Name | Declared version | Resolved/installed version | Latest stable (or "not checked" if you can't check) | How it's loaded (npm, CDN URL, vendored file) | What it's used for | Which files use it | Dev or runtime.
- Include CDN `<script>` and `<link>` tags (take the version from the URL) and vendored libraries (take the version from the file header).
- Flag: outdated major versions; deprecated or end-of-life packages; `npm audit` (or equivalent) vulnerabilities by severity; peer-dependency warnings; the same library loaded twice (CDN plus npm, or two versions); several libraries doing the same job (two slider libraries, jQuery alongside a framework); unused dependencies.

## 5. Configuration files
- List every config file and what it does: package.json scripts, bundler config, tsconfig/jsconfig, Tailwind/PostCSS, ESLint/Prettier/Stylelint, browserslist, .editorconfig, .env* files, netlify.toml, vercel.json, _redirects, .htaccess, firebase.json, manifest.json, service worker, robots.txt, sitemap.xml, CI workflows.
- Environment variables: names only, and where each is used. Is any `.env` file committed?

## 6. Pages and routes
- Table of every page or route: File | URL path | Purpose | Main sections on the page | Status (Complete / Partial / Placeholder / Broken) | Notes.
- E-commerce page checklist. Mark each one Present, Partial or Missing, with its file: Home, Category/collection listing, Product listing with filters, Product detail, Search results, Cart (page and/or drawer), Checkout (each step), Order confirmation/thank-you, Login, Register, Forgot/reset password, Account dashboard, Order history, Order detail/tracking, Addresses, Wishlist, Compare, About, Contact, FAQ, Blog, Privacy policy, Terms, Shipping policy, Returns/refund policy, 404/error, Maintenance/coming soon, any admin pages.
- Navigation: header menu, footer menu, mobile menu, breadcrumbs. List every broken internal link (an href to a file, route or anchor that doesn't exist) and every placeholder link (`#`, `javascript:void(0)`).

## 7. Layout, components and reuse
- How are shared parts (header, footer, nav, product card, modals) reused: copy-pasted into each HTML file, build-time includes, injected by JS, or framework components? If copy-pasted, how many copies exist and do they differ from each other?
- List the reusable components or partials with file, purpose and inputs/props.
- Templating approach, and how much markup is duplicated.

## 8. Design system and theming
- Colours: every brand and UI colour with its exact value, its role (primary, secondary, accent, text, background, success, error, etc.) and where it's defined (CSS variables, Sass variables, Tailwind config, hard-coded). Count the hard-coded colour values outside those definitions.
- Typography: font families and their source (Google Fonts, Adobe, self-hosted), weights loaded, font-size scale, line heights, heading styles.
- Spacing scale, container widths, grid system, breakpoints (exact px values), border radius, shadows, transitions and animations (and any animation library).
- Buttons, inputs, badges and cards: list the variants that exist and whether they're consistent.
- Icons: library and version (Font Awesome, Bootstrap Icons, Material, inline SVG, etc.).
- Theme support: is there dark mode or a theme switcher, and how is it built (class toggle, `prefers-color-scheme`, CSS variables)? Could the site be re-themed by changing one file? How many files would you need to touch to change the primary colour?
- CSS architecture and health: methodology (BEM, utility-first, none), total CSS size, unused or duplicate rules, `!important` count, inline style count, specificity problems.
- Brand assets: logo files (formats, sizes), favicon set, Open Graph image.

## 9. Data, and how dynamic the site is
This section matters most for the backend plan, so be very specific.
- Where does product data live: hard-coded in HTML, JS arrays or objects, local JSON files, localStorage, a mock API, an external API or a CMS? Give file paths.
- Paste one complete sample product object (or the equivalent HTML block) exactly as stored, and list every field with its type. Do the same for categories and any other entities (banners, reviews, users, orders, coupons, testimonials, blog posts).
- Counts: number of products, categories, images per product, variants.
- Product model features: variants (size, colour), SKU, stock/inventory, price fields (MRP, sale price, discount %), tax, ratings and reviews, related products, tags, brand.
- Every network call (`fetch`, `axios`, XHR, `$.ajax`, SDK calls): URL, method, purpose, what's done with the response, and error handling.
- For each feature below, describe its current behaviour and rate it on this scale: **Static** (hard-coded, does nothing), **Client-side** (JS works but nothing is saved), **Local persistence** (localStorage, sessionStorage or IndexedDB), **Server-backed** (real API). Features: search, filtering, sorting, pagination, quick view, image gallery/zoom, variant selection, add to cart, cart quantity update/remove, cart totals (subtotal, tax, shipping, discounts, coupon codes), mini-cart/cart count badge, wishlist, compare, recently viewed, login/register/logout, account pages, checkout form, address handling, payment, order placement, order tracking, contact form, newsletter signup, review submission, currency/language switching.
- Cart in detail: data structure, where it's stored, how totals are calculated, currency formatting (symbol, locale), rounding, and what happens on reload and across pages.
- Forms: table of every form: Page | Fields | Validation (HTML5, JS, none) | Where it submits (action URL, JS handler, third party such as Formspree or EmailJS, nowhere) | What the user sees after submitting.
- Auth: is there any login logic at all? Fake or hard-coded credentials? Any token or session handling?
- State management approach (globals, modules, a store library, framework state).
- Third-party services and scripts: analytics, tag managers, pixels, chat widgets, maps, payment SDKs (Razorpay, Stripe, PayPal, etc.), Firebase/Supabase, email services. Say which are actually wired up and which are placeholders.

## 10. JavaScript architecture and code quality
- Module system (plain `<script>` globals, ES modules, bundled imports) and any load-order dependencies.
- How the code is organised (per page, per feature, one big file). List the JS files with size and responsibility.
- Patterns: DOM querying and manipulation, event handling and delegation, `innerHTML` with dynamic data, number of global variables, async patterns.
- Error handling and console output: if you can run the site, list console errors and warnings per page.
- Every TODO, FIXME, HACK and XXX comment (file:line and text). Large commented-out blocks. Dead or unused functions.
- An overall code-quality grade (A to F) with reasons.

## 11. Responsiveness and browser compatibility
- Mobile-first or desktop-first? Which breakpoints? How do the header/nav, product grids, product page, cart and checkout behave on small screens? Which layouts clearly break?
- browserslist or target browsers; modern features that need polyfills; autoprefixer or vendor prefixes.

## 12. Accessibility
- `lang` attribute, semantic landmarks, heading order on each page, images missing `alt` (count and examples), inputs without labels, clickable `div`s or links used as buttons, ARIA usage (correct or misused), keyboard navigation of menus, modals and carousels, visible focus styles, likely colour-contrast failures.

## 13. SEO and metadata
- Per page: `<title>`, meta description, canonical link, Open Graph and Twitter tags (present or missing).
- Structured data (schema.org Product, Offer, BreadcrumbList, Organization).
- robots.txt, sitemap.xml, favicon and manifest, clean URLs versus `.html` URLs, one `<h1>` per page.

## 14. Performance and assets
- Images: count, total size, formats (JPG, PNG, WebP, AVIF, SVG), the 10 largest files, any over 300 KB, lazy loading, `srcset`/responsive images, whether width and height are set. Images loaded from external URLs (Unsplash, placeholder services, other sites): list the hosts. Are product images real or placeholders? Any image licensing concerns?
- Fonts: how they're loaded, `font-display`, number of font files.
- Render-blocking CSS and JS in `<head>`, `defer`/`async` usage, minification, bundle sizes after build, estimated total page weight for the home page and a product page.
- Any caching, service worker or PWA setup.

## 15. Build, run and deploy
- Exact commands to install, run locally and build, and what happened when you ran them (paste errors and warnings, trimmed).
- Dev server port, build output folder, output size.
- Deployment: is it deployed, and where (Netlify, Vercel, GitHub Pages, Firebase, cPanel/shared hosting)? Domain? CI/CD workflows? How do changes go live today?

## 16. Testing and tooling
- Tests: framework, count, what they cover, and whether they pass. Is linting, formatting or type-checking configured? Run them and summarise the results. Any pre-commit hooks?

## 17. Security
- Hard-coded secrets (file:line and kind only). `.gitignore` coverage (.env, node_modules, build output). Third-party scripts loaded without `integrity`/`crossorigin`. Mixed content (http:// URLs). XSS risks (unsanitised `innerHTML`, `eval`, URL parameters written into the page). Anything that trusts prices or totals calculated in the browser.

## 18. Compatibility and upgrade health
- Do the framework, build tool, libraries and Node version fit together? Any version conflicts, or old pinned versions holding others back?
- How hard would it be to upgrade each major dependency to its current version (easy, moderate, hard), and what would break?
- Lock-in: anything tying the project to a specific host, template or paid library?

## 19. Backend readiness
Facts and observations only. Don't choose a backend stack.
- Is data separated from markup, or baked into the HTML? Is there any API or service layer the UI already calls through?
- List every place (file:line) where hard-coded or mock data would have to be replaced by API calls.
- Draft the data entities the current front end implies (for example Product, Variant, Category, Cart, CartItem, Order, User, Address, Review, Coupon, Banner) with the fields the UI already uses.
- List the API endpoints the current UI would need to work fully (method, path, purpose), inferred from the UI.
- Constraints that would affect the choice of backend: the current framework (Next.js can host API routes; a plain static site can't), hosting, how the front end is built, anything that would force a rewrite.

## 20. Completeness scorecard and bugs
- Table: Area/feature | % complete | What works | What's broken | What's missing.
- Bugs you found during the audit, with steps to reproduce.
- Overall front-end completion %, with your reasoning.

## 21. Open questions for the owner
- Everything the code can't answer that the planner will need decided (business rules, payment gateway, shipping rules, tax, admin needs, where content comes from, hosting budget, etc.), plus everything you marked Unknown.

## 22. Appendices
- Full top-level dependency list from the lockfile, the full TODO list, and the trimmed raw output of the outdated and audit commands (or their equivalents).
