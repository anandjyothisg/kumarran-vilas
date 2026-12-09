# Shop UI (cart, checkout, order confirmation)

UI and UX only. There is **no backend and no payment** in this repo. The interface is built so a real order service and payment gateway can be connected later without redoing it.

## What a visitor can do

1. **Product cards**: "Add to cart" on single-pack products; "Choose pack" (opens the product) on multi-pack products; "Request price on WhatsApp" where the printed price list has no price.
2. **Product page**: pack selector (price updates), quantity stepper, "Add to cart" and "Buy now", and a small secondary "Ask on WhatsApp" link. A sticky "Add to cart" bar appears on small screens while the main buttons are off screen. Without JavaScript the page still shows the price table, the phone number and the WhatsApp link, plus a note that the cart needs JavaScript.
3. **Cart**: header icon with a live count badge, a slide-over mini-cart (focus trapped, Escape closes, page scroll locked, safe areas), and a full `/cart` page. Quantities change in place; "Remove" and "Added" show a message with **Undo**. The cart lives in `localStorage` (inside try/catch, so blocked storage still works for the page view), survives refresh and stays in sync across tabs.
4. **Checkout** (`/checkout`): four steps with a progress indicator: Contact, Address, Delivery and payment, Review. Inline validation, autofill attributes, 16 px inputs, a collapsible order summary on small screens and a fixed one on large screens.
5. **Confirmation** (`/order/confirmed`): reference, summary, what happens next, how to contact.

Nothing on any of these screens invents a discount, rating, stock level, urgency, delivery promise or payment badge. The footer WhatsApp enquiry is unchanged.

## Modes (`SITE.commerce.mode` in `client/src/config/site.js`)

Set by editing the file, or per build with the environment variable `VITE_COMMERCE_MODE` (`demo`, `whatsapp`, `live`).

| Mode | What "Place order" does | Banner |
|---|---|---|
| `demo` (default) | Runs the whole flow, sends nothing, takes no payment. | "Demo store: no payment is taken and no order is placed." on the cart, every checkout screen and the confirmation |
| `whatsapp` | Writes the order as a message (items, quantities, MRP prices, contact, address, delivery and payment choices, note), opens `https://wa.me/<shop number>?text=...`, then shows the confirmation with an "Open WhatsApp to send your order" button. The order reaches the shop only when the visitor presses send in WhatsApp, and the confirmation says so. Works today with no backend. | none |
| `live` | Reserved. The adapter throws `OrderServiceNotConnected`; the checkout shows "We could not place the order here. Nothing was sent..." with a button that sends the same order on WhatsApp. | none |

## The adapter (`client/src/commerce/orders.js`)

One interface: `submit(order, mode?) -> Promise<{ ref, mode, whatsappUrl? }>`.

```
order = {
  ref, createdAt, currency, mode,
  lines: [{ sku, slug, name, size, qty, unitPrice, lineTotal }],
  subtotal,
  contact: { name, mobile (10 digits), email },
  address: { line1, line2, landmark, pin, city, state, country },
  delivery: { id, label }, payment: { id, label }, note
}
```

Cart storage (`commerce/cart.js`) keeps only `{ slug, size, qty }`. Prices, names and SKUs are looked up from `data/products.js` each time, so a tampered `localStorage` cannot change a price the interface shows.

## Where to connect a real order API and payment gateway

Everything is in `adapters.live` in `commerce/orders.js` (commented there) and the `place()` function in `routes/checkout.jsx`.

1. **Order API.** `POST /orders` with `{ ref, items: [{ sku, qty }], contact, address, delivery, payment, note }`. The server recalculates prices, delivery and totals from **its own** catalogue and rejects unknown SKUs. **Never trust a price from the browser**: the `unitPrice` and `lineTotal` in the order are for display and for the WhatsApp message only.
2. **Payment.** The server creates the payment session (Razorpay Orders or Cashfree Checkout) for the amount it computed. The browser only opens the provider's checkout with the session id the server returned.
3. **Confirmation.** Mark an order paid from the provider's **webhook** on the server (verify its signature), never from the browser redirect. The `/order/confirmed` page should then read the order status from the server by `ref`, instead of `sessionStorage`.
4. **Config.** Fill `SITE.commerce.shippingOptions`, `paymentOptions`, `prepaidDiscountLabel` and `minimumOrder` with the owner's real facts; the checkout then shows real choices instead of "confirmed by us after you place the order". A shipping option is `{ id, label, price, eta }`; a payment option is `{ id, label, note }`.
5. **Privacy and legal.** Collecting addresses makes `/privacy`, `/terms`, `/shipping` and `/returns` real obligations: finish and lawyer-review them first (CONTENT_TO_VERIFY.md). The current policy and FAQ text still says there is no online checkout and that orders are placed on WhatsApp or by phone. That is true in `demo` and `whatsapp` modes but must be rewritten before `live`.
6. **Server-side checks to add**: stock, minimum order, GST invoicing, abuse and rate limiting, idempotency on retries.

## SEO and performance rules for the shop screens

- `/cart`, `/checkout`, `/order/confirmed`: `noindex, nofollow`, no canonical, no JSON-LD, not in the sitemap, `Disallow` in every `robots.txt` group. `npm run verify:seo` asserts all of it.
- Product JSON-LD is unchanged; `Offer` still matches the visible printed MRP.
- The mini-cart drawer is loaded only when opened (`React.lazy`); the cart, checkout and confirmation pages are separate route chunks. The cart store is a small module in the main bundle (it drives the header badge).
- No analytics, trackers or third-party scripts were added.

## Tests

`npm run test:e2e` builds in `demo` mode, runs the journeys in Chromium, Firefox and WebKit at 390x844 and 1440x900, builds in `whatsapp` mode and runs them again, then rebuilds the default build. Journeys: add from a card and from a product page, pack and quantity changes, undo add and remove, refresh persistence, two-tab sync, drawer focus trap / Escape / scroll lock / focus return, checkout validation, a full demo order, a full WhatsApp order (the generated URL and message are asserted; WhatsApp is never opened), a product without a price, empty cart and checkout, no horizontal overflow, and the footer WhatsApp link. Screenshots go to the git-ignored `reports/visual/shop/`.
