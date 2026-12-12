# Why a fresh visitor did not see the loader

> **Update, December 2026:** the blue first-visit splash described below has been replaced by the original gold-and-Om loading screen, shown on every full page load (refresh included) on every page. It is still server-rendered and still skipped for crawlers, automation and `?splash=0`, but it now lifts only when the page is actually ready: every image on the page (at the size the browser will pick), the hero's other slides, the web font, the window load, the app hydrating, and the chat window's code. Minimum 2.2 s, maximum 12 s, 8 s per item. See the comments in `client/src/components/SplashOverlay.jsx`. The sessionStorage flag (`pkv-splash`) is no longer used.

## Root cause (one sentence)

The loading screen was created by React **after hydration**, but its 3-second clock started at navigation start, so on any real connection the screen appeared only after 1.4 to 6 seconds, stayed for the remainder of the 3 s (or not at all), and the visitor mostly saw a plain gold cover followed by the page; on slow connections the overlay mounted after the 3 s were already over and slid out immediately.

## How it was reproduced

`client/scripts/loader-diagnose.mjs` and `client/scripts/loader-throttled.mjs` (both committed; output in the git-ignored `reports/visual/loader-diagnosis/`). Fresh browser contexts (no storage, cookies or cache) in Chromium, Firefox and WebKit, on the production build served as the host serves it and on the dev server, at 1440x900 and 390x844, on `/`. Each run records, from page start, when `html.splash` was set, when the overlay was in the DOM, and screenshots at 0, 300, 1000, 2000 and 2800 ms. The chat API is stubbed and never called.

## Guards, checked one by one

| Guard in the inline script | Result |
|---|---|
| `sessionStorage` flag (`pkv-splash`) | Not the cause on a first visit. It was written when the loader **started**, so pressing refresh during or after play never replays it (confirmed: "refresh in the same tab: no overlay"). A second tab plays it again (sessionStorage is per tab). |
| `navigator.webdriver` | Blocks every automated browser (all 3 engines, "fresh-automation" rows). Not the cause for a real visitor, but it means earlier automated checks of "does the loader show" were only valid with `?__splash=1`. |
| Crawler / user-agent regex | Matches `HeadlessChrome` (Playwright's default), so headless Chromium never played it either. Not a real-visitor cause. A real Chrome UA passes. |
| `prefers-reduced-motion` | Blocked the loader entirely. **Windows "Animation effects: off" counts as reduced motion**, so an owner with that setting sees nothing, ever. Confirmed with `reducedMotion: 'reduce'`: loader never played. This is a plausible second cause on the owner's machine. |
| Home-only check | Correct: it only plays when the first page opened is `/` (not `/products`, then Home). |
| Hydration timing | **The cause.** Firefox, production build, fresh visitor, no throttling: `html.splash` set at 0.4 to 1.1 s, overlay mounted at 1.4 to 2.3 s, and in one run not mounted until after 3 s, so no frame in 0 to 2.8 s showed it. |
| Failsafe firing too early | No. |
| Service worker or cached HTML | None exists. |
| CSS hiding the overlay before first paint | A gold `body::before` cover covered the page until the React overlay mounted (up to 4.5 s). Visitors saw gold, then the page. |

## Evidence: overlay timeline on a throttled connection (Chromium, real UA, `loader-throttled.mjs`)

Before the fix (React-mounted overlay, clock from navigation start):

| Connection | html.splash on | Overlay in DOM | Loader slid out |
|---|---|---|---|
| none | 0.26 s | 0.84 s | 3.08 s (visible about 2.2 s) |
| fast 4G | 0.55 s | **2.07 s** | 3.07 s (visible about 1 s) |
| slow 4G | 0.42 s | **2.30 s** | 3.05 s (visible about 0.75 s) |
| 3G | 0.46 s | **6.19 s, after the 3 s were over** | slid out the instant it mounted: a flash |

After the fix (server-rendered overlay, CSS timing): the overlay is present at first paint on every profile (0.28 s, 0.52 s, 0.50 s, 0.71 s) and slides out at about 4.1 to 4.7 s after navigation start, which is the full 3 s hold plus 0.8 s slide from first paint.

## Same-tab refresh, new tab, and the storage decision

- Refresh in the same tab: previously no replay (flag written at start); now the flag is written when the loader **ends or is skipped**, so refreshing during the first play replays it, and refreshing after it does not.
- New tab in the same browser: plays again (sessionStorage is per tab). Verified in all three engines.
- `localStorage` with a time window (for example 30 minutes) would make a second tab within the window skip the loader. Trade-off: it is gentler on a returning visitor who opens several tabs, but it is exactly the case where an owner re-testing the site "does not see it". **Kept per-tab `sessionStorage`**, and added `?splash=1` (force) and `?splash=0` (skip) so the owner and anyone testing can always see or skip it. In development the console says why it played or not: `[splash] skipped: already played in this tab (sessionStorage pkv-splash; open a new tab or add ?splash=1)`.

## What changed

- The overlay is now plain server-rendered markup (`components/SplashOverlay.jsx`), hidden by default and shown only when the tiny inline script in `root.jsx` adds `html.splash` before first paint. Timing, progress bar and slide-out are pure CSS, so nothing waits for JavaScript or hydration. Crawlers, automation and visitors without JavaScript never get the class, so they see the page at once.
- Reduced motion (including Windows "Animation effects: off") now sees a short static blue fade (about 1.6 s) instead of nothing, with no waves and no slide.
- Verification after the fix (`loader-diagnose.mjs`, 60 scenario rows): every "fresh real visitor", "refresh", "new tab", "reduced motion" and `?splash=1` row plays in Chromium, Firefox and WebKit, on production and dev builds, desktop and mobile; every automation row is skipped, as designed. Frames: `reports/visual/loader/sheet-*.png`.
