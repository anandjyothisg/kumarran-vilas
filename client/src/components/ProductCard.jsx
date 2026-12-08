import { Link } from 'react-router';
import { m } from 'motion/react';
import { getLowestMrp, formatInr, productName, productPath } from '../data/products';
import { imgSize } from '../lib/img.js';

/**
 * One product, kept minimal: the product on a soft plate tinted from its own
 * photograph, its name and its printed MRP. The whole card opens the product.
 * On hover the product lifts off the plate and its shadow softens beneath it.
 */
const ProductCard = ({ product, priority = false }) => {
  const lowest = getLowestMrp(product);
  const name = productName(product);
  const image = product.stage ?? product.images[0];
  const isCutout = Boolean(product.stage);

  return (
    <Link to={productPath(product)} className="group block h-full focus:outline-none">
      <m.article whileTap={{ scale: 0.98 }} className="h-full flex flex-col">
        {/* The plate */}
        <div
          className="relative aspect-[4/5] rounded-[4px] overflow-hidden ring-1 ring-ink/[0.06] transition-[box-shadow] duration-300 [@media(hover:hover)]:group-hover:ring-highlight/70 group-focus-visible:ring-2 group-focus-visible:ring-ink"
          style={{ background: product.tint ?? 'var(--color-paper-sand)' }}
        >
          {/* Soft floor shadow that shrinks as the product lifts */}
          <span
            aria-hidden="true"
            className="absolute left-1/2 bottom-[13%] h-[5%] w-[58%] -translate-x-1/2 rounded-[50%] bg-ink/18 blur-md transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:group-hover:scale-x-75 [@media(hover:hover)]:group-hover:opacity-60"
          />
          <img
            src={image}
            alt={name}
            {...imgSize(image)}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className={`absolute inset-0 h-full w-full object-contain transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:group-hover:-translate-y-[5%] [@media(hover:hover)]:group-hover:scale-[1.04] ${
              isCutout ? 'px-[14%] pt-[12%] pb-[18%]' : 'px-[10%] pt-[10%] pb-[16%]'
            }`}
          />
          {product.featured && (
            <span className="absolute top-2.5 left-2.5 rounded-[2px] bg-paper/85 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink">
              Premium
            </span>
          )}
        </div>

        {/* Name and price */}
        <div className="pt-3 flex-1 flex flex-col">
          <p className="text-[11px] sm:text-xs font-medium text-muted">{product.subcategory}</p>
          <h3 className="mt-0.5 text-[0.875rem] sm:text-[0.9375rem] font-semibold leading-snug text-ink line-clamp-2">
            {name}
          </h3>
          <p className="mt-auto pt-2 flex items-baseline justify-between gap-2">
            {lowest !== null ? (
              <span className="flex items-baseline gap-1 text-ink">
                {product.mrp.length > 1 && <span className="text-[11px] text-muted">from</span>}
                <span className="text-base sm:text-lg font-bold tabular-nums tracking-[-0.01em]">{formatInr(lowest)}</span>
              </span>
            ) : (
              <span className="text-[13px] font-medium text-muted">Price on request</span>
            )}
            <span aria-hidden="true" className="text-ink transition-transform duration-300 group-hover:translate-x-1">→</span>
          </p>
        </div>
      </m.article>
    </Link>
  );
};

export default ProductCard;
