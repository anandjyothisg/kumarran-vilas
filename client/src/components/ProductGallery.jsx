import { useState, useMemo } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { products as allProducts } from '../data/products';
import { EASE_OUT, VIEWPORT } from './motion-tokens';
import ProductCard from './ProductCard';

const categories = [
  { id: 'all', name: 'Show All' },
  { id: 'new', name: 'New Products' },
  { id: 'trending', name: 'Trending' },
  { id: 'viboothi', name: 'Viboothi' },
  { id: 'sandal', name: 'Sandal' },
  { id: 'dhoop', name: 'Dhoop' },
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
    <section id="products" className="py-16 sm:py-24 px-3 sm:px-6 lg:px-8 bg-gradient-to-b from-amber-50 to-amber-100">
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
        </m.div>

        {/* Filters: plain text tabs with a sliding underline */}
        <div className="-mx-3 sm:mx-0 mb-6 sm:mb-10 flex items-end gap-4 border-b border-[#4a1610]/12">
          <div
            className="flex-1 flex gap-5 sm:gap-7 overflow-x-auto no-scrollbar px-3 sm:px-0"
            role="group"
            aria-label="Filter products"
          >
            {categories.map((category) => {
              const active = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  aria-pressed={active}
                  className={`relative shrink-0 py-3 text-sm sm:text-[0.9375rem] font-semibold transition-colors duration-200 ${
                    active ? 'text-[#4a1610]' : 'text-[#8a6a52] hover:text-[#4a1610]'
                  }`}
                >
                  {category.name}
                  {active && (
                    <m.span
                      layoutId="filter-underline"
                      className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#4a1610]"
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
          <p className="hidden sm:block shrink-0 pb-3 text-sm text-[#8a6a52] tabular-nums" aria-live="polite">
            {products.length} {products.length === 1 ? 'product' : 'products'}
          </p>
        </div>

        {/* Products Grid — 2 columns on phones, 3 on tablets, 4 on desktop */}
        <m.ul layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 items-stretch">
          <AnimatePresence mode="popLayout" initial={false}>
            {products.map((product, i) => (
              <m.li
                key={product.id}
                layout
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                transition={{ duration: 0.6, ease: EASE_OUT, delay: (i % 4) * 0.06 }}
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
