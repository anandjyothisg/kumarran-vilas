// Measures the size-adjust / ascent / descent overrides for the "Plus Jakarta
// Fallback" @font-face in src/index.css (Arial standing in for the web font).
//   npm run build && node scripts/measure-fallback-font.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const PORT = 4397;
const server = spawn(process.execPath, ['scripts/serve-build.mjs', String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));
const executablePath = process.env.CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => fs.existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage();
  await page.goto(`http://localhost:${PORT}/faq`, { waitUntil: 'networkidle0' });
  const r = await page.evaluate(async () => {
    await document.fonts.load('400 100px "Plus Jakarta Sans"');
    const c = document.createElement('canvas').getContext('2d');
    const sample = 'The quick brown fox jumps over the lazy dog. Viboothi, sandal and pooja products from Palani since 1940. 0123456789';
    const measure = (family) => {
      c.font = `400 100px ${family}`;
      const m = c.measureText(sample);
      return { w: m.width, asc: m.fontBoundingBoxAscent, desc: m.fontBoundingBoxDescent };
    };
    return { web: measure('"Plus Jakarta Sans"'), arial: measure('Arial') };
  });
  const sizeAdjust = r.web.w / r.arial.w;
  const pct = (v) => `${((v / 100) / sizeAdjust * 100).toFixed(1)}%`;
  console.log(JSON.stringify(r));
  console.log(`size-adjust: ${(sizeAdjust * 100).toFixed(1)}%; ascent-override: ${pct(r.web.asc)}; descent-override: ${pct(r.web.desc)}; line-gap-override: 0%`);
} finally {
  await browser.close();
  server.kill();
}
