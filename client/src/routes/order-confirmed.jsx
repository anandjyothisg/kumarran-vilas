import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { shopMeta } from '../lib/seo.js';
import { SITE } from '../config/site.js';
import { formatInr } from '../data/products.js';
import { Button } from '../components/ui';
import { DemoBanner, TrustStrip } from '../components/shop/Trust';
import { IconCheck, IconWhatsApp } from '../components/Icons';

export function meta() {
  return shopMeta('Order confirmation');
}

const LAST_ORDER = 'pkv-last-order'; // written by routes/checkout.jsx

export default function OrderConfirmed() {
  const [last, setLast] = useState(undefined); // undefined = not read yet
  useEffect(() => {
    try { setLast(JSON.parse(sessionStorage.getItem(LAST_ORDER) ?? 'null')); } catch { setLast(null); }
  }, []);
  const order = last?.order;
  const mode = last?.result?.mode ?? SITE.commerce.mode;

  return (
    <div className="min-h-[70dvh] bg-gradient-to-b from-amber-50 to-amber-100">
      <div className="mx-auto max-w-3xl px-4 pb-24 pt-8 sm:px-6">
        <DemoBanner className="mb-6" />
        {order ? (
          <div data-testid="order-confirmed">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-proof-icon text-white"><IconCheck className="h-6 w-6" /></span>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-[1.875rem] font-bold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[2.5rem]">
              {mode === 'demo' ? 'Demo order complete' : mode === 'whatsapp' ? 'Your order is ready to send' : 'Thank you'}
            </h1>
            <p className="mt-3 text-lg text-stone-700">
              Reference <b className="font-mono text-ink" data-testid="order-ref">{order.ref}</b>
            </p>

            <section className="mt-6 rounded-[4px] bg-paper p-5 ring-1 ring-ink/10" aria-labelledby="what-next">
              <h2 id="what-next" className="text-lg font-bold text-ink">What happens next</h2>
              {mode === 'demo' && <p className="mt-2 text-stone-700">This is a demo store, so nothing was sent to the shop and no payment was taken. To order for real, call or message us.</p>}
              {mode === 'whatsapp' && (
                <>
                  <p className="mt-2 text-stone-700">Your order has been written out as a WhatsApp message. <b>It reaches the shop only when you press send in WhatsApp.</b> The shop then confirms availability, the delivery charge and how to pay.</p>
                  {last.result.whatsappUrl && (
                    <Button variant="whatsapp" size="lg" block className="mt-4" href={last.result.whatsappUrl} target="_blank" rel="noopener noreferrer" data-testid="open-whatsapp">
                      <IconWhatsApp className="h-5 w-5" /> Open WhatsApp to send your order
                    </Button>
                  )}
                </>
              )}
              {mode === 'live' && <p className="mt-2 text-stone-700">The shop will confirm your order with you.</p>}
            </section>

            <section className="mt-4 rounded-[4px] bg-paper p-5 ring-1 ring-ink/10" aria-labelledby="summary-title">
              <h2 id="summary-title" className="text-lg font-bold text-ink">Order summary</h2>
              <ul className="mt-2 divide-y divide-ink/10 text-sm">
                {order.lines.map((l) => (
                  <li key={`${l.slug}-${l.size}`} className="flex justify-between gap-3 py-2.5">
                    <span className="text-ink">{l.name}{l.size ? ` (${l.size})` : ''} <span className="text-muted">× {l.qty}</span></span>
                    <span className="font-semibold tabular-nums text-ink">{formatInr(l.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 flex justify-between border-t border-ink/10 pt-3 font-bold text-ink"><span>Subtotal at MRP</span><span className="tabular-nums">{formatInr(order.subtotal)}</span></p>
              <p className="mt-3 text-sm text-ink">{order.contact.name} · {order.contact.mobile}<br />{[order.address.line1, order.address.line2, order.address.city, order.address.state, order.address.pin].filter(Boolean).join(', ')}</p>
            </section>

            <p className="mt-6 text-sm text-stone-700">
              Questions about an order? Call <a className="font-semibold underline decoration-gold-line decoration-2 underline-offset-4" href={`tel:${SITE.primaryPhone.tel}`}>{SITE.primaryPhone.label}</a> or see <Link className="font-semibold underline decoration-gold-line decoration-2 underline-offset-4" to="/contact">how to reach us</Link>. Quote the reference above.
            </p>
            <Button variant="primary" size="lg" to="/products" className="mt-6">Continue shopping</Button>
            <TrustStrip className="mt-8" />
          </div>
        ) : last === null ? (
          <div data-testid="no-order">
            <h1 className="font-[family-name:var(--font-display)] text-[1.875rem] font-bold text-ink">No recent order</h1>
            <p className="mt-3 text-stone-700">There is no order to show on this device. Your cart is still where you left it.</p>
            <Button variant="primary" size="lg" to="/products" className="mt-5">Browse products</Button>
          </div>
        ) : (
          <h1 className="font-[family-name:var(--font-display)] text-[1.875rem] font-bold text-ink">Order confirmation</h1>
        )}
      </div>
    </div>
  );
}
