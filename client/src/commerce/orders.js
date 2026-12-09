// The order adapter: ONE small interface, `submit(order)`, chosen by SITE.commerce.mode.
//   demo      nothing leaves the browser; resolves with a reference so the whole flow can be shown
//   whatsapp  builds a written order and returns a wa.me link (opened by the caller)
//   live      reserved: throws OrderServiceNotConnected. Wire a real API here (docs/COMMERCE_UI.md)
// The order handed to submit() contains lines with the prices the BROWSER computed. A real service
// must ignore them and re-price from its own catalogue.
import { SITE, whatsappLink } from '../config/site.js';
import { formatInr } from '../data/products.js';

export class OrderServiceNotConnected extends Error {
  constructor() {
    super('The order service is not connected yet.');
    this.name = 'OrderServiceNotConnected';
  }
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function newOrderRef(now = new Date()) {
  const d = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `${SITE.commerce.orderRefPrefix}-${d}-${[...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join('')}`;
}

/** Plain-text order for WhatsApp. Prices are MRP as printed; the shop confirms everything else. */
export function orderMessage(order) {
  const lines = order.lines.map((l, i) => `${i + 1}. ${l.name}${l.size ? ` (${l.size})` : ''} × ${l.qty} @ ${formatInr(l.unitPrice)} = ${formatInr(l.lineTotal)}`);
  const a = order.address;
  return [
    `Hello ${SITE.shortName}, I would like to place an order (ref ${order.ref}):`,
    '',
    ...lines,
    `Items total at MRP: ${formatInr(order.subtotal)}`,
    '',
    `Name: ${order.contact.name}`,
    `Mobile: ${order.contact.mobile}`,
    ...(order.contact.email ? [`Email: ${order.contact.email}`] : []),
    `Deliver to: ${[a.line1, a.line2, a.landmark && `Near ${a.landmark}`, `${a.city}, ${a.state} ${a.pin}`].filter(Boolean).join(', ')}`,
    `Delivery: ${order.delivery.label}`,
    `Payment: ${order.payment.label}`,
    ...(order.note ? [`Note: ${order.note}`] : []),
    '',
    'Please confirm availability, the delivery charge and how to pay.',
  ].join('\n');
}

const adapters = {
  async demo(order) {
    return { ref: order.ref, mode: 'demo' };
  },
  async whatsapp(order) {
    return { ref: order.ref, mode: 'whatsapp', whatsappUrl: whatsappLink(orderMessage(order)) };
  },
  async live() {
    // Connect your order API here, for example:
    //   POST /orders with { ref, items: lines.map(({ sku, qty }) => ({ sku, qty })), contact, address };
    //   the server re-prices from sku + qty and returns { orderId, paymentSession };
    //   open Razorpay or Cashfree Checkout with paymentSession and confirm on the server webhook,
    //   never in the browser.
    throw new OrderServiceNotConnected();
  },
};

/** @returns {Promise<{ref: string, mode: string, whatsappUrl?: string}>} */
export function submit(order, mode = SITE.commerce.mode) {
  const run = adapters[mode];
  if (!run) return Promise.reject(new Error(`Unknown COMMERCE_MODE "${mode}"`));
  return run(order);
}
