import { useState, useMemo } from 'react';
import { Link } from 'react-router';
import { m, AnimatePresence } from 'motion/react';
import { products as allProducts } from '../data/products';
import { EASE_OUT, VIEWPORT } from './motion-tokens';
import ProductCard from './ProductCard';
import { categories as categoryPages } from '../data/categories.js';
import { track } from '../lib/analytics.js';
import { imgSize } from '../lib/img.js';

// Each filter carries a small picture of what it holds.
const categories = [
  { id: 'all', name: 'Show All', thumb: '/images/specialvibuthi/01.webp' },
  { id: 'new', name: 'New Products', thumb: '/images/ppvibuthi/03trans.webp' },
  { id: 'trending', name: 'Trending', thumb: '/images/specialsandal/01.webp' },
  { id: 'viboothi', name: 'Viboothi', thumb: '/images/regularvibuthi/01.webp' },
  { id: 'sandal', name: 'Sandal', thumb: '/images/tabletsandal/01.webp' },
  { id: 'dhoop', name: 'Dhoop', thumb: '/images/dasangam/01.webp' },
];

const filterProducts = (category) => {
  if (category === 'all') return allProducts;
  if (category === 'new') return allProducts.slice(0, 4); // First 4 as "new products"
  if (category === 'trending') return allProducts.filter((product) => product.featured);
  return allProducts.filter((product) => product.category === category);
};

const ProductGallery = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const products = useMemo(() => filterProducts(activeCategory), [activeCategory]);

  return (
    <section id="products" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-paper-pale">
      <div className="max-w-6xl mx-auto">
        <m.div
          className="text-center mb-8 sm:mb-12"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.8, ease: EASE_OUT }}
        >
          <h2 className="t-h2 text-maroon-800 mb-4">Our Authentic Collection of Products</h2>
          <div className="w-16 h-0.5 bg-accent-500 mx-auto"></div>
          <p className="mt-5 text-sm text-muted-warm">
            Browse by range:{' '}
            {categoryPages.map((c, i) => (
              <span key={c.key}>
                {i > 0 && ' · '}
                <Link to={c.path} className="font-semibold text-ink underline decoration-gold-line decoration-2 underline-offset-4">{c.shortName}</Link>
              </span>
            ))}
            {' · '}
            <Link to="/products" className="font-semibold text-ink underline decoration-gold-line decoration-2 underline-offset-4">All products</Link>
          </p>
        </m.div>

        {/* Filters: a small picture and a word each, with a sliding underline */}
        <div className="-mx-4 sm:mx-0 mb-8 sm:mb-12 flex items-end gap-4">
          <div className="flex-1 flex gap-1 sm:gap-2 overflow-x-auto no-scrollbar px-4 sm:px-0" role="group" aria-label="Filter products">
            {categories.map((category) => {
              const active = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(category.id);
                    track('category_filter', { value: category.id });
                  }}
                  aria-pressed={active}
                  className={`relative shrink-0 flex items-center gap-2 pl-1.5 pr-3 py-2.5 text-sm font-semibold transition-colors duration-200 ${
                    active ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  <img
                    src={category.thumb}
                    alt=""
                    {...imgSize(category.thumb)}
                    loading="lazy"
                    decoding="async"
                    className={`w-7 h-7 rounded-[3px] object-cover bg-paper-deep transition-opacity duration-200 ${active ? 'opacity-100' : 'opacity-70'}`}
                  />
                  {category.name}
                  {active && (
                    <m.span
                      layoutId="filter-underline"
                      className="absolute left-1.5 right-3 -bottom-px h-[2px] bg-ink"
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
          <p className="hidden sm:block shrink-0 pb-3 text-sm text-muted tabular-nums" aria-live="polite">
            {products.length} {products.length === 1 ? 'product' : 'products'}
          </p>
        </div>

        {/* Grid: generous air between cards; 2 columns on phones, 3 on tablets, 4 on desktop */}
        <m.ul layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-12">
          <AnimatePresence mode="popLayout" initial={false}>
            {products.map((product, i) => (
              <m.li
                key={product.id}
                layout
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                transition={{ duration: 0.7, ease: EASE_OUT, delay: (i % 4) * 0.07 }}
                className="h-full"
              >
                <ProductCard product={product} />
              </m.li>
            ))}
          </AnimatePresence>
        </m.ul>
      </div>
    </section>
  );
};

export default ProductGallery;
