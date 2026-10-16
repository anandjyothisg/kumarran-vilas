import { Link } from 'react-router-dom';
import { m } from 'motion/react';
import { getLowestMrp, formatInr, titleCase } from '../data/products';
import { IconWhatsApp, IconArrowRight } from './Icons';

const WHATSAPP_NUMBER = '919443060703';

/**
 * One product, as an ivory paper card: the product on a cream plate, its
 * printed MRP, and two plain actions. Shared by the home grid and the
 * "You may also like" list so both look the same.
 */
const ProductCard = ({ product }) => {
  const lowest = getLowestMrp(product);
  const sizes = (product.mrp ?? []).map((pack) => pack.size).filter(Boolean);
  const name = titleCase(product.name);
  const [primary, secondary] = product.images;
  const enquiry = `Hello Kumarran Vilas, I would like to know more about ${name}.`;

  return (
    <m.article
      whileTap={{ scale: 0.985 }}
      className="group relative h-full flex flex-col bg-[#fbf7ee] rounded-[4px] ring-1 ring-[#4a1610]/10 shadow-[0_1px_0_rgba(74,22,16,0.05),0_10px_26px_-18px_rgba(74,22,16,0.35)] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-[0_1px_0_rgba(74,22,16,0.05),0_26px_44px_-22px_rgba(74,22,16,0.45)]"
    >
      {/* Cream plate */}
      <div className="relative m-2 mb-0 aspect-square rounded-[2px] overflow-hidden bg-[radial-gradient(75%_75%_at_50%_40%,#fbf3e1_0%,#efe2c6_100%)]">
        <img
          src={primary}
          alt={name}
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 h-full w-full object-contain p-3 sm:p-4 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:group-hover:scale-[1.04] ${
            secondary ? '[@media(hover:hover)]:group-hover:opacity-0' : ''
          }`}
        />
        {secondary && (
          <img
            src={secondary}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-contain p-3 sm:p-4 opacity-0 scale-[1.02] transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-hover:scale-100"
          />
        )}

        {product.featured && (
          <span className="absolute top-2 left-2 rounded-[2px] bg-[#4a1610] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#f3dfa6]">
            Premium
          </span>
        )}
        {product.images.length > 1 && (
          <span className="absolute bottom-2 right-2 rounded-[2px] bg-[#fbf7ee]/90 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#6b4b3a]" aria-hidden="true">
            {product.images.length} photos
          </span>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-col flex-grow px-3 sm:px-4 pt-3 sm:pt-4 pb-3 sm:pb-4">
        <p className="text-[11px] sm:text-xs font-semibold text-[#8a6a52]">{product.subcategory}</p>
        <h3 className="mt-1 text-[0.9375rem] sm:text-base font-bold leading-snug text-[#4a1610] line-clamp-2 min-h-[2.75em]">
          {/* Stretched link: the whole card opens the product */}
          <Link
            to={`/product/${product.id}`}
            className="focus:outline-none after:absolute after:inset-0 after:z-10 after:content-[''] after:rounded-[4px] focus-visible:after:ring-2 focus-visible:after:ring-[#4a1610]"
          >
            {name}
          </Link>
        </h3>

        <span className="mt-2.5 block h-px w-8 bg-[#c9a24b]" aria-hidden="true" />

        <div className="mt-2.5 flex-grow">
          {lowest !== null ? (
            <>
              <p className="flex items-baseline gap-1.5 text-[#4a1610]">
                <span className="text-[11px] font-semibold text-[#8a6a52]">{product.mrp.length > 1 ? 'MRP from' : 'MRP'}</span>
                <span className="font-[family-name:var(--font-display)] text-[1.375rem] sm:text-[1.5rem] font-bold leading-none tracking-[-0.02em] tabular-nums">
                  {formatInr(lowest)}
                </span>
              </p>
              {sizes.length > 0 && (
                <p className="mt-1 text-[11px] sm:text-xs text-[#8a6a52] truncate" title={sizes.join(' · ')}>
                  {sizes.join(' · ')}
                </p>
              )}
            </>
          ) : (
            <p className="text-sm font-semibold text-[#8a6a52]">Price on request</p>
          )}
        </div>

        <div className="relative z-20 mt-3 flex gap-1.5">
          <Link
            to={`/product/${product.id}`}
            tabIndex={-1}
            aria-hidden="true"
            className="flex-1 min-h-10 rounded-[3px] bg-[#4a1610] text-[#fbf7ee] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors hover:bg-[#6b2117] active:scale-[0.98]"
          >
            View details
            <IconArrowRight className="hidden sm:block w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(enquiry)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Enquire about ${name} on WhatsApp`}
            className="shrink-0 w-10 h-10 rounded-[3px] grid place-items-center bg-[#1f8f4e] text-white transition-colors hover:bg-[#187a42] active:scale-95"
          >
            <IconWhatsApp className="w-[18px] h-[18px]" />
          </a>
        </div>
      </div>
    </m.article>
  );
};

export default ProductCard;
