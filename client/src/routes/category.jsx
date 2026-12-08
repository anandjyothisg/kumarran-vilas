import { Link, useLocation } from 'react-router';
import Breadcrumbs from '../components/Breadcrumbs';
import ProductCard from '../components/ProductCard';
import { categories, getCategoryByPath } from '../data/categories.js';
import { getProductsByCategory, getLowestMrp, formatInr } from '../data/products.js';
import { notFoundMeta, pageMeta, clip } from '../lib/seo.js';

const trailFor = (category) => [
  { name: 'Home', path: '/' },
  { name: 'Products', path: '/products' },
  { name: category.shortName, path: category.path },
];

export function meta({ location }) {
  const category = getCategoryByPath(location.pathname);
  if (!category) return notFoundMeta();
  const items = getProductsByCategory(category.key);
  const lowest = Math.min(...items.map(getLowestMrp).filter((v) => v !== null));
  const lead = `${items.length} ${items.length === 1 ? 'product' : 'products'} from Palani Kumarran Vilas, Palani${Number.isFinite(lowest) ? `, MRP from ${formatInr(lowest)}` : ''}.`;
  return pageMeta({
    title: category.metaTitle,
    description: clip(`${lead} ${category.intro[0]}`, 160),
    path: category.path,
    trail: trailFor(category),
  });
}

export default function Category() {
  const { pathname } = useLocation();
  const category = getCategoryByPath(pathname);
  if (!category) return null;
  const items = getProductsByCategory(category.key);
  const others = categories.filter((c) => c.key !== category.key);

  return (
    <div className="bg-[#fffcf5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-16 lg:pt-8 lg:pb-24">
        <Breadcrumbs trail={trailFor(category)} className="mb-6" />
        <h1 className="font-[family-name:var(--font-display)] text-[1.875rem] sm:text-[2.5rem] font-bold leading-[1.1] tracking-[-0.025em] text-[#4a1610]">
          {category.h1}
        </h1>
        <div className="mt-5 max-w-3xl space-y-4 text-[1.0625rem] leading-relaxed text-stone-700">
          {category.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <h2 className="mt-12 text-xl font-bold text-[#4a1610]">
          {items.length} {items.length === 1 ? 'product' : 'products'} in this range
        </h2>
        <ul className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-12">
          {items.map((product, i) => (
            <li key={product.id} className="h-full">
              <ProductCard product={product} priority={i < 2} />
            </li>
          ))}
        </ul>

        <h2 className="mt-16 text-xl font-bold text-[#4a1610]">More from Palani Kumarran Vilas</h2>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          {others.map((c) => (
            <li key={c.key}>
              <Link to={c.path} className="font-semibold text-[#4a1610] underline decoration-[#c9a24b] decoration-2 underline-offset-4 hover:text-[#8f1d16]">
                {c.name}
              </Link>
            </li>
          ))}
          <li>
            <Link to="/products" className="font-semibold text-[#4a1610] underline decoration-[#c9a24b] decoration-2 underline-offset-4 hover:text-[#8f1d16]">
              All products
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
