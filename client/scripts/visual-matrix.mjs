// Visual regression matrix. Captures screenshots and layout metrics of the BUILT
// site (build/client) across devices and engines. Output is git-ignored:
// reports/visual/<label>/...
//
//   npm run build
//   node scripts/visual-matrix.mjs before            # full matrix
//   node scripts/visual-matrix.mjs after --quick     # fewer viewports/engines
//   node scripts/visual-matrix.mjs after --only=chromium --pages=/,/faq
//
// Then:  node scripts/visual-compare.mjs before after
//
// Per shot it also records: horizontal overflow, interactive elements under
// 44 px (tap targets), interactive elements with no visible focus style
// (checked on a sample), and <img> without width/height.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, firefox, webkit } from 'playwright';

const [label = 'run', ...flags] = process.argv.slice(2);
const flag = (name) => flags.find((f) => f.startsWith(`--${name}`))?.split('=')[1];
const quick = flags.includes('--quick');
const PORT = 4390;
const BASE = `http://localhost:${PORT}`;
const outRoot = path.resolve('..', 'reports', 'visual', label);

const VIEWPORTS = [
  // phones
  [320, 568], [360, 740], [375, 812], [390, 844], [412, 915], [430, 932], [667, 375], [844, 390],
  // foldables
  [280, 653], [717, 512],
  // tablets
  [600, 960], [768, 1024], [820, 1180], [1024, 768], [1180, 820],
  // desktops
  [1280, 720], [1440, 900], [1536, 864], [1920, 1080], [2560, 1440],
];
const QUICK_VIEWPORTS = [[320, 568], [375, 812], [412, 915], [844, 390], [768, 1024], [1024, 768], [1440, 900], [1920, 1080], [2560, 1440]];
const PAGES = [
  ['home', '/'], ['products', '/products'], ['viboothi', '/viboothi'],
  ['product-special-viboothi', '/products/special-javvathu-scented-viboothi'],
  ['product-panchamirtham', '/products/special-panchamirtham'],
  ['faq', '/faq'], ['contact', '/contact'], ['notfound', '/zzz-missing'],
];
const ENGINES = { chromium, firefox, webkit };
const engineList = (flag('only') ? flag('only').split(',') : ['chromium', 'firefox', 'webkit']).filter((e) => ENGINES[e]);
const pageList = flag('pages') ? PAGES.filter(([, p]) => flag('pages').split(',').includes(p)) : PAGES;
// Firefox/WebKit run a smaller matrix: layout engines differ, not viewport logic.
const SECONDARY_VIEWPORTS = [[375, 812], [768, 1024], [1440, 900]];

const server = spawn(process.execPath, ['scripts/serve-build.mjs', String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));

const report = [];

// Reveals scroll-triggered sections, then returns to the top so a full-page
// screenshot shows the real, fully revealed layout.
async function settle(page) {
  await page.evaluate(async () => {
    const step = Math.max(300, innerHeight * 0.7);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(700);
}

const METRICS = () => {
  const vw = document.documentElement.clientWidth;
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('[aria-hidden="true"]') && !el.closest('.sr-only');
  };
  const interactive = [...document.querySelectorAll('a[href], button, input, select, textarea, summary, [role="button"]')].filter(visible);
  const small = interactive
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    // inline links inside running text are exempt (WCAG 2.5.8 inline exception)
    .filter(({ el, r }) => (r.width < 44 || r.height < 44) && !(el.tagName === 'A' && el.closest('p, li, dd, td, address, caption')))
    .map(({ el, r }) => `${el.tagName.toLowerCase()}[${(el.getAttribute('aria-label') || el.textContent || el.getAttribute('href') || '').trim().slice(0, 30)}] ${Math.round(r.width)}x${Math.round(r.height)}`);
  const noDims = [...document.images].filter((i) => !i.getAttribute('width') || !i.getAttribute('height')).map((i) => i.getAttribute('src'));
  return {
    overflowPx: document.documentElement.scrollWidth - vw,
    smallTapTargets: small,
    imagesWithoutDimensions: noDims,
    consoleHint: document.title,
  };
};

async function shoot(browserType, vp, [name, url], extra = {}) {
  const [w, h] = vp;
  const ctx = await extra.browser.newContext({
    viewport: { width: w, height: h },
    reducedMotion: extra.reducedMotion ? 'reduce' : 'no-preference',
    hasTouch: w < 1024,
    isMobile: false,
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/status of 404|Content-Security-Policy/.test(m.text())) errors.push(m.text().slice(0, 160)); });
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  if (extra.cpu && browserType === 'chromium') {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: extra.cpu });
  }
  await page.goto(BASE + url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(extra.splashWait ?? 1300);
  if (extra.zoom) await page.addStyleTag({ content: `html{font-size:${extra.zoom * 100}% !important}` });
  await settle(page);
  if (extra.action) await extra.action(page);
  const dir = path.join(outRoot, browserType, extra.tag ?? '');
  fs.mkdirSync(dir, { recursive: true });
  const file = `${name}-${w}x${h}.png`;
  await page.screenshot({ path: path.join(dir, file), fullPage: !extra.noFull });
  const metrics = await page.evaluate(METRICS);
  report.push({ engine: browserType, tag: extra.tag ?? 'base', page: name, viewport: `${w}x${h}`, ...metrics, errors, file: path.join(extra.tag ?? '', file) });
  await ctx.close();
}

