// Screenshots of the chat launcher (closed) and the chat panel (open) of the BUILT site.
//   node scripts/chat-shots.mjs <label>   -> reports/visual/chat/<label>-{390x844,1440x900}-{closed,open}.png
// The chat API is never called: the health request is answered by a stub route.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { chromium } from 'playwright';
const label = process.argv[2] ?? 'after';
const PORT = 4412;
const server = spawn(process.execPath, ['scripts/serve-build.mjs', String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));
fs.mkdirSync('../reports/visual/chat', { recursive: true });
const browser = await chromium.launch();
for (const [w, h] of [[390, 844], [1440, 900]]) {
  for (const path of ['/', '/products/special-javvathu-scented-viboothi']) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await ctx.route(/onrender\.com|groq/, (r) => r.fulfill({ status: 503, body: 'stubbed' }));
    await ctx.addInitScript(() => sessionStorage.setItem('pkv-splash', '1'));
    const page = await ctx.newPage();
    await page.goto(`http://localhost:${PORT}${path}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    const tag = path === '/' ? 'home' : 'product';
    await page.screenshot({ path: `../reports/visual/chat/${label}-${w}x${h}-${tag}-closed.png` });
    if (tag === 'home') {
      await page.getByRole('button', { name: /Chat with Rani/ }).click();
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `../reports/visual/chat/${label}-${w}x${h}-open.png` });
    }
    await ctx.close();
  }
}
await browser.close();
server.kill();
