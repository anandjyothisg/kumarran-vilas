import { Link } from 'react-router';
import { shopMeta } from '../lib/seo.js';
import { formatInr, products } from '../data/products.js';
import { SITE } from '../config/site.js';
import { useCart } from '../commerce/cart.js';
import { Button } from '../components/ui';
import Breadcrumbs from '../components/Breadcrumbs';
import CartLines from '../components/shop/CartLines';
import ProductCard from '../components/ProductCard';
import { DemoBanner, TrustStrip } from '../components/shop/Trust';

export function meta() {
  return shopMeta('Your cart');
}

const trail = [
  { name: 'Home', path: '/' },
  { name: 'Cart', path: '/cart' },
];

export default function Cart() {
  const { lines, count, subtotal } = useCart();
  const suggestions = products.filter((p) => p.mrp?.length === 1).slice(0, 4);
  const min = SITE.commerce.minimumOrder;

  return (
    <div className="min-h-[70dvh] bg-gradient-to-b from-amber-50 to-amber-100">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pb-28 lg:pt-8">
        <Breadcrumbs trail={trail} className="mb-6" />
        <h1 className="font-[family-name:var(--font-display)] text-[1.875rem] font-bold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[2.5rem]">Your cart</h1>
        <DemoBanner className="mt-4" />

        {lines.length === 0 ? (
          <div className="mt-8" data-testid="empty-cart">
            <p className="text-lg font-semibold text-ink">Your cart is empty.</p>
            <p className="mt-1 text-stone-700">Add a product and it will wait here. Your cart is kept on this device.</p>
            <Button variant="primary" size="lg" to="/products" className="mt-5">Browse products</Button>
            <h2 className="mt-12 text-xl font-bold text-ink">You may like</h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {suggestions.map((p, i) => <li key={p.id}><ProductCard product={p} priority={i < 2} /></li>)}
            </ul>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-12">
            <section aria-label="Items in your cart" className="lg:col-span-7">
              <div className="rounded-[4px] bg-paper px-4 ring-1 ring-ink/10 sm:px-6">
                <CartLines lines={lines} />
              </div>
              <Link to="/products" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-ink underline decoration-gold-line decoration-2 underline-offset-4">Continue shopping</Link>
            </section>
            <aside aria-label="Order summary" className="lg:col-span-5">
              <div className="rounded-[4px] bg-paper p-5 ring-1 ring-ink/10 lg:sticky lg:top-24">
                <h2 className="text-lg font-bold text-ink">Summary</h2>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between"><dt className="text-muted">Items ({count})</dt><dd className="font-semibold tabular-nums text-ink">{formatInr(subtotal)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="text-right text-ink">Confirmed by us at checkout</dd></div>
                </dl>
                <p className="mt-3 flex items-baseline justify-between border-t border-ink/10 pt-3 text-ink">
                  <span className="font-semibold">Subtotal at MRP</span>
                  <span className="text-2xl font-bold tabular-nums" data-testid="cart-subtotal">{formatInr(subtotal)}</span>
                </p>
                {min !== null && subtotal < min && <p className="mt-2 text-sm text-ink" role="status">Minimum order {formatInr(min)}.</p>}
                <Button variant="primary" size="lg" block to="/checkout" className="mt-4" data-testid="go-checkout" aria-disabled={min !== null && subtotal < min}>Checkout</Button>
                <TrustStrip className="mt-4" />
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
