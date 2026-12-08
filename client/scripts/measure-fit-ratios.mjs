// Measures the "width / font-size" ratios used by FitText (src/components/NameBand.jsx)
// for the loaded font. Re-run if the font, weight or letter-spacing changes:
//   npm run build && node scripts/measure-fit-ratios.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const PORT = 4398;
const server = spawn(process.execPath, ['scripts/serve-build.mjs', String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));
const executablePath = process.env.CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => fs.existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
try {
  for (const [label, width] of [['two-line (phones)', 375], ['one-line (desktop)', 1440]]) {
    const page = await browser.newPage();
    await page.setViewport({ width, height: 900 });
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    const result = await page.evaluate(() => {
      const h1 = document.querySelector('h1 [aria-hidden="true"]');
      const lines = [...h1.querySelectorAll('.letter-rise')].map((l) => l.parentElement).filter((v, i, a) => a.indexOf(v) === i && v.offsetParent);
      // Measure with the animation transform ignored: width is unaffected by translateY.
      return lines.map((l) => ({ text: l.textContent, ratio: l.getBoundingClientRect().width / parseFloat(getComputedStyle(l).fontSize) }));
    });
    console.log(label, JSON.stringify(result));
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}
