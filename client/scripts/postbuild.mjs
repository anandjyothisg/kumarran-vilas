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
