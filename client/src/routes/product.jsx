import { data } from 'react-router';
import ProductDetailPage from '../components/ProductDetailPage';
import { getProductBySlug } from '../data/products.js';
import { getCategory } from '../data/categories.js';
import { notFoundMeta, productPageMeta } from '../lib/seo.js';

export function meta({ params }) {
  const product = getProductBySlug(params.slug);
  if (!product) return notFoundMeta();
  return productPageMeta(product, getCategory(product.category));
}

export default function ProductRoute({ params }) {
  const product = getProductBySlug(params.slug);
  // An unknown slug reached by client-side navigation shows the error page.
  // (On the host, an unknown URL never reaches this: it gets the real 404 page.)
  if (!product) throw data('Not found', { status: 404 });
  // keyed by slug so gallery/tab state resets when moving between products
  return <ProductDetailPage key={product.slug} product={product} />;
}
