// Every public page: the single list the router, the prerenderer, the sitemap,
// llms.txt and `verify:seo` all read. Add a page here and it is built and
// checked everywhere.
import { SITE } from '../config/site.js';
import { categories } from './categories.js';
import { products, productPath } from './products.js';

// Policy pages are published but kept out of search (noindex, not in the
// sitemap) until the owner supplies and confirms real rules (CONTENT_TO_VERIFY.md).
const policy = SITE.confirmed;

export const pages = [
  { path: '/', kind: 'home', source: 'src/routes/home.jsx', indexable: true },
  { path: '/products', kind: 'list', source: 'src/routes/products.jsx', indexable: true },
  ...categories.map((c) => ({ path: c.path, kind: 'category', source: 'src/data/categories.js', indexable: true })),
  ...products.map((p) => ({ path: productPath(p), kind: 'product', source: 'src/data/products.js', indexable: true, image: p.images[0] })),
  { path: '/about', kind: 'info', source: 'src/routes/about.jsx', indexable: true },
  { path: '/contact', kind: 'info', source: 'src/routes/contact.jsx', indexable: true },
  { path: '/faq', kind: 'info', source: 'src/routes/faq.jsx', indexable: true },
  { path: '/shipping', kind: 'policy', source: 'src/routes/shipping.jsx', indexable: policy.shippingPolicy },
  { path: '/returns', kind: 'policy', source: 'src/routes/returns.jsx', indexable: policy.returnPolicy },
  { path: '/privacy', kind: 'policy', source: 'src/routes/privacy.jsx', indexable: policy.legalReviewed },
  { path: '/terms', kind: 'policy', source: 'src/routes/terms.jsx', indexable: policy.legalReviewed },
  // Shop screens: built (so every URL has real HTML) but never indexed, never in the sitemap, disallowed in robots.txt, no JSON-LD.
  { path: '/cart', kind: 'shop', source: 'src/routes/cart.jsx', indexable: false },
  { path: '/checkout', kind: 'shop', source: 'src/routes/checkout.jsx', indexable: false },
  { path: '/order/confirmed', kind: 'shop', source: 'src/routes/order-confirmed.jsx', indexable: false },
];

/** Paths that robots.txt disallows (the shop screens). */
export const shopPaths = pages.filter((p) => p.kind === 'shop').map((p) => p.path);

export const indexablePages = pages.filter((p) => p.indexable);
