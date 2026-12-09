// Cart store: one small module, no provider. Holds only references (product slug + pack size +
// quantity); prices are looked up from data/products.js every time they are shown, so a stale or
// edited value in localStorage can never change what is charged. (A real order service must still
// re-price on the server: docs/COMMERCE_UI.md.)
import { useSyncExternalStore } from 'react';
import { getProductBySlug, packSku, productName } from '../data/products.js';

const KEY = 'pkv-cart-v1';
const MAX_QTY = 99;
const EMPTY = Object.freeze({ items: [] });

let state = EMPTY;
let loaded = false;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

const lineKey = (slug, size) => `${slug}|${size ?? ''}`;

const sanitize = (raw) => {
  try {
    const items = JSON.parse(raw)?.items;
    if (!Array.isArray(items)) return EMPTY;
    const clean = [];
    for (const it of items) {
      const product = getProductBySlug(it?.slug);
      const pack = product?.mrp?.find((p) => (p.size ?? '') === (it.size ?? ''));
      const qty = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(it?.qty))));
      if (product && pack && Number.isFinite(qty)) clean.push({ slug: product.slug, size: pack.size ?? '', qty });
    }
    return { items: clean };
  } catch {
    return EMPTY;
  }
};

const load = () => {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = sanitize(raw);
  } catch {
    // storage blocked (private mode, disabled): the cart still works for this page view
  }
  // another tab changed the cart
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    state = e.newValue ? sanitize(e.newValue) : EMPTY;
    emit();
  });
};

const save = () => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
};

const set = (items) => {
  state = { items };
  save();
  emit();
};

// ---- announcements and undo toast (a tiny second store) -------------------
let toast = null; // { id, message, undo?: () => void, viewCart?: boolean }
let toastId = 0;
const toastListeners = new Set();
const notifyToast = () => toastListeners.forEach((l) => l());
export const showToast = (message, undo, viewCart = false) => {
  toast = { id: ++toastId, message, undo, viewCart };
  notifyToast();
};
export const dismissToast = () => {
  toast = null;
  notifyToast();
};
export const useToast = () =>
  useSyncExternalStore(
    (cb) => { toastListeners.add(cb); return () => toastListeners.delete(cb); },
    () => toast,
    () => null,
  );

// ---- drawer open state ----------------------------------------------------
let drawerOpen = false;
const drawerListeners = new Set();
let drawerOpener = null;
/** The element that opened the drawer (Safari does not focus a clicked button, so it is passed in explicitly). */
export const getDrawerOpener = () => drawerOpener;
export const setDrawerOpen = (v, from) => {
  if (v) drawerOpener = from ?? (typeof document === 'undefined' ? null : document.activeElement);
  drawerOpen = v;
  drawerListeners.forEach((l) => l());
};
export const useDrawerOpen = () =>
  useSyncExternalStore(
    (cb) => { drawerListeners.add(cb); return () => drawerListeners.delete(cb); },
    () => drawerOpen,
    () => false,
  );

// ---- actions ----------------------------------------------------------------
export function addItem(slug, size = '', qty = 1) {
  load();
  const product = getProductBySlug(slug);
  if (!product) return false;
  const before = state.items;
  const k = lineKey(slug, size);
  const found = before.find((i) => lineKey(i.slug, i.size) === k);
  const next = found
    ? before.map((i) => (i === found ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i))
    : [...before, { slug, size, qty: Math.min(MAX_QTY, qty) }];
  set(next);
  showToast(`Added to cart: ${qty} × ${productName(product)}${size ? ` (${size})` : ''}`, () => set(before), true);
  return true;
}

export function setQty(slug, size, qty) {
  load();
  const q = Math.min(MAX_QTY, Math.max(1, Math.floor(qty)));
  set(state.items.map((i) => (lineKey(i.slug, i.size) === lineKey(slug, size) ? { ...i, qty: q } : i)));
}

export function removeItem(slug, size) {
  load();
  const before = state.items;
  const gone = before.find((i) => lineKey(i.slug, i.size) === lineKey(slug, size));
  if (!gone) return;
  set(before.filter((i) => i !== gone));
  const product = getProductBySlug(slug);
  showToast(`Removed from cart: ${productName(product)}${size ? ` (${size})` : ''}`, () => set(before));
}

export function clearCart() {
  load();
  set([]);
}

// ---- reading ------------------------------------------------------------------
const subscribe = (cb) => {
  load();
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const getSnapshot = () => {
  load();
  return state;
};

/** Cart lines with name, image, unit price and line total resolved from the catalogue. */
export function resolveLines(items) {
  const lines = [];
  for (const it of items) {
    const product = getProductBySlug(it.slug);
    const pack = product?.mrp?.find((p) => (p.size ?? '') === it.size);
    if (!product || !pack) continue;
    lines.push({
      key: lineKey(it.slug, it.size),
      slug: product.slug,
      sku: packSku(product, pack),
      name: productName(product),
      size: pack.size ?? '',
      image: product.stage ?? product.images[0],
      tint: product.tint,
      qty: it.qty,
      unitPrice: pack.price,
      lineTotal: pack.price * it.qty,
    });
  }
  return lines;
}

const cache = new WeakMap();
const derive = (snap) => {
  let d = cache.get(snap);
  if (!d) {
    const lines = resolveLines(snap.items);
    d = { lines, count: lines.reduce((n, l) => n + l.qty, 0), subtotal: lines.reduce((s, l) => s + l.lineTotal, 0) };
    cache.set(snap, d);
  }
  return d;
};

/** { lines, count, subtotal } (empty on the server and during hydration). */
export const useCart = () => derive(useSyncExternalStore(subscribe, getSnapshot, () => EMPTY));
export { MAX_QTY };
