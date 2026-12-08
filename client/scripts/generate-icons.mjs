// Generates the favicon / app icon set in /public from the brand symbol
// (public/images/om_symbol.webp). Originals are never touched.
//   npm run icons
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const publicDir = path.resolve('public');
const source = path.join(publicDir, 'images', 'om_symbol.webp');
const BG = { r: 0x4a, g: 0x16, b: 0x10, alpha: 1 }; // brand maroon

// The symbol is tall (405x512), so it is fitted inside a padded square.
async function icon(size, padFraction) {
  const inner = Math.round(size * (1 - padFraction * 2));
  const symbol = await sharp(source).resize(inner, inner, { fit: 'inside' }).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: BG } })
    .composite([{ input: symbol, gravity: 'centre' }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

const outputs = {
  'favicon-32.png': await icon(32, 0.06),
  'apple-touch-icon.png': await icon(180, 0.12),
  'icon-192.png': await icon(192, 0.1),
  'icon-512.png': await icon(512, 0.1),
  // Maskable icons need the artwork inside the central 80% "safe zone".
  'icon-maskable-512.png': await icon(512, 0.2),
};
for (const [name, buf] of Object.entries(outputs)) fs.writeFileSync(path.join(publicDir, name), buf);

// favicon.ico: an ICO container holding one PNG (valid in every current browser).
const png = await icon(48, 0.06);
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // image count
header.writeUInt8(48, 6); // width
header.writeUInt8(48, 7); // height
header.writeUInt16LE(1, 10); // colour planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(png.length, 14); // image size
header.writeUInt32LE(22, 18); // image offset
fs.writeFileSync(path.join(publicDir, 'favicon.ico'), Buffer.concat([header, png]));

console.log('icons written to public/: ' + [...Object.keys(outputs), 'favicon.ico'].join(', '));
