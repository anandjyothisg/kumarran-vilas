import { products } from '../data/products';

// Every image the site can show, so they are all in the browser cache before
// the loading screen lifts and nothing visibly pops in afterwards.
const SITE_IMAGES = [
  '/images/logo_foot.webp',
  '/images/85_years.webp',
  '/images/1940_image.webp',
  '/images/workers.webp',
  '/images/Crowd.webp',
  '/images/stagebg.webp',
  '/images/Old_shop.webp',
  '/images/specialvibuthi/03.webp',
  '/images/handmadetranscopy.webp',
  '/images/regularvibuthi/03trans.webp',
  '/images/plainvibuthi/04.webp',
  '/images/villaisandal/06.webp',
  '/images/ppvibuthi/03trans.webp',
  '/images/javvadhu/01trans.webp',
];

// Match the srcset choice the browser will make, so the preloaded file is the
// one actually shown. `slot` is the image's rendered width in CSS pixels.
function bannerUrl(n, slot) {
  const needed = slot * (window.devicePixelRatio || 1);
  return needed <= 960 ? `/images/banner${n}-960.webp` : `/images/banner${n}.webp`;
}

/** Ordered so what the visitor sees first loads first. */
export function collectAssetUrls(pathname) {
  const vw = window.innerWidth;
  const productMatch = pathname.match(/^\/product\/(\d+)$/);
  const currentProduct = productMatch && products.find((p) => p.id === Number(productMatch[1]));

  // The hero is full-bleed below 1024px, inset and capped at 1280px above.
  const heroSlot = vw >= 1024 ? Math.min(1280, vw - 64) : vw;

  const first = currentProduct
    ? ['/images/logo_foot.webp', ...currentProduct.images]
    : [bannerUrl(1, heroSlot), '/images/logo_foot.webp'];

  const all = [
    ...first,
    ...[2, 3, 4, 5].map((n) => bannerUrl(n, heroSlot)),
    ...SITE_IMAGES,
    ...products.map((p) => p.images[0]),
    ...products.flatMap((p) => p.images.slice(1)),
  ];
  return [...new Set(all)];
}

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      // decode() keeps the first paint of the image from janking later
      (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).finally(resolve);
    };
    img.onerror = resolve; // a missing image must never block the site
    img.src = url;
  });
}

/**
 * Downloads every asset with a small concurrency limit and reports progress
 * (0–1). Resolves when everything has loaded or failed — never rejects.
 */
export async function preloadSiteAssets(pathname, onProgress) {
  const urls = collectAssetUrls(pathname);
  const tasks = [
    // route/feature code the visitor may need next
    () => import('../pages/ProductPage'),
    () => import('../components/ChatPanel'),
    () => (document.fonts ? document.fonts.ready : Promise.resolve()),
    ...urls.map((url) => () => loadImage(url)),
  ];

  let done = 0;
  const total = tasks.length;
  let cursor = 0;
  const worker = async () => {
    while (cursor < tasks.length) {
      const task = tasks[cursor++];
      try {
        await task();
      } catch {
        // ignore — one failed chunk/image shouldn't hold the site back
      }
      onProgress?.(++done / total);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}
