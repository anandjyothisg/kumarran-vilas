// Writes client/vercel.json from the site data, so the redirects can never point
// at a page that no longer exists. Re-run after changing products, slugs,
// redirects/old-site-redirects.json or the preferred host:
//   npm run vercel-config
import fs from 'node:fs';
import path from 'node:path';
import { SITE } from '../src/config/site.js';
import { products } from '../src/data/products.js';

const oldSite = JSON.parse(fs.readFileSync(path.resolve('..', 'redirects', 'old-site-redirects.json'), 'utf8'));
const status = oldSite.statusCode ?? 301;

const preferred = new URL(SITE.url).host; // e.g. www.palanikumaranvilas.com
const bare = preferred.replace(/^www\./, '');
const other = preferred === bare ? `www.${bare}` : bare; // the host that must redirect

const redirects = [
  // Non-preferred host -> preferred host (one hop, same path).
  {
    source: '/:path*',
    has: [{ type: 'host', value: other }],
    destination: `${SITE.url}/:path*`,
    statusCode: status,
  },
  // Old numeric product URLs from the first React version of this site.
  { source: '/product', destination: '/products', statusCode: status },
  ...products.map((p) => ({ source: `/product/${p.id}`, destination: `/products/${p.slug}`, statusCode: status })),
  // Old PHP site.
  ...oldSite.redirects.map((r) => ({ source: r.from, destination: r.to, statusCode: status })),
];

// Report-only: browsers log violations but block nothing. Tighten after a week of clean logs.
const csp = [
  "default-src 'self'",
  // React Router injects inline bootstrap scripts, so inline scripts must be allowed.
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://www.google-analytics.com https://*.google.com https://*.gstatic.com https://*.googleapis.com",
  "font-src 'self'",
  `connect-src 'self' ${SITE.apiOrigin} https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com`,
  'frame-src https://www.google.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

const config = {
  $schema: 'https://openapi.vercel.sh/vercel.json',
  framework: null,
  installCommand: 'npm ci',
  buildCommand: 'npm run build',
  outputDirectory: 'build/client',
  // /about is served from about/index.html; /about/ redirects to /about.
  cleanUrls: true,
  trailingSlash: false,
  redirects,
  headers: [
    {
      source: '/assets/(.*)',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    },
    {
      source: '/(images|og)/(.*)',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }],
    },
    {
      source: '/(.*)',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        { key: 'Content-Security-Policy-Report-Only', value: csp },
      ],
    },
  ],
};

fs.writeFileSync(path.resolve('vercel.json'), JSON.stringify(config, null, 2) + '\n');
console.log(`vercel.json written: ${redirects.length} redirects, preferred host ${preferred}`);
