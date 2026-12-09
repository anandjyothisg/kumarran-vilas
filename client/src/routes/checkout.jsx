import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { shopMeta } from '../lib/seo.js';
import { SITE, whatsappLink } from '../config/site.js';
import { formatInr } from '../data/products.js';
import { clearCart, useCart } from '../commerce/cart.js';
import { newOrderRef, orderMessage, submit } from '../commerce/orders.js';
import { normaliseMobile, STATES, STEP_FIELDS, validate } from '../commerce/validate.js';
import { Button } from '../components/ui';
import Breadcrumbs from '../components/Breadcrumbs';
import { DemoBanner, TrustStrip } from '../components/shop/Trust';
import { IconWhatsApp } from '../components/Icons';

export function meta() {
  return shopMeta('Checkout');
}

const trail = [
  { name: 'Home', path: '/' },
  { name: 'Cart', path: '/cart' },
  { name: 'Checkout', path: '/checkout' },
];
const STEPS = ['Contact', 'Address', 'Delivery and payment', 'Review'];
const DRAFT = 'pkv-checkout-draft';
const LAST_ORDER = 'pkv-last-order';
const CONFIRM_LATER = { id: 'confirm-later', label: 'Confirmed by us after you place the order' };
const blank = { name: '', mobile: '', email: '', line1: '', line2: '', landmark: '', pin: '', city: '', state: '', delivery: CONFIRM_LATER.id, payment: CONFIRM_LATER.id, note: '' };

const readDraft = () => {
  try { return { ...blank, ...JSON.parse(sessionStorage.getItem(DRAFT) ?? '{}') }; } catch { return blank; }
};

const inputCls = (bad) =>
  `mt-1 block w-full min-h-12 rounded-[3px] bg-white px-3 text-base text-ink ring-1 ${bad ? 'ring-2 ring-danger-strong' : 'ring-ink/25'} focus:outline-none focus:ring-2 focus:ring-ink`;

function Field({ id, label, error, hint, required = true, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}{!required && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1 text-[13px] text-muted">{hint}</p>}
      {error && <p id={`${id}-err`} className="mt-1 text-[13px] font-semibold text-danger-strong" role="alert">{error}</p>}
    </div>
  );
}

