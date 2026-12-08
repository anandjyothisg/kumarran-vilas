// Screenshots the chat's offline/error state normally and through deuteranopia and
// protanopia filters, to show that status and errors are never conveyed by red vs
// green alone (each has a text label and an icon). The chat server is NEVER contacted:
// requests to it are aborted, which is also what produces the offline state.
//   node scripts/colour-blind-check.mjs  -> reports/visual/colour-blind/
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const out = path.resolve('..', 'reports', 'visual', 'colour-blind');
fs.mkdirSync(out, { recursive: true });
const server = spawn(process.execPath, ['scripts/serve-build.mjs', '4395'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));
const FILTERS = {
  normal: null,
  deuteranopia: '0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0',
  protanopia: '0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0',
};
const browser = await chromium.launch();
for (const [name, matrix] of Object.entries(FILTERS)) {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await page.route(/onrender\.com/, (r) => r.abort());
  await page.goto('http://localhost:4395/products/special-javvathu-scented-viboothi', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /chat with rani/i }).click();
  await page.waitForTimeout(1500);
  if (matrix) {
    await page.evaluate((m) => {
      document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute"><filter id="cb"><feColorMatrix type="matrix" values="${m}"/></filter></svg>`);
      document.documentElement.style.filter = 'url(#cb)';
    }, matrix);
  }
  await page.screenshot({ path: path.join(out, `chat-offline-${name}.png`) });
  const text = await page.locator('[role="dialog"]').innerText();
  console.log(name, '->', /offline/i.test(text) ? 'text label "offline" present' : 'NO TEXT LABEL');
}
await browser.close();
server.kill();
