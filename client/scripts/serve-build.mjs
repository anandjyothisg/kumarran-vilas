// Serves build/client the way Vercel will (per vercel.json), so redirects, clean
// URLs, trailing slashes, headers and the real 404 can be tested locally with
// no deployment:   npm run preview   (default http://localhost:4173)
//
// It is a test double, not a production server: it applies the same rules the
// host is configured with (redirects with `has: host`, cleanUrls, trailingSlash
// false, 404.html with status 404, headers). The final proof is the same test
// run against the real preview deployment (DEPLOYMENT.md).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';

const root = path.resolve('build/client');
const port = Number(process.env.PORT || process.argv[2] || 4173);
const config = JSON.parse(fs.readFileSync(path.resolve('vercel.json'), 'utf8'));

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json',
};

// Minimal path-to-regexp for the patterns used in vercel.json: literals, :name and :name*.
function compile(pattern) {
  const names = [];
  const src = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/:(\w+)\*/g, (_, n) => (names.push(n), '(.*)')).replace(/:(\w+)/g, (_, n) => (names.push(n), '([^/]+)'));
  return { re: new RegExp(`^${src}$`), names };
}
const fill = (dest, groups) => dest.replace(/:(\w+)\*?/g, (_, n) => groups[n] ?? '');

function matchRedirect(url, host) {
  for (const r of config.redirects ?? []) {
    const { re, names } = compile(r.source);
    const m = re.exec(url.pathname);
    if (!m) continue;
    if (r.has && !r.has.every((h) => h.type !== 'host' || host === h.value)) continue;
    const groups = Object.fromEntries(names.map((n, i) => [n, m[i + 1]]));
    return { status: r.statusCode ?? (r.permanent ? 308 : 307), location: fill(r.destination, groups) + url.search };
  }
  return null;
}

function headersFor(pathname) {
  const out = {};
  for (const rule of config.headers ?? []) {
    // header sources use regex groups such as /(images|og)/(.*)
    const pattern = new RegExp(`^${rule.source}$`);
    if (pattern.test(pathname)) for (const h of rule.headers) out[h.key] = h.value;
  }
  return out;
}

function resolveFile(pathname) {
  const clean = decodeURIComponent(pathname);
  if (clean.includes('..')) return null;
  const candidates = [clean, `${clean}.html`, path.posix.join(clean, 'index.html')];
  for (const c of candidates) {
    const file = path.join(root, c);
    if (file.startsWith(root) && fs.existsSync(file) && fs.statSync(file).isFile()) return { file, direct: c === clean };
  }
  return null;
}

http
  .createServer((req, res) => {
    const host = (req.headers.host || '').split(':')[0];
    // Test hook: `x-test-host` lets a test pretend to be another Host.
    const effectiveHost = req.headers['x-test-host'] || host;
    const url = new URL(req.url, 'http://localhost');
    const redirect = matchRedirect(url, effectiveHost);
    if (redirect) {
      res.writeHead(redirect.status, { Location: redirect.location });
      return res.end();
    }
    // trailingSlash: false -> /about/ redirects to /about
    if (config.trailingSlash === false && url.pathname.length > 1 && url.pathname.endsWith('/')) {
      res.writeHead(308, { Location: url.pathname.slice(0, -1) + url.search });
      return res.end();
    }
    // cleanUrls: /about.html and /about/index.html redirect to /about
    if (config.cleanUrls && /\.html$/.test(url.pathname) && url.pathname !== '/404.html') {
      const to = url.pathname.replace(/\/index\.html$/, '').replace(/\.html$/, '') || '/';
      res.writeHead(308, { Location: to + url.search });
      return res.end();
    }
    const found = resolveFile(url.pathname === '/' ? '/index.html' : url.pathname);
    const baseHeaders = headersFor(url.pathname);
    if (!found) {
      const body = fs.readFileSync(path.join(root, '404.html'));
      res.writeHead(404, { ...baseHeaders, 'Content-Type': TYPES['.html'] });
      return res.end(req.method === 'HEAD' ? undefined : body);
    }
    const type = TYPES[path.extname(found.file)] ?? 'application/octet-stream';
    let body = fs.readFileSync(found.file);
    const headers = { ...baseHeaders, 'Content-Type': type };
    // Vercel compresses text responses (brotli, else gzip); do the same so lab numbers are realistic.
    if (/text|json|xml|manifest|javascript|svg/.test(type)) {
      const accept = req.headers['accept-encoding'] || '';
      if (/\bbr\b/.test(accept)) {
        body = zlib.brotliCompressSync(body);
        headers['Content-Encoding'] = 'br';
      } else if (/\bgzip\b/.test(accept)) {
        body = zlib.gzipSync(body);
        headers['Content-Encoding'] = 'gzip';
      }
      headers.Vary = 'Accept-Encoding';
    }
    res.writeHead(200, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  })
  .listen(port, () => console.log(`serving build/client on http://localhost:${port} (Vercel rules from vercel.json)`));
