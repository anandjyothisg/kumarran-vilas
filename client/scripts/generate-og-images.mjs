// Generates one 1200x630 social-share image per product (and per category page's
// first product is not needed) into public/og/<slug>.jpg. The product photo is
// the real photo, placed on a plate tinted from its own colour, with the logo.
// The source photos are small (about 350 px), so the product is shown at a
// modest size instead of being blown up. Originals are never touched.
//   npm run og-images
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { products } from '../src/data/products.js';

const W = 1200;
const H = 630;
const outDir = path.resolve('public/og');
fs.mkdirSync(outDir, { recursive: true });

const logo = await sharp(path.resolve('public/images/logo_foot.webp')).resize({ width: 420 }).png().toBuffer();

for (const product of products) {
  const photoPath = path.resolve('public' + (product.stage ?? product.images[0]));
  const photo = await sharp(photoPath)
    .resize({ width: 480, height: 480, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  const tint = product.tint ?? '#f3ead6';
  const plate = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
       <rect width="${W}" height="${H}" fill="#4a1610"/>
       <rect x="560" y="45" width="595" height="540" rx="10" fill="${tint}"/>
       <rect x="80" y="420" width="420" height="3" fill="#c9a24b"/>
     </svg>`,
  );
  await sharp(plate)
    .composite([
      { input: photo, left: 560 + Math.round((595 - 480) / 2), top: 45 + Math.round((540 - 480) / 2) },
      { input: logo, left: 80, top: 255 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(outDir, `${product.slug}.jpg`));
}
console.log(`${products.length} images -> public/og/`);
