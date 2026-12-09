import { lazy, Suspense, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { dismissToast, useDrawerOpen, useToast } from '../../commerce/cart.js';

// The drawer (and everything it needs) is a separate chunk: it downloads only when opened.
const CartDrawer = lazy(() => import('./CartDrawer'));

/**
 * Mounted once in the shell. Holds the "Added to cart / Removed" message with Undo (also the
 * live-region announcement for screen readers) and the lazily loaded mini-cart drawer.
 */
const ShopLayer = () => {
  const open = useDrawerOpen();
  const toast = useToast();
  const { pathname } = useLocation();
  const timer = useRef(null);
  // On a product page the mobile sticky bar sits above the bottom nav, so the toast rises above it.
  const stickyBar = pathname.startsWith('/products/');

  useEffect(() => {
    if (!toast) return undefined;
    timer.current = setTimeout(dismissToast, 7000);
    return () => clearTimeout(timer.current);
  }, [toast]);
  const hold = () => clearTimeout(timer.current);
  const resume = () => { if (toast) timer.current = setTimeout(dismissToast, 4000); };

  return (
    <>
      <div
        className={`no-print pointer-events-none fixed inset-x-3 flex justify-center md:inset-x-auto md:left-6 md:justify-start ${open ? 'z-[95]' : 'z-[55] md:bottom-6'}`}
        style={open ? { top: 'calc(0.75rem + env(safe-area-inset-top))' } : { bottom: `calc(${stickyBar ? '8.25rem' : '4.75rem'} + env(safe-area-inset-bottom))` }}
      >
        {/* The wrapper is always in the DOM so the announcement is read when the text changes */}
        <div role="status" aria-live="polite" className="pointer-events-auto">
          {toast && (
            <div
              key={toast.id}
              data-testid="toast"
              onMouseEnter={hold}
              onMouseLeave={resume}
              onFocus={hold}
              onBlur={resume}
              className="flex max-w-[min(26rem,calc(100vw-1.5rem))] flex-wrap items-center gap-x-3 rounded-[4px] bg-ink px-4 py-2.5 text-sm text-paper shadow-xl"
            >
              <span className="py-1.5 font-medium">{toast.message}</span>
              <span className="flex items-center">
                {toast.undo && (
                  <button
                    type="button"
                    onClick={() => { toast.undo(); dismissToast(); }}
                    className="inline-flex min-h-11 items-center px-2 font-bold text-pack-yellow underline underline-offset-4"
                  >
                    Undo
                  </button>
                )}
                {toast.viewCart && (
                  <Link to="/cart" onClick={dismissToast} className="inline-flex min-h-11 items-center px-2 font-bold text-pack-yellow underline underline-offset-4">
                    View cart
                  </Link>
                )}
                <button type="button" onClick={dismissToast} className="inline-flex min-h-11 min-w-11 items-center justify-center text-paper/80 hover:text-paper" aria-label="Dismiss message">
                  ×
                </button>
              </span>
            </div>
          )}
        </div>
      </div>
      {open && (
        <Suspense fallback={null}>
          <CartDrawer />
        </Suspense>
      )}
    </>
  );
};

export default ShopLayer;
