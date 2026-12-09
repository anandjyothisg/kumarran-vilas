// Samples the brand colours from the Viboothi pack photos (public/images/*vibuthi/01.webp).
// For each pixel: convert to HSL, keep the hue families we want (the blue ribbon with the
// brand name, the yellow field), then run k-means (k=4) inside each family across all packs
// and report the clusters by size. Output: docs/BRAND_COLOURS_FROM_PACK.md data (JSON on stdout).
//   node scripts/sample-pack-colours.mjs [--json]
import sharp from 'sharp';

const PACKS = ['specialvibuthi/01', 'regularvibuthi/01', 'ppvibuthi/01', 'standupvibuthi/01', 'specialvibuthi/03', 'regularvibuthi/05'];
const toHsl = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return [h, s, l];
};
const FAMILIES = {
  blue: ([h, s, l]) => h >= 190 && h <= 235 && s > 0.45 && l > 0.15 && l < 0.7,
  yellow: ([h, s, l]) => h >= 38 && h <= 52 && s > 0.8 && l > 0.4 && l < 0.7,
  green: ([h, s, l]) => h >= 120 && h <= 160 && s > 0.4 && l > 0.15 && l < 0.5,
  pink: ([h, s, l]) => (h >= 320 || h <= 345) && h >= 320 && h <= 345 && s > 0.45 && l > 0.3 && l < 0.65,
};
const pool = Object.fromEntries(Object.keys(FAMILIES).map((k) => [k, []]));
for (const f of PACKS) {
  const { data, info } = await sharp(`public/images/${f}.webp`).resize(300, 300, { fit: 'inside' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 3) {
    const px = [data[i], data[i + 1], data[i + 2]];
    const hsl = toHsl(...px);
    for (const [k, test] of Object.entries(FAMILIES)) if (test(hsl)) pool[k].push(px);
  }
}
const kmeans = (pts, k = 4, it = 25) => {
  let cs = Array.from({ length: k }, (_, i) => pts[Math.floor(((i + 0.5) * pts.length) / k)]);
  let asg = new Array(pts.length).fill(0);
  for (let n = 0; n < it; n++) {
    pts.forEach((p, i) => {
      let b = 0, bd = Infinity;
      cs.forEach((c, j) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2; if (d < bd) { bd = d; b = j; } });
      asg[i] = b;
    });
    cs = cs.map((c, j) => {
      const m = pts.filter((_, i) => asg[i] === j);
      return m.length ? [0, 1, 2].map((a) => Math.round(m.reduce((s, p) => s + p[a], 0) / m.length)) : c;
    });
  }
  const counts = cs.map((_, j) => asg.filter((a) => a === j).length);
  return cs.map((c, j) => ({ rgb: c, hex: '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''), share: counts[j] / pts.length })).sort((a, b) => b.share - a.share);
};
const out = {};
for (const k of Object.keys(pool)) out[k] = { pixels: pool[k].length, clusters: pool[k].length > 50 ? kmeans(pool[k]) : [] };
console.log(JSON.stringify(out, null, 1));
