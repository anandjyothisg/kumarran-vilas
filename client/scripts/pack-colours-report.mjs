// Writes docs/BRAND_COLOURS_FROM_PACK.md (swatches as an SVG file, hex values, WCAG ratios)
// from the tokens in src/palettes/base.css. Run after scripts/sample-pack-colours.mjs.
import fs from 'node:fs';
const css = fs.readFileSync('src/palettes/base.css', 'utf8');
const T = Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2].toLowerCase()]));
const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hex = (n) => (n.startsWith('#') ? n : T[n]);
const ROLES = [
  ['pack-blue', 'The blue of the ribbon that carries the brand name (KUMARRAN VILAS / குமரன் விலாஸ்) at the top of every pack. Largest blue cluster.'],
  ['pack-blue-deep', 'The deeper blue at the lower edge and folds of the same ribbon. Used as the loader and page-curtain ground (white text passes AA).'],
  ['pack-blue-light', 'The pale blue highlight along the top of the ribbon. Used for the soft wave lines.'],
  ['pack-yellow', 'The main yellow field of the pack. Largest yellow cluster. Chat launcher, header, send button, loader progress bar.'],
  ['pack-yellow-soft', 'The lighter yellow where light hits the pack face. Hover state.'],
  ['pack-yellow-deep', 'The darker, orange-leaning yellow in the folds and edges of the pack. Pressed state and rings.'],
];
const PAIRS = [
  ['ink', 'pack-yellow', 4.5, 'chat header text, launcher icon and label, send button, user bubble'],
  ['ink', 'pack-yellow-soft', 4.5, 'launcher hover'],
  ['ink', 'pack-yellow-deep', 4.5, 'pressed state'],
  ['#ffffff', 'pack-blue-deep', 4.5, 'loader and curtain lettering, normal text'],
  ['#ffffff', 'pack-blue', 3, 'large text only on the brighter blue (not used for body text)'],
  ['pack-yellow', 'pack-blue-deep', 3, 'progress bar against the loader ground (non-text, 3:1)'],
  ['pack-blue-light', 'pack-blue-deep', 1.5, 'wave lines: decorative only, no information'],
  ['pack-yellow', 'ink', 4.5, 'yellow on maroon ink surfaces'],
  ['ink', 'paper', 4.5, 'AI chat bubble text'],
  ['pack-blue-deep', 'paper', 4.5, 'blue as text on paper'],
];
const rows = PAIRS.map(([f, b, need, what]) => { const r = ratio(hex(f), hex(b)); return `| ${f} on ${b} | ${r.toFixed(2)}:1 | ${need}:1 | ${r >= need ? 'pass' : '**FAIL**'} | ${what} |`; });
const sw = ROLES.map(([n], i) => `<rect x="${i * 150 + 10}" y="10" width="140" height="90" rx="6" fill="${T[n]}"/><text x="${i * 150 + 80}" y="125" font-family="sans-serif" font-size="12" text-anchor="middle">${n}</text><text x="${i * 150 + 80}" y="142" font-family="sans-serif" font-size="12" text-anchor="middle">${T[n]}</text>`).join('');
fs.writeFileSync('../docs/brand-colours-swatches.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 910 155" width="910" height="155"><rect width="910" height="155" fill="#fff"/>${sw}</svg>\n`);
const md = `# Brand colours sampled from the Viboothi pack

![Swatches](brand-colours-swatches.svg)

Sampled, not guessed: \`client/scripts/sample-pack-colours.mjs\` reads the pack photos (\`public/images/specialvibuthi/01\`, \`regularvibuthi/01\`, \`ppvibuthi/01\`, \`standupvibuthi/01\`, \`specialvibuthi/03\`, \`regularvibuthi/05\`), keeps the pixels in each hue family (blue ribbon, yellow field) and runs k-means (k = 4) per family. Each token below is one of those cluster centres, taken from the largest cluster for the main colour and from the lightest or darkest cluster for the soft, deep and light roles. Re-run the script to see all clusters and their share.

Packs are photographed, so the sampled values carry the saturation of the photos (the blue is a vivid cobalt). They are the closest honest match to the pack; the owner can substitute exact print values (Pantone or CMYK from the pack artwork) in \`src/palettes/base.css\` and nothing else changes.

| Token | Hex | Where on the pack |
|---|---|---|
${ROLES.map(([n, w]) => `| \`${n}\` | \`${T[n]}\` | ${w} |`).join('\n')}

Other tones on the pack, sampled the same way but not tokenised (listed for later use): green footer band \`#049013\`, \`#0a8941\`; magenta ring around the deity picture \`#f1085b\`.

## Contrast (WCAG 2.1)

| Pair | Ratio | Needed | Result | Used for |
|---|---|---|---|---|
${rows.join('\n')}

Text on the new surfaces is maroon ink or white, never yellow on white. Status and errors never depend on these colours alone.
`;
fs.writeFileSync('../docs/BRAND_COLOURS_FROM_PACK.md', md);
console.log(rows.join('\n'));
