// Timeline of the loader on a throttled connection (Chromium, CDP): when does the overlay mount
// relative to navigation start? Used for reports/LOADER_DIAGNOSIS.md.
//   node scripts/loader-throttled.mjs [baseUrl]   (default: serves build/client on :4415)
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
const PORT = 4415;
const base = process.argv[2] ?? `http://localhost:${PORT}`;
const server = process.argv[2] ? null : spawn(process.execPath, ['scripts/serve-build.mjs', String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
const PROFILES = { 'no throttling': null, 'fast 4G (9 Mbit/s, 170 ms)': [9 * 125000, 170], 'slow 4G (1.6 Mbit/s, 150 ms)': [200000, 150], '3G (400 kbit/s, 300 ms)': [50000, 300] };
const browser = await chromium.launch();
for (const [name, p] of Object.entries(PROFILES)) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: UA, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    window.__ev = [];
    const log = (w) => window.__ev.push(`${Math.round(performance.now())}ms ${w}`);
    let had = false, ov = false;
    const chk = () => {
      const root = document.documentElement; if (!root) return; const h = root.classList.contains('splash'); const o = !!document.querySelector('[class*="z-[100]"],[data-splash]:not([hidden])');
      if (h !== had) { had = h; log(h ? 'html.splash ON' : 'html.splash OFF'); }
      if (o !== ov) { ov = o; log(o ? 'overlay present' : 'overlay gone'); }
    };
    setInterval(chk, 20);
  });
  const page = await ctx.newPage();
  if (p) { const cdp = await ctx.newCDPSession(page); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, downloadThroughput: p[0], uploadThroughput: p[0], latency: p[1] }); }
  await page.route(/onrender\.com|groq/, (r) => r.fulfill({ status: 503, body: 'stub' }));
  await page.goto(base + '/', { waitUntil: 'commit' });
  await page.waitForTimeout(6500);
  console.log(name.padEnd(30), JSON.stringify(await page.evaluate(() => window.__ev)));
  await ctx.close();
}
await browser.close();
server?.kill();
