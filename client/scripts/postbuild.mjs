// Runs after `react-router build`. Turns the prerendered output into a deployable
// static site:
//  - /404 becomes 404.html (the host serves it with a real 404 status);
//  - the unused SPA fallback page is removed (unknown URLs must 404, not render);
//  - robots.txt, sitemap.xml and llms.txt are generated from the site data.
import fs from 'node:fs';
import path from 'node:path';
import { llmsTxt, robotsTxt, sitemapXml } from './lib/site-files.mjs';

const out = path.resolve('build/client');
if (!fs.existsSync(path.join(out, 'index.html'))) throw new Error('build/client/index.html missing: run the build first');

const notFound = path.join(out, '404', 'index.html');
fs.renameSync(notFound, path.join(out, '404.html'));
fs.rmdirSync(path.join(out, '404'));
fs.rmSync(path.join(out, '__spa-fallback.html'), { force: true });

// Inline the (single, ~11 KB compressed) site stylesheet into every page, so first
// paint does not wait for a second network round trip. React keeps working: the
// <style> carries the same rules, and the hashed .css file stays for client-side
// navigation.
function inlineCss(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!['assets', 'images', 'og'].includes(entry.name)) inlineCss(full);
    } else if (entry.name.endsWith('.html')) {
      let html = fs.readFileSync(full, 'utf8');
      html = html.replace(/<link rel="stylesheet" href="(\/assets\/root-[^"]+\.css)"\/>/, (_, href) => {
        const css = fs.readFileSync(path.join(out, href), 'utf8');
        // The <link> stays (React expects it when hydrating) but no longer blocks first paint.
        return `<style data-inlined="${href}">${css}</style><link rel="stylesheet" href="${href}" media="print" onload="this.media='all'"/>`;
      });
      fs.writeFileSync(full, html);
    }
  }
}
inlineCss(out);

// Vercel's docs show cleanUrls only for about.html -> /about, not for about/index.html.
// Writing both forms makes /about resolve whichever way the host looks it up.
function addFlatCopies(dir, rel = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'assets' || entry.name === 'images' || entry.name === 'og') continue;
    const child = path.join(dir, entry.name);
    const index = path.join(child, 'index.html');
    if (fs.existsSync(index)) fs.copyFileSync(index, path.join(dir, entry.name + '.html'));
    addFlatCopies(child, rel + '/' + entry.name);
  }
}
addFlatCopies(out);

fs.writeFileSync(path.join(out, 'robots.txt'), robotsTxt());
fs.writeFileSync(path.join(out, 'sitemap.xml'), sitemapXml());
fs.writeFileSync(path.join(out, 'llms.txt'), llmsTxt());

console.log('postbuild: 404.html, robots.txt, sitemap.xml, llms.txt written to build/client');
