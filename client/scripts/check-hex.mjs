// Fails on hard-coded hex colours in src/ outside the allow-list below.
// Colours belong in src/palettes/*.css as @theme tokens and are used as
// Tailwind utilities (bg-footer) or var(--color-*). Run by `npm run lint`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../src/', import.meta.url));
const ALLOW = {
  'palettes/': 'the token files themselves',
  'index.css': 'font fallbacks and the print layer use literal colours by design',
  'components/LoadingPage.jsx': 'the original loader artwork palette (restored byte-for-byte); only its progress highlight was moved to a token',
  'data/products.js': 'per-product card tint, sampled from each product photo background (artwork, not UI chrome)',
  'config/site.js': 'themeColor goes into <meta name="theme-color">, which cannot reference CSS variables',
};
const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const bad = [];
const walk = (d) => {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const full = path.join(d, f.name);
    if (f.isDirectory()) { walk(full); continue; }
    if (!/\.(jsx?|css)$/.test(f.name)) continue;
    const rel = path.relative(ROOT, full).split(path.sep).join('/');
    if (Object.keys(ALLOW).some((a) => rel === a || (a.endsWith('/') && rel.startsWith(a)))) continue;
    fs.readFileSync(full, 'utf8').split('\n').forEach((line, i) => {
      // ignore URL fragments (href="#top") and CSS ids: require a hex that has a digit or is 3/6/8 long and is not an anchor
      for (const m of line.matchAll(HEX)) {
        const h = m[0].slice(1);
        if (![3, 4, 6, 8].includes(h.length)) continue;
        if (/^[a-zA-Z]+$/.test(h) && !/^[a-fA-F]+$/.test(h)) continue;
        if (line[m.index - 1] === '"' && /href|to=|id=/.test(line.slice(0, m.index))) continue;
        bad.push(`${rel}:${i + 1}: ${m[0]}`);
      }
    });
  }
};
walk(ROOT);
if (bad.length) {
  console.error('Hard-coded hex colours outside the allow-list (use a token from src/palettes, or extend ALLOW in scripts/check-hex.mjs with a reason):\n' + bad.join('\n'));
  process.exit(1);
}
console.log('check-hex: ok (allow-list: ' + Object.keys(ALLOW).join(', ') + ')');
