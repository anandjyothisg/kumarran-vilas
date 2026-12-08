import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { m, AnimatePresence } from 'motion/react';
import {
  IconWhatsApp, IconPhone, IconShare, IconChevronLeft, IconChevronRight,
  IconPlus, IconMinus, IconTruck, IconShield, IconAward,
} from './Icons';
import { getRelatedProducts, getProductContent, getProductDescription, formatInr, productName } from '../data/products';
import { getCategory } from '../data/categories.js';
import { SITE, whatsappLink } from '../config/site.js';
import { imgSize } from '../lib/img.js';
import { track } from '../lib/analytics.js';
import { EASE_OUT } from './motion-tokens';
import ProductCard from './ProductCard';
import Breadcrumbs from './Breadcrumbs';

const INK = '#4a1610';

// Real facts only: the brand's labels, each backed by something verifiable.
const PROOF = [
  { icon: IconShield, title: '100% Authentic', note: `Traditional preparation since ${SITE.foundingYear}` },
  { icon: IconAward, title: 'Trusted Brand', note: `Regd. trade mark No. ${SITE.trademarkNo}` },
  { icon: IconTruck, title: 'All-India Delivery', note: 'Retail & wholesale supply' },
];

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } } };
const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } },
};

const ProductDetailPage = ({ product }) => {
  const name = productName(product);
  const category = getCategory(product.category);
  const images = product.images;
  const packs = product.mrp ?? [];
  const description = getProductDescription(product);
  const { specs } = getProductContent(product);
  const related = getRelatedProducts(product);

  const [imgIndex, setImgIndex] = useState(0);
  const [packIndex, setPackIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [shareStatus, setShareStatus] = useState('');
  const trackRef = useRef(null);

  const pack = packs[packIndex];
  const total = pack ? pack.price * qty : null;

  // One swipeable photo track for every screen; arrows and thumbnails drive it.
  const goTo = (i) => {
    const track = trackRef.current;
    if (!track) return;
    const next = (i + images.length) % images.length;
    track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
  };
  const onTrackScroll = () => {
    const track = trackRef.current;
    if (track) setImgIndex(Math.round(track.scrollLeft / track.clientWidth));
  };

  const orderText = pack
    ? `Hello Kumarran Vilas, I would like to order:\n${qty} × ${name} (${pack.size ?? 'pack'}), MRP ${formatInr(pack.price)} each.\nTotal at MRP: ${formatInr(total)}.\nPlease confirm availability and delivery.`
    : `Hello Kumarran Vilas, I would like the price and pack sizes of ${name} (quantity: ${qty}).`;
  const whatsappHref = whatsappLink(orderText);

  const handleShare = async () => {
    const url = window.location.href;
    track('share', { place: 'product' });
    if (navigator.share) {
      try {
        await navigator.share({ title: name, text: `${name} from ${SITE.brandName}`, url });
      } catch {
        // share sheet dismissed
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareStatus('Link copied');
    } catch {
      setShareStatus('Could not copy the link');
    }
    setTimeout(() => setShareStatus(''), 2500);
  };

  return (
    <div className="bg-gradient-to-b from-amber-50 to-amber-100 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-16 lg:pt-8 lg:pb-24">
        <Breadcrumbs
          className="mb-5 lg:mb-8"
          trail={[
            { name: 'Home', path: '/' },
            { name: category.shortName, path: category.path },
            { name, path: null },
          ]}
        />

        <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-12 gap-7 lg:gap-12">
          {/* ---------------- Gallery ---------------- */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 lg:self-start">
            <div className="relative bg-[#fbf7ee] p-2 rounded-[4px] ring-1 ring-[#4a1610]/10 shadow-[0_1px_0_rgba(74,22,16,0.05),0_14px_34px_-22px_rgba(74,22,16,0.4)]">
              <div className="relative aspect-square rounded-[2px] overflow-hidden bg-[radial-gradient(75%_75%_at_50%_40%,#fbf3e1_0%,#efe2c6_100%)]">
                <div
                  ref={trackRef}
                  onScroll={onTrackScroll}
                  className="absolute inset-0 flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
                  aria-roledescription="carousel"
                  aria-label={`${name} photographs`}
                >
                  {images.map((src, i) => (
                    <div key={src} className="relative shrink-0 w-full h-full snap-center" aria-hidden={i !== imgIndex}>
                      <img
                        src={src}
                        alt={`${name}, photograph ${i + 1} of ${images.length}`}
                        {...imgSize(src)}
                        loading={i === 0 ? 'eager' : 'lazy'}
                        fetchPriority={i === 0 ? 'high' : 'auto'}
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-contain p-6 sm:p-10"
                      />
                    </div>
                  ))}
                </div>

                {product.featured && (
                  <span className="absolute top-3 left-3 rounded-[2px] bg-[#4a1610] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#f3dfa6]">
                    Premium
                  </span>
                )}
                {images.length > 1 && (
                  <>
                    <span className="absolute bottom-3 right-3 rounded-[2px] bg-[#fbf7ee]/90 px-2 py-0.5 text-xs font-semibold text-[#4a1610] tabular-nums" aria-hidden="true">
                      {imgIndex + 1} / {images.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => goTo(imgIndex - 1)}
                      className="hidden md:grid absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 place-items-center rounded-[3px] bg-[#fbf7ee]/95 text-[#4a1610] ring-1 ring-[#4a1610]/10 hover:bg-white transition-colors active:scale-95"
                      aria-label="Previous photograph"
                    >
                      <IconChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goTo(imgIndex + 1)}
                      className="hidden md:grid absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 place-items-center rounded-[3px] bg-[#fbf7ee]/95 text-[#4a1610] ring-1 ring-[#4a1610]/10 hover:bg-white transition-colors active:scale-95"
                      aria-label="Next photograph"
                    >
                      <IconChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
                {images.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Show photograph ${i + 1}`}
                    aria-current={i === imgIndex ? 'true' : undefined}
                    className={`shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-[3px] overflow-hidden bg-[#f3ead6] transition-[box-shadow,opacity] duration-200 ${
                      i === imgIndex ? 'ring-2 ring-[#4a1610] opacity-100' : 'ring-1 ring-[#4a1610]/10 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={src} alt="" {...imgSize(src)} loading="lazy" decoding="async" className="w-full h-full object-contain p-1.5" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ---------------- Details and ordering ---------------- */}
          <m.div className="lg:col-span-5" variants={stagger} initial={false} animate="show">
            <m.p variants={rise} className="text-[13px] font-semibold text-[#6f5240]">{category.name}</m.p>
            <m.h1
              variants={rise}
              className="mt-1.5 font-[family-name:var(--font-display)] text-[1.875rem] sm:text-[2.25rem] lg:text-[2.5rem] font-bold leading-[1.08] tracking-[-0.025em]"
              style={{ color: INK }}
            >
              {name}
            </m.h1>
            <m.span variants={rise} aria-hidden="true" className="mt-5 block h-px w-full bg-gradient-to-r from-[#c9a24b] via-[#e8cf86] to-[#c9a24b]/0" />

            {/* Price and packs */}
            {pack ? (
              <m.div variants={rise} className="mt-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[12px] font-semibold text-[#6f5240]">MRP{pack.size ? ` · ${pack.size}` : ''}</p>
                    <div className="relative h-[3.25rem] overflow-hidden">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <m.p
                          key={`${pack.size}-${pack.price}`}
                          className="font-[family-name:var(--font-display)] text-[2.75rem] font-bold leading-[1.15] tracking-[-0.03em] tabular-nums"
                          style={{ color: INK }}
                          initial={{ y: '70%', opacity: 0 }}
                          animate={{ y: '0%', opacity: 1 }}
                          exit={{ y: '-70%', opacity: 0 }}
                          transition={{ duration: 0.35, ease: EASE_OUT }}
                        >
                          {formatInr(pack.price)}
                        </m.p>
                      </AnimatePresence>
                    </div>
                  </div>
                  <p className="pb-2 text-[12px] text-[#6f5240] text-right">As printed on the pack</p>
                </div>

                {packs.length > 1 && (
                  <fieldset className="mt-5">
                    <legend className="text-sm font-semibold mb-2.5" style={{ color: INK }}>Choose a pack</legend>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {packs.map((p, i) => {
                        const active = i === packIndex;
                        return (
                          <button
                            key={`${p.size}-${p.price}`}
                            type="button"
                            onClick={() => setPackIndex(i)}
                            aria-pressed={active}
                            className={`min-h-[52px] px-3 py-2 rounded-[3px] text-left transition-colors duration-200 active:scale-[0.98] ${
                              active
                                ? 'bg-[#4a1610] text-[#fbf7ee] ring-1 ring-[#4a1610]'
                                : 'bg-[#fbf7ee] text-[#4a1610] ring-1 ring-[#4a1610]/15 hover:ring-[#4a1610]/40'
                            }`}
                          >
                            <span className="block text-sm font-semibold leading-tight">{p.size ?? 'Per pack'}</span>
                            <span className={`block text-[12.5px] tabular-nums ${active ? 'text-[#f3dfa6]' : 'text-[#6f5240]'}`}>{formatInr(p.price)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                )}
              </m.div>
            ) : (
              <m.div variants={rise} className="mt-5 rounded-[4px] bg-[#fbf7ee] ring-1 ring-[#4a1610]/10 p-4">
                <p className="font-semibold" style={{ color: INK }}>Price on request</p>
                <p className="mt-1 text-sm text-stone-600">This product isn&apos;t in our printed MRP list. Message or call us and we&apos;ll share the packs and price.</p>
              </m.div>
            )}

            {/* Quantity */}
            <m.div variants={rise} className="mt-6 flex items-center justify-between gap-4">
              <p className="text-sm font-semibold" style={{ color: INK }} id="qty-label">Quantity</p>
              <div className="inline-flex items-stretch rounded-[3px] ring-1 ring-[#4a1610]/20 bg-[#fbf7ee]" role="group" aria-labelledby="qty-label">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-11 h-11 grid place-items-center text-[#4a1610] hover:bg-[#f3ead6] transition-colors" aria-label="Decrease quantity">
                  <IconMinus className="w-4 h-4" />
                </button>
                <output className="w-12 grid place-items-center font-bold tabular-nums" style={{ color: INK }} aria-live="polite">{qty}</output>
                <button type="button" onClick={() => setQty((q) => Math.min(999, q + 1))} className="w-11 h-11 grid place-items-center text-[#4a1610] hover:bg-[#f3ead6] transition-colors" aria-label="Increase quantity">
                  <IconPlus className="w-4 h-4" />
                </button>
              </div>
            </m.div>

            {/* Order */}
            <m.div variants={rise} className="mt-6">
              <m.a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                whileTap={{ scale: 0.98 }}
                onClick={() => track('order_whatsapp', { place: 'product' })}
                className="flex items-center justify-center gap-2.5 w-full min-h-[54px] rounded-[3px] bg-[#167a40] text-white text-base font-bold transition-colors hover:bg-[#126633]"
              >
                <IconWhatsApp className="w-5 h-5" />
                Order on WhatsApp
              </m.a>
              {pack && (
                <p className="mt-2 text-center text-[13px] text-[#6f5240] tabular-nums">
                  {qty} × {pack.size ?? 'pack'} · {formatInr(total)} at MRP · we confirm delivery on WhatsApp
                </p>
              )}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a
                  href={`tel:${SITE.primaryPhone.tel}`}
                  onClick={() => track('call', { place: 'product' })}
                  className="flex items-center justify-center gap-2 min-h-12 rounded-[3px] bg-[#fbf7ee] ring-1 ring-[#4a1610]/20 text-[#4a1610] font-semibold text-sm hover:ring-[#4a1610]/50 transition-shadow active:scale-[0.98]"
                >
                  <IconPhone className="w-4 h-4" /> Call to order
                </a>
                <button
                  type="button"
                  onClick={handleShare}
                  className="flex items-center justify-center gap-2 min-h-12 rounded-[3px] bg-[#fbf7ee] ring-1 ring-[#4a1610]/20 text-[#4a1610] font-semibold text-sm hover:ring-[#4a1610]/50 transition-shadow active:scale-[0.98]"
                >
                  <IconShare className="w-4 h-4" /> Share
                </button>
              </div>
              <p className="mt-2 min-h-5 text-center text-sm text-[#6f5240]" role="status">{shareStatus}</p>
            </m.div>

            {/* Proof */}
            <m.ul variants={rise} className="mt-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-px rounded-[4px] overflow-hidden ring-1 ring-[#4a1610]/10 bg-[#4a1610]/10">
              {PROOF.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="flex items-start gap-3 bg-[#fbf7ee] p-3.5">
                    <Icon className="w-5 h-5 mt-0.5 shrink-0 text-[#a77b2b]" />
                    <span>
                      <span className="block text-sm font-bold" style={{ color: INK }}>{item.title}</span>
                      <span className="block text-[12.5px] leading-snug text-[#6f5240]">{item.note}</span>
                    </span>
                  </li>
                );
              })}
            </m.ul>
          </m.div>
        </div>

        {/* ---------------- About and specifications ---------------- */}
        <div className="mt-14 lg:mt-20 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-12 gap-4 lg:gap-6">
          <m.section
            aria-labelledby="about-title"
            className="lg:col-span-7 rounded-[4px] bg-[#fbf7ee] ring-1 ring-[#4a1610]/10 p-5 sm:p-8"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
          >
            <h2 id="about-title" className="text-xl sm:text-2xl font-bold" style={{ color: INK }}>About this product</h2>
            <span aria-hidden="true" className="mt-3 block h-px w-10 bg-[#c9a24b]" />
            <p className="mt-4 text-[0.9375rem] sm:text-base leading-relaxed text-stone-700">{description}</p>
            <p className="mt-3 text-[0.9375rem] sm:text-base leading-relaxed text-stone-700">
              Made in Palani since {SITE.foundingYear} by {SITE.brandName}, a family-run shop now in its third generation.{' '}
              <Link to="/about" className="font-semibold text-[#4a1610] underline decoration-[#c9a24b] decoration-2 underline-offset-4">Read our story</Link>.
            </p>

            <h3 className="mt-7 text-base font-bold" style={{ color: INK }}>Pack sizes and MRP</h3>
            {packs.length > 0 ? (
              <table className="mt-2 w-full text-left text-sm">
                <caption className="sr-only">Pack sizes and printed MRP for {name}</caption>
                <thead>
                  <tr className="border-b border-[#4a1610]/20 text-[#6f5240]">
                    <th scope="col" className="py-2 pr-4 font-semibold">Pack</th>
                    <th scope="col" className="py-2 text-right font-semibold">MRP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dashed divide-[#4a1610]/15">
                  {packs.map((p) => (
                    <tr key={`${p.size}-${p.price}`}>
                      <th scope="row" className="py-2.5 pr-4 font-semibold" style={{ color: INK }}>{p.size ?? 'Per pack'}</th>
                      <td className="py-2.5 text-right tabular-nums font-semibold" style={{ color: INK }}>{formatInr(p.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-stone-700">Price on request. Message or call us for the pack sizes and price of this product.</p>
            )}
            <p className="mt-3 text-[13px] text-[#6f5240]">MRP as printed on the pack. Wholesale and bulk rates are shared on WhatsApp or by phone.</p>

            <p className="mt-6 text-[0.9375rem] leading-relaxed text-stone-700">
              This product is part of our{' '}
              <Link to={category.path} className="font-semibold text-[#4a1610] underline decoration-[#c9a24b] decoration-2 underline-offset-4">{category.name}</Link>{' '}
              range. For ordering, delivery and wholesale, see our{' '}
              <Link to="/faq" className="font-semibold text-[#4a1610] underline decoration-[#c9a24b] decoration-2 underline-offset-4">questions and answers</Link>.
            </p>
          </m.section>

          <m.section
            aria-labelledby="specs-title"
            className="lg:col-span-5 rounded-[4px] bg-[#fbf7ee] ring-1 ring-[#4a1610]/10 p-5 sm:p-8"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.08 }}
          >
            <h2 id="specs-title" className="text-xl sm:text-2xl font-bold" style={{ color: INK }}>Specifications</h2>
            <span aria-hidden="true" className="mt-3 block h-px w-10 bg-[#c9a24b]" />
            <dl className="mt-4 divide-y divide-dashed divide-[#4a1610]/15">
              {packs.length > 0 && (
                <div className="flex justify-between gap-6 py-2.5">
                  <dt className="text-sm text-[#6f5240]">Pack sizes</dt>
                  <dd className="text-sm font-semibold text-right" style={{ color: INK }}>{packs.map((p) => p.size ?? 'Per pack').join(', ')}</dd>
                </div>
              )}
              {Object.entries(specs).map(([label, value]) => (
                <div key={label} className="flex justify-between gap-6 py-2.5">
                  <dt className="text-sm text-[#6f5240]">{label}</dt>
                  <dd className="text-sm font-semibold text-right" style={{ color: INK }}>{value}</dd>
                </div>
              ))}
            </dl>
          </m.section>
        </div>

        {/* ---------------- Related ---------------- */}
        {related.length > 0 && (
          <section aria-labelledby="related-title" className="mt-16 lg:mt-24">
            <div className="flex items-end justify-between gap-4 mb-5 lg:mb-8">
              <h2 id="related-title" className="t-h2 text-maroon-800">You May Also Like</h2>
              <Link to={category.path} className="shrink-0 pb-1 text-sm font-semibold text-[#4a1610] underline decoration-[#c9a24b] decoration-2 underline-offset-4">
                More {category.shortName.toLowerCase()} products
              </Link>
            </div>
            <ul className="-mx-4 sm:mx-0 px-4 sm:px-0 flex lg:grid lg:grid-cols-4 gap-3 sm:gap-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar pb-2">
              {related.map((p, i) => (
                <m.li
                  key={p.id}
                  className="shrink-0 w-[46%] sm:w-[31%] lg:w-auto snap-start"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                  transition={{ duration: 0.6, ease: EASE_OUT, delay: i * 0.06 }}
                >
                  <ProductCard product={p} />
                </m.li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetailPage;
