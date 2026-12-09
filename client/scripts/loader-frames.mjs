// Frame sequence of the loading screen and of the page curtain, in all three engines, at 390x844
// and 1440x900. The loader is forced with ?splash=1 (automation is otherwise excluded on purpose).
//   node scripts/loader-frames.mjs   -> reports/visual/loader/<engine>-<WxH>-<ms>.png + sheet-<engine>-<WxH>.png
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium, firefox, webkit } from 'playwright';
import sharp from 'sharp';

const out = path.resolve('..', 'reports', 'visual', 'loader');
fs.mkdirSync(out, { recursive: true });
const TIMES = [150, 1000, 2400, 3300, 3600, 4300];
const VPS = [[390, 844], [1440, 900]];
const server = spawn(process.execPath, ['scripts/serve-build.mjs', '4392'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));
for (const [name, eng] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await eng.launch();
  for (const [w, h] of VPS) {
    for (const reduced of [false, true]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
      await ctx.route(/onrender\.com|groq/, (r) => r.fulfill({ status: 503, body: 'stub' }));
      const page = await ctx.newPage();
      const t0 = Date.now();
      await page.goto('http://localhost:4392/?splash=1', { waitUntil: 'commit' });
      const files = [];
      for (const t of reduced ? [150, 900, 1500, 2200] : TIMES) {
        const wait = t - (Date.now() - t0);
        if (wait > 0) await page.waitForTimeout(wait);
        const f = path.join(out, `${name}-${w}x${h}${reduced ? '-reduced' : ''}-${t}.png`);
        await page.screenshot({ path: f }).catch(async () => { await page.waitForTimeout(300); await page.screenshot({ path: f }); });
        files.push(f);
      }
      if (!reduced) {
        // page curtain: wait for the splash to be gone, then navigate client-side
        await page.waitForTimeout(1200);
        await page.getByRole('link', { name: /^Products$/ }).first().click().catch(() => {});
        for (const t of [120, 300]) {
          await page.waitForTimeout(t === 120 ? 120 : 180);
          const f = path.join(out, `${name}-${w}x${h}-curtain-${t}.png`);
          await page.screenshot({ path: f }).catch(async () => { await page.waitForTimeout(300); await page.screenshot({ path: f }); });
          files.push(f);
        }
      }
      const tiles = await Promise.all(files.map((f) => sharp(f).resize({ height: 360 }).png().toBuffer()));
      const metas = await Promise.all(tiles.map((b) => sharp(b).metadata()));
      const W = metas.reduce((s, m) => s + m.width + 6, 0);
      let x = 0;
      await sharp({ create: { width: W, height: 360, channels: 3, background: '#888' } })
        .composite(tiles.map((b, i) => { const c = { input: b, left: x, top: 0 }; x += metas[i].width + 6; return c; }))
        .png().toFile(path.join(out, `sheet-${name}-${w}x${h}${reduced ? '-reduced' : ''}.png`));
      await ctx.close();
    }
  }
  await browser.close();
}
server.kill();
