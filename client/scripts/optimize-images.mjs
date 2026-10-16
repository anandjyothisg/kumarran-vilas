// Converts PNG/JPEG files in public/images to right-sized WebP and removes the
// originals. Safe to re-run: files that are already WebP are left alone.
//
//   npm run optimize-images
//
// Drop a new PNG/JPEG into public/images, run this, then reference the .webp.
import { readdir, unlink, stat } from 'node:fs/promises';
import { join, extname, basename, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images');

// Longest edge (px) each file is shown at, roughly 2x its largest CSS size.
const MAX_EDGE = [
  [/^banner\d/, 1920],
  [/^(Crowd|1940_image|workers)$/, 720],
  [/^Old_shop$/, 1100],
  [/^stagebg$/, 1600],
  [/^logo_foot$/, 400],
  [/^85_years$/, 600],
  [/^om_symbol$/, 512],
];
const DEFAULT_MAX_EDGE = 900; // product photography

// Generated outputs that must stay in their own format.
const KEEP = new Set(['favicon-32', 'apple-touch-icon', 'og-image']);

const maxEdgeFor = (name) => MAX_EDGE.find(([re]) => re.test(name))?.[1] ?? DEFAULT_MAX_EDGE;

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

const kb = (n) => `${Math.round(n / 1024)} KB`;
let before = 0;
let after = 0;

for await (const file of walk(root)) {
  const ext = extname(file).toLowerCase();
  if (!['.png', '.jpg', '.jpeg'].includes(ext)) continue;

  const name = basename(file, extname(file));
  if (KEEP.has(name)) continue;
  const edge = maxEdgeFor(name);
  const out = join(dirname(file), `${name}.webp`);
  const resize = { width: edge, height: edge, fit: 'inside', withoutEnlargement: true };

  await sharp(file).resize(resize).webp({ quality: 78, alphaQuality: 90, effort: 5 }).toFile(out);

  // Hero banners also get a half-width file for phones.
  if (/^banner\d/.test(name)) {
    await sharp(file)
      .resize({ width: 960, withoutEnlargement: true })
      .webp({ quality: 75, effort: 5 })
      .toFile(join(dirname(file), `${name}-960.webp`));
  }

  // Favicon, touch icon and the social-sharing card are derived once.
  if (name === 'om_symbol') {
    await sharp(file).resize({ width: 32, height: 32, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(join(root, 'favicon-32.png'));
    await sharp(file).resize({ width: 180, height: 180, fit: 'contain', background: '#FFF8E7' }).png().toFile(join(root, 'apple-touch-icon.png'));
  }
  if (name === 'banner1') {
    await sharp(file).resize({ width: 1200, height: 630, fit: 'cover' }).jpeg({ quality: 80, mozjpeg: true }).toFile(join(root, 'og-image.jpg'));
  }

  const [{ size: inSize }, { size: outSize }] = await Promise.all([stat(file), stat(out)]);
  before += inSize;
  after += outSize;
  await unlink(file);
  console.log(`${relative(root, file)}: ${kb(inSize)} -> ${kb(outSize)}`);
}

console.log(`\nTotal: ${kb(before)} -> ${kb(after)}`);
