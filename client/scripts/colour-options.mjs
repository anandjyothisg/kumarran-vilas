// Builds the site once per palette variant and screenshots five screens, so the
// owner can compare the options side by side.
//   node scripts/colour-options.mjs [--before=<path to client dir of an older build>] [--final=turmeric]
// Output (git-ignored): reports/visual/colour-options/<variant>/<screen>-<viewport>.png
// plus contact sheets: reports/visual/colour-options/sheet-<screen>-<viewport>.png
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
const beforeDir = arg('before');
const finalVariant = arg('final') ?? 'turmeric';
const out = path.resolve('..', 'reports', 'visual', 'colour-options');
const paletteFile = path.resolve('src/palette.css');
const original = fs.readFileSync(paletteFile, 'utf8');

const VARIANTS = [
  ...(beforeDir ? [{ label: '0-before', dir: path.resolve(beforeDir) }] : []),
  { label: 'A-minimal', file: 'minimal' },
  { label: 'B-turmeric', file: 'turmeric' },
  { label: 'C-marigold-tulsi', file: 'marigold-tulsi' },
];
const VIEWPORTS = [[390, 844], [1440, 900]];
const SCREENS = [
  ['home-hero', '/', async () => {}],
  ['product-listing', '/products', async (p) => p.evaluate(() => window.scrollTo(0, 520))],
  ['product-page', '/products/special-javvathu-scented-viboothi', async () => {}],
  ['faq', '/faq', async () => {}],
  ['mobile-menu', '/', async (p, vp) => { if (vp[0] < 768) { await p.getByRole('button', { name: /open main menu/i }).click(); await p.waitForTimeout(600); } }],
];

async function capture(label, cwd) {
  const server = spawn(process.execPath, ['scripts/serve-build.mjs', '4394'], { cwd, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1200));
  const browser = await chromium.launch();
  for (const vp of VIEWPORTS) {
    for (const [name, url, act] of SCREENS) {
      const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] } });
      const page = await ctx.newPage();
      await page.goto(`http://localhost:4394${url}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(900);
      await act(page, vp);
      await page.mouse.move(vp[0] / 2, vp[1] / 2);
      const dir = path.join(out, label);
      fs.mkdirSync(dir, { recursive: true });
      await page.screenshot({ path: path.join(dir, `${name}-${vp[0]}x${vp[1]}.png`) });
      await ctx.close();
    }
  }
  await browser.close();
  server.kill();
}

try {
  for (const v of VARIANTS) {
    if (v.dir) {
      await capture(v.label, v.dir);
    } else {
      fs.writeFileSync(paletteFile, original.replace(/@import "\.\/palettes\/(?!base)[\w-]+\.css";/, `@import "./palettes/${v.file}.css";`));
      execSync('npm run build', { stdio: 'ignore' });
      await capture(v.label, process.cwd());
    }
    console.log('captured', v.label);
  }
} finally {
  fs.writeFileSync(paletteFile, original.replace(/@import "\.\/palettes\/(?!base)[\w-]+\.css";/, `@import "./palettes/${finalVariant}.css";`));
}
execSync('npm run build', { stdio: 'ignore' });

// contact sheets: one row per screen/viewport, one column per variant
for (const vp of VIEWPORTS) {
  for (const [name] of SCREENS) {
    const files = VARIANTS.map((v) => path.join(out, v.label, `${name}-${vp[0]}x${vp[1]}.png`)).filter((f) => fs.existsSync(f));
    if (name === 'mobile-menu' && vp[0] >= 768) continue;
    const tw = vp[0] < 768 ? 300 : 560;
    const th = Math.round((tw * vp[1]) / vp[0]);
    const comps = await Promise.all(files.map(async (f, i) => ({ input: await sharp(f).resize(tw, th).png().toBuffer(), left: i * (tw + 8), top: 0 })));
    await sharp({ create: { width: files.length * (tw + 8), height: th, channels: 3, background: '#777' } }).composite(comps).png().toFile(path.join(out, `sheet-${name}-${vp[0]}x${vp[1]}.png`));
  }
}
console.log('done: reports/visual/colour-options/ (columns: before, A, B, C)');
