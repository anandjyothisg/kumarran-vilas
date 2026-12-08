// WCAG contrast of every text/background pair of each palette variant.
//   node scripts/contrast.mjs            -> markdown table on stdout
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve('src/palettes');
const read = (f) => Object.fromEntries([...fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/--color-([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2].toLowerCase()]));
const base = read('base.css');
const variants = { 'A minimal': 'minimal.css', 'B turmeric': 'turmeric.css', 'C marigold-tulsi': 'marigold-tulsi.css' };
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// [foreground token or hex, background token or hex, need, what]
const PAIRS = [
  ['ink', 'paper', 4.5, 'body and headings on cards'],
  ['ink', 'paper-deep', 4.5, 'text on section ground'],
  ['muted', 'paper', 4.5, 'secondary text on cards'],
  ['muted', 'paper-deep', 4.5, 'secondary text on section ground'],
  ['muted', 'paper-sand', 4.5, 'secondary text on image plate'],
  ['accent-strong', 'paper', 4.5, 'accent text (tagline, link hover) on cards'],
  ['accent-strong', 'paper-deep', 4.5, 'accent text on footer ground'],
  ['ink-hover', 'paper', 4.5, 'link hover colour on cards'],
  ['gold-pale', 'ink', 4.5, 'badge and figures on ink'],
  ['#ffffff', 'whatsapp', 4.5, 'WhatsApp button text'],
  ['#ffffff', 'chat', 4.5, 'chat header and launcher text'],
  ['#ffffff', 'danger-strong', 4.5, 'error bubble text on its darker end'],
  ['danger-strong', 'paper', 4.5, 'error text on cards'],
  ['success', 'paper', 4.5, 'success text (online label)'],
  ['proof-icon', 'paper', 3, 'trust icons (UI, 3:1)'],
  ['focus', 'paper', 3, 'focus ring against cards (UI, 3:1)'],
  ['focus', 'paper-deep', 3, 'focus ring against section ground'],
  ['gold-line', 'paper', 1.5, 'decorative hairline (not required)'],
  ['highlight', 'paper', 1.5, 'card hover ring (decorative; the card also keeps its shadow and lift)'],
];
const out = [];
for (const [name, file] of Object.entries(variants)) {
  const t = { ...base, ...read(file) };
  const get = (k) => (k.startsWith('#') ? k : t[k]);
  out.push(`### Variant ${name}`, '', '| Pair | Ratio | Needs | Result |', '|---|---|---|---|');
  for (const [fg, bg, need, what] of PAIRS) {
    const r = ratio(get(fg), get(bg));
    out.push(`| ${what}: ${fg} ${get(fg)} on ${bg} ${get(bg)} | ${r.toFixed(2)}:1 | ${need}:1 | ${r >= need ? 'pass' : '**FAIL**'} |`);
  }
  out.push('');
}
console.log(out.join('\n'));
