import { Link, useLocation } from 'react-router';
import { IconHome, IconGrid, IconCart, IconPhone, IconPin } from './Icons';
import { setDrawerOpen, useCart } from '../commerce/cart.js';
import { SITE } from '../config/site.js';
import { track } from '../lib/analytics.js';

/**
 * Fixed bottom navigation for small screens only. Every item is a real
 * destination or a working contact action — no placeholders.
 */
const MobileNav = () => {
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  const onProducts = pathname === '/products';
  const { count } = useCart();

  const itemClass =
    'flex flex-1 flex-col items-center justify-center gap-1 min-h-14 py-2 text-xs font-medium transition-[color,transform] duration-150 active:scale-90';

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-accent-soft bg-white/95"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Quick navigation"
    >
      <div className="flex items-stretch">
        <Link to="/" className={`${itemClass} ${onHome ? 'text-accent-strong' : 'text-stone-600'}`} aria-current={onHome ? 'page' : undefined}>
          <IconHome className="w-[22px] h-[22px]" />
          <span>Home</span>
        </Link>

        <Link to="/products" className={`${itemClass} ${onProducts ? 'text-accent-strong' : 'text-stone-600'}`} aria-current={onProducts ? 'page' : undefined}>
          <IconGrid className="w-[22px] h-[22px]" />
          <span>Products</span>
        </Link>

        <button type="button" onClick={(e) => setDrawerOpen(true, e.currentTarget)} className={`${itemClass} relative text-stone-600`} aria-haspopup="dialog" aria-label={count > 0 ? `Cart, ${count} ${count === 1 ? 'item' : 'items'}` : 'Cart, empty'}>
          <span className="relative">
            <IconCart className="w-[22px] h-[22px]" />
            <span data-testid="cart-count-mobile" aria-hidden="true" className={`absolute -right-2 -top-1.5 grid min-w-[1.125rem] place-items-center rounded-full bg-ink px-1 text-[10px] font-bold leading-[1.125rem] text-paper tabular-nums ${count > 0 ? '' : 'hidden'}`}>{count > 99 ? '99+' : count}</span>
          </span>
          <span>Cart</span>
        </button>

        <a href={`tel:${SITE.primaryPhone.tel}`} onClick={() => track('call', { place: 'mobile_nav' })} className={`${itemClass} text-stone-600`}>
          <IconPhone className="w-[22px] h-[22px]" />
          <span>Call</span>
        </a>

        <a
          href={SITE.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('directions', { place: 'mobile_nav' })}
          className={`${itemClass} text-stone-600`}
        >
          <IconPin className="w-[22px] h-[22px]" />
          <span>Visit</span>
        </a>
      </div>
    </nav>
  );
};

export default MobileNav;