export default function Checkout() {
  const { lines, count, subtotal } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState(blank);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, failed: null });
  const heading = useRef(null);
  const c = SITE.commerce;

  // Draft restore (after hydration, so the server HTML and the first client render match).
  useEffect(() => { setForm(readDraft()); setReady(true); }, []);
  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem(DRAFT, JSON.stringify(form)); } catch { /* storage blocked */ }
  }, [form, ready]);

  const set = (name) => (e) => {
    setForm((f) => ({ ...f, [name]: e.target.value }));
    if (errors[name]) setErrors((x) => ({ ...x, [name]: '' }));
  };
  const field = (name, extra = {}) => ({
    id: `f-${name}`,
    name,
    value: form[name],
    onChange: set(name),
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': errors[name] ? `f-${name}-err` : undefined,
    className: inputCls(errors[name]),
    ...extra,
  });

  const goTo = (n) => {
    setStep(n);
    requestAnimationFrame(() => heading.current?.focus());
  };
  const next = (e) => {
    e?.preventDefault();
    const found = validate(form, STEP_FIELDS[step]);
    setErrors(found);
    const firstBad = STEP_FIELDS[step].find((f) => found[f]);
    if (firstBad) { document.getElementById(`f-${firstBad}`)?.focus(); return; }
    goTo(step + 1);
  };

  const deliveryOptions = c.shippingOptions ?? [CONFIRM_LATER];
  const paymentOptions = c.paymentOptions ?? [CONFIRM_LATER];
  const chosen = (list, id) => list.find((o) => o.id === id) ?? list[0];

  const buildOrder = () => {
    const delivery = chosen(deliveryOptions, form.delivery);
    const payment = chosen(paymentOptions, form.payment);
    return {
      ref: newOrderRef(),
      createdAt: new Date().toISOString(),
      currency: SITE.currency,
      mode: c.mode,
      lines: lines.map(({ sku, slug, name, size, qty, unitPrice, lineTotal }) => ({ sku, slug, name, size, qty, unitPrice, lineTotal })),
      subtotal,
      contact: { name: form.name.trim(), mobile: normaliseMobile(form.mobile), email: form.email.trim() },
      address: { line1: form.line1.trim(), line2: form.line2.trim(), landmark: form.landmark.trim(), pin: form.pin.trim(), city: form.city.trim(), state: form.state, country: 'India' },
      delivery: { id: delivery.id, label: delivery.label },
      payment: { id: payment.id, label: payment.label },
      note: form.note.trim(),
    };
  };

  const place = async () => {
    // Re-check everything before sending, whatever step the visitor jumped from.
    const found = validate(form, [...STEP_FIELDS[0], ...STEP_FIELDS[1]]);
    if (Object.keys(found).length) {
      setErrors(found);
      goTo(Object.keys(found).some((k) => STEP_FIELDS[0].includes(k)) ? 0 : 1);
      return;
    }
    const order = buildOrder();
    setState({ busy: true, failed: null });
    try {
      const result = await submit(order);
      try { sessionStorage.setItem(LAST_ORDER, JSON.stringify({ order, result })); } catch { /* storage blocked */ }
      if (result.whatsappUrl) window.open(result.whatsappUrl, '_blank', 'noopener');
      clearCart();
      try { sessionStorage.removeItem(DRAFT); } catch { /* ignore */ }
      navigate('/order/confirmed');
    } catch (err) {
      setState({ busy: false, failed: { message: err?.message ?? 'Something went wrong.', whatsapp: whatsappLink(orderMessage(order)) } });
    }
  };

  // The cart lives in the browser, so the server-rendered page cannot know whether it is empty. It shows
  // the heading and a reserved area (no layout shift when the real content arrives).
  if (!ready) {
    return (
      <div className="min-h-[70dvh] bg-gradient-to-b from-amber-50 to-amber-100">
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-28 lg:pt-8">
          <Breadcrumbs trail={trail} className="mb-6" />
          <h1 className="font-[family-name:var(--font-display)] text-[1.875rem] font-bold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[2.5rem]">Checkout</h1>
          <DemoBanner className="mt-4" />
          <p className="mt-6 min-h-[110dvh] text-stone-700">Loading your cart…</p>
        </div>
      </div>
    );
  }

  if (lines.length === 0 && !state.busy) {
    return (
      <div className="min-h-[70dvh] bg-gradient-to-b from-amber-50 to-amber-100">
        <div className="mx-auto max-w-3xl px-4 pb-20 pt-8">
          <Breadcrumbs trail={trail} className="mb-6" />
          <h1 className="font-[family-name:var(--font-display)] text-[1.875rem] font-bold text-ink">Checkout</h1>
          <p className="mt-4 text-lg font-semibold text-ink" data-testid="checkout-empty">Your cart is empty.</p>
          <p className="mt-1 text-stone-700">Add something first, then come back to check out.</p>
          <Button variant="primary" size="lg" to="/products" className="mt-5">Browse products</Button>
        </div>
      </div>
    );
  }

  const summary = (
    <>
      <ul className="divide-y divide-ink/10 text-sm">
        {lines.map((l) => (
          <li key={l.key} className="flex items-start justify-between gap-3 py-2.5">
            <span className="min-w-0 text-ink">{l.name}{l.size ? ` (${l.size})` : ''} <span className="text-muted">× {l.qty}</span></span>
            <span className="shrink-0 font-semibold tabular-nums text-ink">{formatInr(l.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 flex items-baseline justify-between border-t border-ink/10 pt-3 text-ink">
        <span className="font-semibold">Subtotal at MRP</span>
        <span className="text-xl font-bold tabular-nums" data-testid="checkout-subtotal">{formatInr(subtotal)}</span>
      </p>
      <p className="mt-1 text-[12.5px] text-muted">Delivery charge and payment are confirmed with you; nothing is added automatically.</p>
    </>
  );

  return (
    <div className="min-h-[70dvh] bg-gradient-to-b from-amber-50 to-amber-100">
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-28 lg:pt-8">
        <Breadcrumbs trail={trail} className="mb-6" />
        <h1 className="font-[family-name:var(--font-display)] text-[1.875rem] font-bold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[2.5rem]">Checkout</h1>
        <DemoBanner className="mt-4" />

        <ol className="mt-6 grid grid-cols-4 gap-1.5" aria-label="Checkout progress">
          {STEPS.map((label, i) => (
            <li key={label} aria-current={i === step ? 'step' : undefined} className="min-w-0">
              <span className={`block h-1.5 rounded-full ${i <= step ? 'bg-ink' : 'bg-ink/15'}`} />
              <span className={`mt-1.5 block truncate text-[12px] sm:text-[13px] ${i === step ? 'font-bold text-ink' : 'text-muted'}`}>
                <span className="tabular-nums">{i + 1}.</span> {label}
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-12">
          {/* Order summary: collapsible on small screens, always visible on large ones */}
          <aside aria-label="Order summary" className="lg:order-2 lg:col-span-5">
            <details className="group rounded-[4px] bg-paper ring-1 ring-ink/10 lg:hidden" data-testid="summary-details">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-ink">
                <span className="font-semibold">Order summary ({count})</span>
                <span className="font-bold tabular-nums">{formatInr(subtotal)}</span>
              </summary>
              <div className="px-4 pb-4">{summary}</div>
            </details>
            <div className="hidden rounded-[4px] bg-paper p-5 ring-1 ring-ink/10 lg:sticky lg:top-24 lg:block">
              <h2 className="mb-2 text-lg font-bold text-ink">Order summary</h2>
              {summary}
              <TrustStrip className="mt-4" />
            </div>
          </aside>

          <section className="lg:order-1 lg:col-span-7" aria-labelledby="step-title">
            <form onSubmit={next} noValidate className="rounded-[4px] bg-paper p-5 ring-1 ring-ink/10 sm:p-7">
              <h2 id="step-title" ref={heading} tabIndex={-1} className="text-xl font-bold text-ink outline-none">{STEPS[step]}</h2>

              {step === 0 && (
                <div className="mt-5 grid gap-4">
                  <Field id="f-name" label="Full name" error={errors.name}>
                    <input {...field('name', { type: 'text', autoComplete: 'name' })} />
                  </Field>
                  <Field id="f-mobile" label="Mobile number" error={errors.mobile} hint="10 digits. We may call or message you on this number to confirm.">
                    <input {...field('mobile', { type: 'tel', inputMode: 'tel', autoComplete: 'tel-national', placeholder: '98765 43210' })} />
                  </Field>
                  <Field id="f-email" label="Email" required={false} error={errors.email}>
                    <input {...field('email', { type: 'email', inputMode: 'email', autoComplete: 'email' })} />
                  </Field>
                </div>
              )}

              {step === 1 && (
                <div className="mt-5 grid gap-4">
                  <Field id="f-line1" label="House number and street" error={errors.line1}>
                    <input {...field('line1', { type: 'text', autoComplete: 'address-line1' })} />
                  </Field>
                  <Field id="f-line2" label="Area or locality" required={false}>
                    <input {...field('line2', { type: 'text', autoComplete: 'address-line2' })} />
                  </Field>
                  <Field id="f-landmark" label="Landmark" required={false}>
                    <input {...field('landmark', { type: 'text' })} />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field id="f-pin" label="Pin code" error={errors.pin}>
                      <input {...field('pin', { type: 'text', inputMode: 'numeric', autoComplete: 'postal-code', maxLength: 6, pattern: '[0-9]*' })} />
                    </Field>
                    <Field id="f-city" label="City or town" error={errors.city}>
                      <input {...field('city', { type: 'text', autoComplete: 'address-level2' })} />
                    </Field>
                  </div>
                  <Field id="f-state" label="State" error={errors.state}>
                    <select {...field('state', { autoComplete: 'address-level1' })}>
                      <option value="">Choose your state</option>
                      {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Field>
                  <p className="text-sm text-muted">Country: India</p>
                </div>
              )}

              {step === 2 && (
                <div className="mt-5 grid gap-6">
                  <fieldset>
                    <legend className="text-sm font-semibold text-ink">Delivery</legend>
                    {c.shippingOptions === null && (
                      <p className="mt-1 text-[13px] text-muted">We deliver across India. The delivery charge and time are confirmed with you after you place the order.</p>
                    )}
                    <div className="mt-2 grid gap-2">
                      {deliveryOptions.map((o) => (
                        <label key={o.id} className="flex min-h-12 cursor-pointer items-start gap-3 rounded-[3px] bg-white p-3 ring-1 ring-ink/20 has-[:checked]:ring-2 has-[:checked]:ring-ink">
                          <input type="radio" name="delivery" value={o.id} checked={form.delivery === o.id || (c.shippingOptions === null)} onChange={set('delivery')} className="mt-1 h-5 w-5 accent-ink" />
                          <span className="text-sm text-ink">{o.label}{o.price !== undefined && <b> · {o.price === 0 ? 'Free' : formatInr(o.price)}</b>}{o.eta && <span className="block text-muted">{o.eta}</span>}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className="text-sm font-semibold text-ink">Payment</legend>
                    {c.paymentOptions === null && (
                      <p className="mt-1 text-[13px] text-muted">How to pay is confirmed with you after you place the order. No payment is asked for here.</p>
                    )}
                    {c.prepaidDiscountLabel && <p className="mt-1 text-[13px] font-semibold text-ink">{c.prepaidDiscountLabel}</p>}
                    <div className="mt-2 grid gap-2">
                      {paymentOptions.map((o) => (
                        <label key={o.id} className="flex min-h-12 cursor-pointer items-start gap-3 rounded-[3px] bg-white p-3 ring-1 ring-ink/20 has-[:checked]:ring-2 has-[:checked]:ring-ink">
                          <input type="radio" name="payment" value={o.id} checked={form.payment === o.id || (c.paymentOptions === null)} onChange={set('payment')} className="mt-1 h-5 w-5 accent-ink" />
                          <span className="text-sm text-ink">{o.label}{o.note && <span className="block text-muted">{o.note}</span>}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <Field id="f-note" label="Note for the shop" required={false}>
                    <textarea {...field('note', { rows: 3, maxLength: 300 })} />
                  </Field>
                </div>
              )}

              {step === 3 && (
                <div className="mt-5 grid gap-4 text-sm text-ink">
                  {[
                    ['Contact', 0, [form.name, normaliseMobile(form.mobile) ?? form.mobile, form.email].filter(Boolean)],
                    ['Deliver to', 1, [form.line1, form.line2, form.landmark && `Near ${form.landmark}`, `${form.city}, ${form.state} ${form.pin}`, 'India'].filter(Boolean)],
                    ['Delivery and payment', 2, [`Delivery: ${chosen(deliveryOptions, form.delivery).label}`, `Payment: ${chosen(paymentOptions, form.payment).label}`, form.note && `Note: ${form.note}`].filter(Boolean)],
                  ].map(([title, at, rows]) => (
                    <div key={title} className="rounded-[3px] bg-white p-3 ring-1 ring-ink/10">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold">{title}</h3>
                        <button type="button" onClick={() => goTo(at)} className="inline-flex min-h-11 items-center px-1 font-semibold underline decoration-gold-line decoration-2 underline-offset-4">Change<span className="sr-only"> {title.toLowerCase()}</span></button>
                      </div>
                      {rows.map((r) => <p key={r}>{r}</p>)}
                    </div>
                  ))}
                  <TrustStrip className="lg:hidden" />
                  {state.failed && (
                    <div role="alert" className="rounded-[3px] bg-white p-3 ring-2 ring-danger-strong" data-testid="order-failed">
                      <p className="font-bold text-danger-strong">We could not place the order here.</p>
                      <p className="mt-1">{state.failed.message} Nothing was sent and no payment was taken. You can send the same order to us on WhatsApp instead.</p>
                      <Button variant="whatsapp" block className="mt-3" href={state.failed.whatsapp} target="_blank" rel="noopener noreferrer">
                        <IconWhatsApp className="h-5 w-5" /> Send this order on WhatsApp
                      </Button>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                {step > 0 ? (
                  <Button variant="ghost" onClick={() => goTo(step - 1)}>Back</Button>
                ) : (
                  <Link to="/cart" className="inline-flex min-h-12 items-center justify-center text-sm font-semibold text-ink underline decoration-gold-line decoration-2 underline-offset-4">Back to cart</Link>
                )}
                {step < 3 ? (
                  <Button variant="primary" size="lg" type="submit" data-testid="next-step">Continue</Button>
                ) : (
                  <Button variant="primary" size="lg" loading={state.busy} onClick={place} data-testid="place-order">
                    {state.busy ? 'Placing order…' : SITE.commerce.mode === 'whatsapp' ? 'Place order and open WhatsApp' : 'Place order'}
                  </Button>
                )}
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
