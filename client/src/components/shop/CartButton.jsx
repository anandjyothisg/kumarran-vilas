import { Link, useLocation } from 'react-router';
import { IconCart } from '../Icons';
import { setDrawerOpen, useCart } from '../../commerce/cart.js';

/** Header cart icon with a live item-count badge. Opens the mini-cart; on the cart and checkout pages it links to /cart. */
const CartButton = ({ className = '' }) => {
  const { count } = useCart();
  const { pathname } = useLocation();
  const label = count > 0 ? `Cart, ${count} ${count === 1 ? 'item' : 'items'}` : 'Cart, empty';
  const cls = `relative inline-flex h-11 w-11 items-center justify-center rounded-md text-ink transition-colors hover:bg-amber-100/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${className}`;
  const badge = (
    <>
      <IconCart className="h-6 w-6" />
      <span
        data-testid="cart-count"
        aria-hidden="true"
        className={`absolute -right-0.5 -top-0.5 grid min-w-[1.25rem] place-items-center rounded-full bg-ink px-1 text-[11px] font-bold leading-5 text-paper tabular-nums transition-[transform,opacity] duration-200 ${count > 0 ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`}
      >
        {count > 99 ? '99+' : count}
      </span>
    </>
  );
  if (pathname === '/cart' || pathname === '/checkout') {
    return <Link to="/cart" className={cls} aria-label={label}>{badge}</Link>;
  }
  return (
    <button type="button" className={cls} aria-label={label} aria-haspopup="dialog" onClick={(e) => setDrawerOpen(true, e.currentTarget)}>
      {badge}
    </button>
  );
};

export default CartButton;