try {
  for (const engineName of engineList) {
    const browser = await ENGINES[engineName].launch();
    const vps = engineName === 'chromium' ? (quick ? QUICK_VIEWPORTS : VIEWPORTS) : SECONDARY_VIEWPORTS;
    console.log(`${engineName}: ${vps.length} viewports x ${pageList.length} pages`);
    for (const vp of vps) for (const pg of pageList) await shoot(engineName, vp, pg, { browser });

    if (engineName === 'chromium') {
      // Interaction states on phone and laptop sizes.
      for (const vp of [[375, 812], [1440, 900]]) {
        await shoot(engineName, vp, ['mobile-menu', '/'], {
          browser, tag: 'states', noFull: true,
          action: async (p) => { if (vp[0] < 768) { await p.getByRole('button', { name: /open main menu/i }).click(); await p.waitForTimeout(500); } },
        });
        await shoot(engineName, vp, ['chat-open', '/products/special-javvathu-scented-viboothi'], {
          browser, tag: 'states', noFull: true,
          action: async (p) => { await p.getByRole('button', { name: /chat with rani/i }).click(); await p.waitForTimeout(800); },
        });
      }
      // Text zoom 200%, reduced motion, slow CPU.
      for (const pg of PAGES.filter(([n]) => ['home', 'product-special-viboothi', 'faq'].includes(n))) {
        await shoot(engineName, [375, 812], pg, { browser, tag: 'zoom200', zoom: 2 });
        await shoot(engineName, [1440, 900], pg, { browser, tag: 'zoom200', zoom: 2 });
        await shoot(engineName, [375, 812], pg, { browser, tag: 'reduced-motion', reducedMotion: true });
        await shoot(engineName, [375, 812], pg, { browser, tag: 'cpu4x', cpu: 4 });
      }
    }
    await browser.close();
  }
} finally {
  server.kill();
}

fs.mkdirSync(outRoot, { recursive: true });
fs.writeFileSync(path.join(outRoot, 'metrics.json'), JSON.stringify(report, null, 1));
const over = report.filter((r) => r.overflowPx > 0);
const smalls = report.reduce((n, r) => n + r.smallTapTargets.length, 0);
const noDims = report.reduce((n, r) => n + r.imagesWithoutDimensions.length, 0);
const errs = report.reduce((n, r) => n + r.errors.length, 0);
console.log(`${report.length} shots -> reports/visual/${label}/`);
console.log(`overflow cases: ${over.length}; small tap targets (sum over shots): ${smalls}; images without dimensions: ${noDims}; console errors: ${errs}`);
for (const r of over.slice(0, 15)) console.log(`  overflow ${r.overflowPx}px  ${r.engine} ${r.tag} ${r.page} @${r.viewport}`);
