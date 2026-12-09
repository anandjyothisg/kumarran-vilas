// Generators for the crawler-facing files: robots.txt, sitemap.xml (with image
// sitemap entries) and llms.txt. Every value comes from the same data modules
// as the pages and JSON-LD, so nothing can drift apart.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { SITE, absoluteUrl } from '../../src/config/site.js';
import { categories } from '../../src/data/categories.js';
import { indexablePages, shopPaths } from '../../src/data/pages.js';
import { formatInr, getLowestMrp, productName, productPath, products } from '../../src/data/products.js';

const root = path.resolve(import.meta.dirname, '..', '..');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** ISO date (YYYY-MM-DD) of the last commit touching `file`, or today if the file has uncommitted changes. null if unknown. */
function lastModified(file) {
  try {
    const git = (args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (git(['status', '--porcelain', '--', file])) return new Date().toISOString().slice(0, 10);
    const iso = git(['log', '-1', '--format=%cI', '--', file]);
    return iso ? iso.slice(0, 10) : null;
  } catch {
    return null; // no git available: omit lastmod rather than invent one
  }
}

// ---------------------------------------------------------------------------

// Search engines and AI assistants/search are all allowed. Training-only crawlers
// (GPTBot, Google-Extended, CCBot, ...) are an OWNER POLICY CHOICE: they are
// allowed by default here and listed separately so the choice is visible.
export const SEARCH_AND_ASSISTANT_BOTS = [
  'Googlebot', 'Googlebot-Image', 'Bingbot', 'DuckDuckBot', 'Applebot', 'YandexBot',
  'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'meta-externalagent', 'Amazonbot',
];
export const TRAINING_BOTS = ['GPTBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'anthropic-ai', 'cohere-ai'];

export function robotsTxt() {
  // The shop screens (cart, checkout, order confirmation) are disallowed for every group.
  const deny = shopPaths.map((p) => `Disallow: ${p}`).join('\n');
  const group = (bots) => bots.map((b) => `User-agent: ${b}`).join('\n') + `\nAllow: /\n${deny}\n`;
  return `# ${SITE.brandName}: everything public may be crawled.
User-agent: *
Allow: /
${deny}

# Search engines and AI assistants / AI search
${group(SEARCH_AND_ASSISTANT_BOTS)}
# Crawlers that collect content to TRAIN models. Allowed by default (owner policy
# choice): to opt out, replace "Allow: /" with "Disallow: /" in this group.
${group(TRAINING_BOTS)}
Sitemap: ${absoluteUrl('/sitemap.xml')}
`;
}

export function sitemapXml() {
  const urls = indexablePages.map((page) => {
    const lastmod = lastModified(page.source);
    const images =
      page.kind === 'product'
        ? products
            .find((p) => productPath(p) === page.path)
            .images.map((img) => `    <image:image><image:loc>${esc(absoluteUrl(img))}</image:loc></image:image>`)
            .join('\n')
        : '';
    return `  <url>
    <loc>${esc(absoluteUrl(page.path))}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}${images ? `\n${images}` : ''}
  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join('\n')}
</urlset>
`;
}

export function llmsTxt() {
  const a = SITE.address;
  const priced = (p) => {
    const lowest = getLowestMrp(p);
    return lowest === null ? 'price on request' : `MRP from ${formatInr(lowest)}`;
  };
  return `# ${SITE.brandName}

> ${SITE.tagline}. A family-run shop in ${a.locality}, ${a.region}, India, founded in ${SITE.foundingYear} by ${SITE.founder} and now run by the third generation. Orders are placed by WhatsApp or phone; there is no online cart or payment. Delivery across India. Prices are printed MRP in INR.

## Key pages
- [Home](${absoluteUrl('/')}): the shop and its range
- [All products](${absoluteUrl('/products')}): every product with MRP
${categories.map((c) => `- [${c.name}](${absoluteUrl(c.path)}): ${c.blurb}`).join('\n')}
- [Our story](${absoluteUrl('/about')}): history since ${SITE.foundingYear}
- [Questions and answers](${absoluteUrl('/faq')}): ordering, delivery, wholesale, MRP of every pack
- [Contact](${absoluteUrl('/contact')}): address, phone, WhatsApp, map

## Products
${products.map((p) => `- [${productName(p)}](${absoluteUrl(productPath(p))}): ${priced(p)}`).join('\n')}

## Facts
- Address: ${a.streetAddress}, ${a.locality} ${a.postalCode}, ${a.region}, ${a.country}
- Phone / WhatsApp: ${SITE.primaryPhone.label}; other numbers: ${SITE.phones.filter((p) => p.tel !== SITE.primaryPhone.tel).map((p) => p.label).join(', ')}
- Email: ${SITE.email}
- Registered trade mark No. ${SITE.trademarkNo}
`;
}
