// `npm run verify:seo`: crawls the BUILT site (build/client, served with the
// Vercel rules from vercel.json) and fails on SEO and routing problems. Needs a
// prior `npm run build`. Set CHROME_PATH if Chrome is not in a default place;
// set SKIP_BROWSER=1 to skip the console-error pass.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';
import { SITE, absoluteUrl } from '../src/config/site.js';
import { pages, indexablePages } from '../src/data/pages.js';
import { products } from '../src/data/products.js';

const PORT = 4399;
const BASE = `http://localhost:${PORT}`;
const RE_BLANK_LINE = /\r?\n\s*\r?\n/; // groups in robots.txt are separated by a blank line
const failures = [];
const fail = (where, msg) => failures.push(`${where}: ${msg}`);
const check = (cond, where, msg) => { if (!cond) fail(where, msg); };

const server = spawn(process.execPath, ['scripts/serve-build.mjs', String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));

const get = (p, opts = {}) => fetch(BASE + p, { redirect: 'manual', ...opts });

try {
  const docs = {};
  // ---- every page: status, head, h1, images, JSON-LD ---------------------
  for (const page of pages) {
    const res = await get(page.path);
    check(res.status === 200, page.path, `status ${res.status}, expected 200`);
    const html = await res.text();
    const root = parse(html);
    docs[page.path] = { html, root };
    if (page.kind === 'shop') {
      // Shop screens: noindex + nofollow, no canonical, no structured data, not in sitemap (checked below), disallowed in robots.txt.
      const r = root.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '';
      check(/noindex/.test(r) && /nofollow/.test(r), page.path, `shop page robots meta "${r}" must be noindex, nofollow`);
      check(root.querySelectorAll('link[rel="canonical"]').length === 0, page.path, 'shop page must have no canonical');
      check(root.querySelectorAll('script[type="application/ld+json"]').length === 0, page.path, 'shop page must have no JSON-LD');
      check(root.querySelectorAll('h1').length === 1, page.path, 'shop page needs exactly one h1');
      continue;
    }
    const title = root.querySelector('title')?.text.trim();
    const desc = root.querySelector('meta[name="description"]')?.getAttribute('content');
    const canon = root.querySelectorAll('link[rel="canonical"]');
    const robots = root.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '';
    check(title && title.length >= 20 && title.length <= 70, page.path, `title length ${title?.length}: "${title}"`);
    check(desc && desc.length >= 50 && desc.length <= 170, page.path, `description length ${desc?.length}`);
    check(canon.length === 1 && canon[0].getAttribute('href') === absoluteUrl(page.path), page.path, `canonical is ${canon.map((c) => c.getAttribute('href'))}`);
    check(root.querySelectorAll('h1').length === 1, page.path, `${root.querySelectorAll('h1').length} h1 elements`);
    check(page.indexable ? !/noindex/.test(robots) : /noindex/.test(robots), page.path, `robots meta "${robots}" does not match indexable=${page.indexable}`);
    check(root.querySelector('html')?.getAttribute('lang') === SITE.lang, page.path, 'html lang');
    check(!/aria-hidden="true"[^>]*>\s*<(header|main)/.test(html), page.path, 'app shell is aria-hidden');
    for (const img of root.querySelectorAll('img')) check(img.hasAttribute('alt'), page.path, `img without alt: ${img.getAttribute('src')}`);
    // JSON-LD
    const blocks = root.querySelectorAll('script[type="application/ld+json"]');
    check(blocks.length >= 1, page.path, 'no JSON-LD');
    const types = [];
    for (const b of blocks) {
      let json;
      try { json = JSON.parse(b.text); } catch (e) { fail(page.path, `JSON-LD parse error: ${e.message}`); continue; }
      for (const n of json['@graph'] ?? [json]) {
        types.push(n['@type']);
        if (n['@type'] === 'Product') {
          check(n.name && n.image?.length && n.description && n.brand?.name && n.sku, page.path, 'Product missing name/image/description/brand/sku');
          for (const o of n.offers ?? []) check(typeof o.price === 'number' && o.priceCurrency === 'INR' && o.url, page.path, 'Offer missing price/priceCurrency/url');
        }
        if (n['@type'] === 'Store') check(n.name && n.address?.streetAddress && n.telephone?.length, page.path, 'Store missing name/address/telephone');
        if (n['@type'] === 'Organization') check(n.name && n.url && n.logo, page.path, 'Organization missing name/url/logo');
        if (n['@type'] === 'BreadcrumbList') check(n.itemListElement?.length >= 2, page.path, 'BreadcrumbList too short');
      }
    }
    if (page.kind === 'product') {
      const p = products.find((x) => `/products/${x.slug}` === page.path);
      check(types.includes('Product') && types.includes('BreadcrumbList'), page.path, 'product page needs Product + BreadcrumbList');
      check(root.text.toLowerCase().includes(p.name.toLowerCase()), page.path, 'product name not visible');
      if (p.mrp) check(root.querySelectorAll('table').length >= 1, page.path, 'no MRP table');
    }
    if (page.path !== '/') check(types.includes('BreadcrumbList'), page.path, 'no BreadcrumbList');
  }

  // ---- duplicates ---------------------------------------------------------
  for (const [label, sel, attr] of [['title', 'title', null], ['description', 'meta[name="description"]', 'content']]) {
    const seen = new Map();
    for (const [p, { root }] of Object.entries(docs)) {
      const v = attr ? root.querySelector(sel)?.getAttribute(attr) : root.querySelector(sel)?.text;
      if (seen.has(v)) fail(p, `duplicate ${label} with ${seen.get(v)}`);
      seen.set(v, p);
    }
  }

  // ---- internal links and anchors ---------------------------------------------
  const okPaths = new Set(pages.map((p) => p.path));
  for (const [p, { root }] of Object.entries(docs)) {
    for (const a of root.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href');
      if (/^(https?:|mailto:|tel:|javascript:)/.test(href)) continue;
      const [target, hash] = href.split('#');
      const dest = target === '' ? p : target;
      check(okPaths.has(dest), p, `broken internal link ${href}`);
      if (hash && okPaths.has(dest)) check(docs[dest]?.root.querySelector(`#${hash}`), p, `missing anchor ${href}`);
      check(a.text.trim() || a.getAttribute('aria-label') || a.querySelector('img[alt]'), p, `link without text: ${href}`);
      check(!/^(click here|here|read more)$/i.test(a.text.trim()), p, `non-descriptive link text on ${href}`);
    }
  }

  // ---- 404 behaviour -----------------------------------------------------------
  for (const bad of ['/does-not-exist', '/products/99', '/products/nope', '/product-x', '/viboothi/extra']) {
    const res = await get(bad);
    check(res.status === 404, bad, `status ${res.status}, expected 404`);
    const html = await res.text();
    check(/noindex/.test(html) && !/rel="canonical"/.test(html), bad, '404 page must be noindex with no canonical');
  }

  // ---- redirects: single hop to a 200 page -----------------------------------------
  const redirectFile = JSON.parse(fs.readFileSync(path.resolve('..', 'redirects', 'old-site-redirects.json'), 'utf8'));
  const legacy = [...redirectFile.redirects.map((r) => [r.from, r.to]), ...products.map((p) => [`/product/${p.id}`, `/products/${p.slug}`]), ['/product', '/products']];
  for (const [from, to] of legacy) {
    const res = await get(from);
    check(res.status === 301, from, `status ${res.status}, expected 301`);
    const loc = new URL(res.headers.get('location') ?? '/', BASE).pathname;
    check(loc === to, from, `redirects to ${loc}, expected ${to}`);
    check(okPaths.has(loc), from, `redirect target ${loc} is not a real route`);
  }
  const apex = await get('/about', { headers: { 'x-test-host': new URL(SITE.url).host.startsWith('www.') ? new URL(SITE.url).host.slice(4) : `www.${new URL(SITE.url).host}` } });
  check(apex.status === 301 && apex.headers.get('location') === `${SITE.url}/about`, 'host redirect', `non-preferred host -> ${apex.status} ${apex.headers.get('location')}`);

  // ---- robots.txt and sitemap ---------------------------------------------------------
  const robots = await (await get('/robots.txt')).text();
  check(/^Sitemap: /m.test(robots), 'robots.txt', 'no Sitemap line');
  for (const sp of pages.filter((x) => x.kind === 'shop').map((x) => x.path)) {
    const groups = robots.split(RE_BLANK_LINE).filter((g) => /^User-agent:/m.test(g));
    check(groups.length > 0 && groups.every((g) => new RegExp(`^Disallow: ${sp}$`, 'm').test(g)), 'robots.txt', `${sp} is not disallowed in every user-agent group`);
  }
  check(!/Disallow:\s*\/\s*$/m.test(robots), 'robots.txt', 'disallows everything');
  for (const bot of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot']) check(robots.includes(`User-agent: ${bot}`), 'robots.txt', `${bot} missing`);
  const sitemap = await (await get('/sitemap.xml')).text();
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => u.startsWith(SITE.url));
  const pageLocs = locs.filter((u) => !u.includes('/images/'));
  const expected = indexablePages.map((p) => absoluteUrl(p.path)).sort();
  for (const sp of pages.filter((x) => x.kind === 'shop').map((x) => x.path)) check(!locs.some((u) => u.endsWith(sp)), 'sitemap.xml', `${sp} must not be in the sitemap`);
  check(JSON.stringify([...pageLocs].sort()) === JSON.stringify(expected), 'sitemap.xml', `page URLs differ from the indexable routes (${pageLocs.length} vs ${expected.length})`);
  const llms = await (await get('/llms.txt')).text();
  for (const p of products) check(llms.includes(`/products/${p.slug}`), 'llms.txt', `${p.slug} missing`);

  // ---- real browser: console errors, hydration errors, horizontal overflow ----------------
  if (!process.env.SKIP_BROWSER) {
    const puppeteer = (await import('puppeteer-core')).default;
    const executablePath = process.env.CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
    const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
    const paths = [...pages.map((p) => p.path), '/does-not-exist'];
    for (const width of [375, 1440]) {
      for (const p of paths) {
        const tab = await browser.newPage();
        await tab.setViewport({ width, height: 900 });
        const errors = [];
        tab.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
        tab.on('pageerror', (e) => errors.push(String(e)));
        tab.on('requestfailed', (r) => errors.push(`request failed: ${r.url()}`));
        await tab.goto(BASE + p, { waitUntil: 'networkidle0' });
        const overflow = await tab.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        for (const e of errors) if (!/Content-Security-Policy-Report-Only|status of 404|google\.com\/maps|^request failed: $/.test(e) || /418/.test(e)) fail(`${p} @${width}`, `console: ${e.slice(0, 200)}`);
        check(overflow <= 0, `${p} @${width}`, `horizontal overflow ${overflow}px`);
        await tab.close();
      }
    }
    await browser.close();
  }
} finally {
  server.kill();
}

if (failures.length) {
  console.error(`verify:seo FAILED (${failures.length})`);
  for (const f of failures) console.error(' - ' + f);
  process.exit(1);
}
console.log(`verify:seo passed: ${pages.length} pages, ${products.length} legacy product redirects, sitemap, robots, 404s${process.env.SKIP_BROWSER ? '' : ', console/overflow at 375 and 1440'}`);
