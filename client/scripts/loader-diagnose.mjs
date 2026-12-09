// Why does a fresh visitor not see the loader? Reproduces a first visit to `/` in fresh browser
// contexts and records, for each engine / server / viewport / scenario: which guard in the inline
// script would block it, whether the overlay actually appeared, when it left, and frames.
//   node scripts/loader-diagnose.mjs [--base-preview=http://localhost:4413] [--base-dev=http://localhost:5199]
// Output: reports/visual/loader-diagnosis/*.png and results.json (git-ignored); the written
// diagnosis is reports/LOADER_DIAGNOSIS.md. The chat API is stubbed and never called.
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { chromium, firefox, webkit } from 'playwright';

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? '').split('=')[1] ?? d;
const DEV = arg('dev', 'http://localhost:5199');
const PREVIEW_PORT = 4413;
const outDir = '../reports/visual/loader-diagnosis';
fs.mkdirSync(outDir, { recursive: true });
const server = spawn(process.execPath, ['scripts/serve-build.mjs', String(PREVIEW_PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));
const TARGETS = { preview: `http://localhost:${PREVIEW_PORT}`, dev: DEV };
const ENGINES = { chromium, firefox, webkit };
const VIEWPORTS = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const FRAMES = [0, 300, 1000, 2000, 2800];

// What a real person's browser reports: not automated.
const REAL_USER = () => Object.defineProperty(navigator, 'webdriver', { get: () => false });
const REAL_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';

// Records when html.splash appears/disappears and when the overlay mounts/unmounts (performance.now()).
const OBSERVE = () => {
  window.__ev = [];
  const log = (what) => window.__ev.push([Math.round(performance.now()), what]);
  let had = false; let ov = false;
  const check = () => {
    const root = document.documentElement; if (!root) return;
    const h = root.classList.contains('splash'); const sl = root.classList.contains('splash-slide');
    const o = (() => { const e = document.querySelector('[class*="z-[100]"],[data-splash]'); return !!e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'; })();
    if (h !== had) { had = h; log(h ? 'html.splash ON' : 'html.splash OFF'); }
    if (sl && !root.__sl) { root.__sl = 1; log('slide-out class'); }
    if (o !== ov) { ov = o; log(o ? 'overlay MOUNTED' : 'overlay REMOVED'); }
  };
  setInterval(check, 20);
};
const probe = () => {
  const ua = navigator.userAgent;
  const html = document.documentElement;
  return {
    pathname: location.pathname,
    sessionFlag: sessionStorage.getItem('pkv-splash'),
    webdriver: navigator.webdriver,
    uaBot: /bot|crawl|spider|slurp|lighthouse|headless/i.test(ua),
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    htmlClass: html.className,
    timeline: window.__ev, overlayPresent: (() => { const e = document.querySelector('[class*="z-[100]"],[data-splash]'); return !!e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'; })(),
  };
};

const scenarios = {
  'fresh-automation': { init: null, note: 'fresh context exactly as Playwright launches it (navigator.webdriver is true)' },
  'fresh-real-user': { init: REAL_USER, note: 'fresh context, webdriver masked (a normal visitor)' },
  'fresh-real-user-reduced-motion': { init: REAL_USER, reduced: true, note: 'a normal visitor with Windows "Animation effects: off" (prefers-reduced-motion)' },
  'forced-splash=1': { init: null, query: '?splash=1', note: 'debug hook ?splash=1 (works even under automation, used for WebKit where navigator.webdriver can not be masked)' },
  'refresh-same-tab': { init: REAL_USER, refresh: true, note: 'normal visitor, plays once then presses refresh in the same tab' },
  'new-tab-same-browser': { init: REAL_USER, newTab: true, note: 'normal visitor, plays once, opens the site in a second tab of the same browser' },
};

const results = [];
for (const [engName, eng] of Object.entries(ENGINES)) {
  const browser = await eng.launch();
  for (const [tName, base] of Object.entries(TARGETS)) {
    for (const [vName, viewport] of Object.entries(VIEWPORTS)) {
      for (const [sName, sc] of Object.entries(scenarios)) {
        const ctx = await browser.newContext({ viewport, reducedMotion: sc.reduced ? 'reduce' : 'no-preference', ...(sc.init && engName === 'chromium' ? { userAgent: REAL_UA } : {}) });
        await ctx.addInitScript(OBSERVE);
        await ctx.route(/onrender\.com|groq/, (r) => r.fulfill({ status: 503, body: 'stub' }));
        if (sc.init) await ctx.addInitScript(sc.init);
        const page = await ctx.newPage();
        const consoleMsgs = [];
        page.on('console', (m) => consoleMsgs.push(m.text()));
        const rec = { engine: engName, server: tName, viewport: vName, scenario: sName, note: sc.note, frames: [] };
        const play = async (tag) => {
          const t0 = Date.now();
          await page.goto(base + '/' + (sc.query ?? ''), { waitUntil: 'commit' });
          const seen = [];
          for (const at of FRAMES) {
            const wait = at - (Date.now() - t0);
            if (wait > 0) await page.waitForTimeout(wait);
            const p = await page.evaluate(probe).catch(() => null);
            const file = `${engName}-${tName}-${vName}-${sName}-${tag}-${at}.png`;
            if (engName === 'chromium' && tName === 'preview') await page.screenshot({ path: `${outDir}/${file}` }).catch(() => {});
            seen.push({ at, actual: Date.now() - t0, overlay: p?.overlayPresent ?? null, htmlClass: p?.htmlClass ?? null });
          }
          const guards = await page.evaluate(probe).catch(() => null);
          return { seen, guards };
        };
        const first = await play('first');
        rec.first = first;
        if (sc.refresh) { await page.reload({ waitUntil: 'commit' }); rec.afterRefresh = await play('refresh').catch(() => null); }
        if (sc.newTab) { const p2 = await ctx.newPage(); await p2.goto(base + '/', { waitUntil: 'commit' }); await p2.waitForTimeout(500); rec.newTab = await p2.evaluate(probe).catch(() => null); }
        rec.consoleSplash = consoleMsgs.filter((m) => /splash/i.test(m));
        results.push(rec);
        await ctx.close();
      }
    }
  }
  await browser.close();
}
server.kill();
fs.writeFileSync(`${outDir}/results.json`, JSON.stringify(results, null, 1));
const played = (r) => r.first.seen.some((s) => s.overlay);
for (const r of results) console.log(`${r.engine.padEnd(8)} ${r.server.padEnd(7)} ${r.viewport.padEnd(7)} ${r.scenario.padEnd(32)} first:${played(r) ? 'PLAYS' : 'no   '} ${r.first.guards ? `webdriver=${r.first.guards.webdriver} uaBot=${r.first.guards.uaBot} reduced=${r.first.guards.reducedMotion} flag=${r.first.guards.sessionFlag}` : ''}${r.first.guards?.timeline ? ' ' + JSON.stringify(r.first.guards.timeline.map((t) => t.join(':'))) : ''}${r.afterRefresh ? ` | refresh:${r.afterRefresh.seen.some((s) => s.overlay) ? 'PLAYS' : 'no'}` : ''}${r.newTab ? ` | newtab flag=${r.newTab.sessionFlag} cls=${r.newTab.htmlClass}` : ''}`);
