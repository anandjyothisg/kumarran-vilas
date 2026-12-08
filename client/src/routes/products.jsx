import { Link } from 'react-router';
import Breadcrumbs from '../components/Breadcrumbs';
import ProductCard from '../components/ProductCard';
import { categories } from '../data/categories.js';
import { products } from '../data/products.js';
import { pageMeta } from '../lib/seo.js';

const trail = [
  { name: 'Home', path: '/' },
  { name: 'Products', path: '/products' },
];

export function meta() {
  return pageMeta({
    title: 'All Products: Viboothi, Sandal, Dasangam | Kumarran Vilas',
    description:
      'Every Palani Kumarran Vilas product with printed MRP: Viboothi (sacred ash), sandal-scented powder and tablets, Dasangam, Javvathu powder and Panchamirtham.',
    path: '/products',
    trail,
  });
}

export default function Products() {
  return (
    <div className="bg-[#fffcf5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-16 lg:pt-8 lg:pb-24">
        <Breadcrumbs trail={trail} className="mb-6" />
        <h1 className="font-[family-name:var(--font-display)] text-[1.875rem] sm:text-[2.5rem] font-bold leading-[1.1] tracking-[-0.025em] text-[#4a1610]">
          All Products
        </h1>
        <p className="mt-4 max-w-3xl text-[1.0625rem] leading-relaxed text-stone-700">
          {products.length} products made by Palani Kumarran Vilas in Palani since 1940, each with its printed MRP.
          For wholesale or bulk rates, message or call the shop.
        </p>

        <h2 className="mt-10 text-xl font-bold text-[#4a1610]">Browse by range</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <li key={c.key}>
              <Link to={c.path} className="block h-full rounded-[4px] bg-[#fbf7ee] p-4 ring-1 ring-[#4a1610]/10 transition-shadow hover:ring-[#4a1610]/40">
                <span className="block font-semibold text-[#4a1610]">{c.name}</span>
                <span className="mt-1 block text-sm text-[#6f5240]">{c.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="mt-12 text-xl font-bold text-[#4a1610]">Every product</h2>
        <ul className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-12">
          {products.map((product, i) => (
            <li key={product.id} className="h-full">
              <ProductCard product={product} priority={i < 4} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
