import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { formatInr } from '../../data/products.js';
import { getDrawerOpener, setDrawerOpen, useCart } from '../../commerce/cart.js';
import { IconClose } from '../Icons';
import { Button } from '../ui';
import CartLines from './CartLines';
import { TrustStrip } from './Trust';

const FOCUSABLE = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';

/**
 * Slide-over mini-cart. Focus is trapped while open, Escape closes, the page behind cannot scroll,
 * focus returns to whatever opened it, and it respects safe areas. Slide uses transform only.
 */
const CartDrawer = () => {
  const { lines, count, subtotal } = useCart();
  const ref = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const first = useRef(pathname);
  const close = () => setDrawerOpen(false);

  // leaving the page by any route change closes the drawer
  useEffect(() => { if (pathname !== first.current) close(); }, [pathname]);

  useEffect(() => {
    const el = ref.current;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden'; // scroll lock
    requestAnimationFrame(() => {
      el.classList.add('is-open');
      el.querySelector('[data-autofocus]')?.focus();
    });
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      const items = [...el.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      if (!items.length) return;
      const a = items[0];
      const z = items[items.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener('keydown', onKey);
    // focus must not leave the dialog by any route (Safari's Tab skips links, so Tab alone is not enough)
    const onFocusIn = (e) => { if (!el.contains(e.target)) el.querySelector('[data-autofocus]')?.focus(); };
    document.addEventListener('focusin', onFocusIn);
    const returnTo = getDrawerOpener();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocusIn);
      document.documentElement.style.overflow = prev;
      if (returnTo && document.contains(returnTo)) returnTo.focus();
    };
  }, []);

  const go = (to) => { close(); navigate(to); };

  return (
    <div className="no-print fixed inset-0 z-[90]" data-testid="cart-drawer">
      <div className="drawer-scrim absolute inset-0 bg-ink/50" onClick={close} aria-hidden="true" />
      <aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        className="drawer-panel absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper-pale shadow-2xl"
        style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
          <h2 id="drawer-title" className="text-lg font-bold text-ink">Your cart {count > 0 && <span className="text-muted">({count})</span>}</h2>
          <button type="button" onClick={close} data-autofocus className="grid h-11 w-11 place-items-center rounded-md text-ink hover:bg-paper-sand" aria-label="Close cart">
            <IconClose className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4">
          {lines.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-base font-semibold text-ink">Your cart is empty</p>
              <p className="mt-1 text-sm text-muted">Add a product and it will appear here.</p>
              <Button variant="primary" className="mt-5" onClick={() => go('/products')}>Browse products</Button>
            </div>
          ) : (
            <CartLines lines={lines} onNavigate={close} compact />
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-ink/10 bg-paper px-4 pt-3 pb-4">
            <p className="flex items-baseline justify-between text-ink">
              <span className="font-semibold">Subtotal at MRP</span>
              <span className="text-xl font-bold tabular-nums" data-testid="drawer-subtotal">{formatInr(subtotal)}</span>
            </p>
            <p className="mt-1 text-[12.5px] text-muted">Delivery and payment are confirmed at checkout.</p>
            <Button variant="primary" size="lg" block className="mt-3" onClick={() => go('/checkout')}>Checkout</Button>
            <Button variant="ghost" block className="mt-2" onClick={close}>Continue shopping</Button>
            <Link to="/cart" onClick={close} className="mt-2 flex min-h-11 items-center justify-center text-sm font-semibold text-ink underline decoration-gold-line decoration-2 underline-offset-4">View full cart</Link>
            <TrustStrip className="mt-3" />
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
