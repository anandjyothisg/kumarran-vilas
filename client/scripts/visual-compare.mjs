// Compares two runs of visual-matrix.mjs:  node scripts/visual-compare.mjs before after
// Writes reports/visual/compare-<a>-<b>/summary.json, summary.md (text, commit it
// if useful) and contact sheets (before | after | diff) as PNG (git-ignored).
import fs from 'node:fs';
import path from 'node:path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import sharp from 'sharp';

const [a = 'before', b = 'after'] = process.argv.slice(2);
const root = path.resolve('..', 'reports', 'visual');
const out = path.join(root, `compare-${a}-${b}`);
fs.mkdirSync(path.join(out, 'sheets'), { recursive: true });

const metricsA = JSON.parse(fs.readFileSync(path.join(root, a, 'metrics.json'), 'utf8'));
const metricsB = JSON.parse(fs.readFileSync(path.join(root, b, 'metrics.json'), 'utf8'));
const key = (r) => `${r.engine}|${r.file}`;
const mapB = new Map(metricsB.map((r) => [key(r), r]));

const rows = [];
for (const ra of metricsA) {
  const rb = mapB.get(key(ra));
  if (!rb) continue;
  const fa = path.join(root, a, ra.engine, ra.file);
  const fb = path.join(root, b, rb.engine, rb.file);
  const pa = PNG.sync.read(fs.readFileSync(fa));
  const pb = PNG.sync.read(fs.readFileSync(fb));
  const row = { engine: ra.engine, file: ra.file, page: ra.page, viewport: ra.viewport, tag: ra.tag, heightBefore: pa.height, heightAfter: pb.height };
  const w = Math.min(pa.width, pb.width);
  const h = Math.min(pa.height, pb.height);
  // Compare the overlapping top-left region; height differences are reported separately.
  const crop = (p) => { const c = new PNG({ width: w, height: h }); PNG.bitblt(p, c, 0, 0, w, h, 0, 0); return c; };
  const ca = crop(pa), cb = crop(pb);
  const diff = new PNG({ width: w, height: h });
  const changed = pixelmatch(ca.data, cb.data, diff.data, w, h, { threshold: 0.1 });
  row.changedPct = +(changed / (w * h) * 100).toFixed(2);
  rows.push(row);
  row._diff = diff;
}

// Contact sheets: before | after | diff, for the main pages at three sizes (chromium).
const sheetViews = new Set(['375x812', '768x1024', '1440x900']);
for (const r of rows.filter((x) => x.engine === 'chromium' && x.tag === 'base' && sheetViews.has(x.viewport))) {
  const maxH = 2400;
  const read = async (f, resizeW) => {
    const resized = await sharp(f).resize({ width: resizeW }).png().toBuffer();
    const meta = await sharp(resized).metadata();
    return sharp(resized).extract({ left: 0, top: 0, width: resizeW, height: Math.min(maxH, meta.height) }).png().toBuffer();
  };
  const [vw] = r.viewport.split('x').map(Number);
  const tw = vw > 1000 ? 640 : 360;
  const fa = path.join(root, a, r.engine, r.file), fb = path.join(root, b, r.engine, r.file);
  const ba = await read(fa, tw), bb = await read(fb, tw);
  const bd = await sharp(PNG.sync.write(r._diff)).resize({ width: tw }).png().toBuffer();
  const hs = await Promise.all([ba, bb, bd].map(async (x) => (await sharp(x).metadata()).height));
  const H = Math.max(...hs);
  await sharp({ create: { width: tw * 3 + 20, height: H, channels: 3, background: '#ffffff' } })
    .composite([{ input: ba, left: 0, top: 0 }, { input: bb, left: tw + 10, top: 0 }, { input: bd, left: tw * 2 + 20, top: 0 }])
    .png().toFile(path.join(out, 'sheets', `${r.page}-${r.viewport}.png`));
}

// eslint-disable-next-line no-unused-vars
const clean = rows.map(({ _diff, ...r }) => r);
fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(clean, null, 1));
const sum = (arr, f) => arr.reduce((n, r) => n + f(r), 0);
const sizeA = sum(metricsA, (r) => r.smallTapTargets.length), sizeB = sum(metricsB, (r) => r.smallTapTargets.length);
const overA = metricsA.filter((r) => r.overflowPx > 0).length, overB = metricsB.filter((r) => r.overflowPx > 0).length;
const md = [
  `# Visual comparison ${a} vs ${b}`,
  '',
  `Shots compared: ${clean.length}. Overflow cases: ${overA} to ${overB}. Small tap targets (sum over shots): ${sizeA} to ${sizeB}.`,
  `Console errors: ${sum(metricsA, (r) => r.errors.length)} to ${sum(metricsB, (r) => r.errors.length)}.`,
  '',
  '| page | engine | viewport | tag | changed % | height before | height after |',
  '|---|---|---|---|---|---|---|',
  ...clean.filter((r) => r.engine === 'chromium' && r.tag === 'base').sort((x, y) => y.changedPct - x.changedPct).slice(0, 40)
    .map((r) => `| ${r.page} | ${r.engine} | ${r.viewport} | ${r.tag} | ${r.changedPct} | ${r.heightBefore} | ${r.heightAfter} |`),
].join('\n');
fs.writeFileSync(path.join(out, 'summary.md'), md + '\n');
console.log(md.split('\n').slice(0, 6).join('\n'));
console.log(`details: reports/visual/compare-${a}-${b}/`);
