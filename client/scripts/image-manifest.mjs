// Writes src/data/image-dims.json: the intrinsic width/height of every image
// under public/images, so <img> tags can carry real width/height attributes
// (reserves space, prevents layout shift). Run after adding or replacing images:
//   npm run images:manifest
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve('public');
const dims = {};

function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full);
    else if (/\.(webp|png|jpe?g|avif)$/i.test(name)) files.push(full);
  }
}
const files = [];
walk(path.join(root, 'images'));

for (const file of files.sort()) {
  const { width, height } = await sharp(file).metadata();
  dims['/' + path.relative(root, file).split(path.sep).join('/')] = [width, height];
}

const body = Object.entries(dims)
  .map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)}`)
  .join(',\n');
fs.writeFileSync(path.resolve('src/data/image-dims.json'), `{\n${body}\n}\n`);
console.log(`${files.length} images -> src/data/image-dims.json`);
