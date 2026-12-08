// Records a frame sequence of the loading animation: the current build (with
// ?__splash=1 to force it past the bot/automation exclusions) and, if present,
// the ORIGINAL first version built into client/dist (served with SPA fallback).
//   node scripts/loader-frames.mjs     -> reports/visual/loader/<engine>/<set>-<WxH>-<ms>.png + sheet
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium, firefox, webkit } from 'playwright';
import sharp from 'sharp';

const out = path.resolve('..', 'reports', 'visual', 'loader');
const TIMES = [150, 1000, 2400, 3300, 3700, 4600];
const VPS = [[390, 844], [1440, 900]];
const server = spawn(process.execPath, ['scripts/serve-build.mjs', '4392'], { stdio: 'ignore' });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
const origDist = path.resolve('dist');
let orig;
if (fs.existsSync(path.join(origDist, 'index.html'))) {
  orig = http.createServer((q, s) => {
    const p = decodeURIComponent(q.url.split('?')[0]);
    let f = path.join(origDist, p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(origDist, 'index.html');
    s.writeHead(200, { 'content-type': types[path.extname(f)] || 'text/plain' });
    s.end(fs.readFileSync(f));
  }).listen(4393);
}
await new Promise((r) => setTimeout(r, 1200));

const rows = [];
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await engine.launch();
    for (const [w, h] of VPS) {
      for (const [set, url] of [['original', 'http://localhost:4393/'], ['restored', 'http://localhost:4392/?__splash=1']]) {
        if (set === 'original' && !orig) continue;
        const ctx = await browser.newContext({ viewport: { width: w, height: h } });
        const page = await ctx.newPage();
        const t0 = Date.now();
        await page.goto(url, { waitUntil: 'domcontentloaded' });
        const dir = path.join(out, name);
        fs.mkdirSync(dir, { recursive: true });
        const files = [];
        for (const t of TIMES) {
          const wait = t - (Date.now() - t0);
          if (wait > 0) await page.waitForTimeout(wait);
          const f = path.join(dir, `${set}-${w}x${h}-${t}.png`);
          try {
            await page.screenshot({ path: f, animations: 'allow', caret: 'initial' });
          } catch (e) {
            await page.waitForTimeout(300);
            await page.screenshot({ path: f }).catch(() => console.log('frame failed', name, set, t, String(e.message).slice(0, 60)));
          }
          if (fs.existsSync(f)) files.push(f);
        }
        rows.push({ engine: name, set, vp: `${w}x${h}`, files });
        await ctx.close();
      }
    }
    await browser.close();
  }
  // contact sheet per engine/viewport: original row over restored row
  for (const engine of ['chromium', 'firefox', 'webkit']) {
    for (const [w, h] of VPS) {
      const sets = rows.filter((r) => r.engine === engine && r.vp === `${w}x${h}`);
      const tw = w > 800 ? 300 : 150;
      const th = Math.round((tw * h) / w);
      const comps = [];
      for (const [ri, r] of sets.entries()) {
        for (const [ci, f] of r.files.entries()) {
          comps.push({ input: await sharp(f).resize(tw, th).png().toBuffer(), left: ci * (tw + 6), top: ri * (th + 6) });
        }
      }
      await sharp({ create: { width: TIMES.length * (tw + 6), height: sets.length * (th + 6), channels: 3, background: '#888' } })
        .composite(comps).png().toFile(path.join(out, `sheet-${engine}-${w}x${h}.png`));
    }
  }
  console.log('frames written to reports/visual/loader/ (rows: original, restored; columns:', TIMES.join(', '), 'ms)');
} finally {
  server.kill();
  orig?.close();
}
process.exit(0);
