// End-to-end shop journeys on the BUILT site, in Chromium, Firefox and WebKit, at 390x844 and 1440x900.
//   npm run test:e2e                 builds twice (demo, then COMMERCE_MODE=whatsapp), runs both, rebuilds the default
//   node scripts/e2e-shop.mjs --mode=demo|whatsapp [--only=chromium] [--shots]   (expects a finished build of that mode)
// The chat API is stubbed and WhatsApp is never opened: window.open is replaced by a recorder.
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { chromium, firefox, webkit } from 'playwright';
import { SITE } from '../src/config/site.js';
import { submit, OrderServiceNotConnected } from '../src/commerce/orders.js';

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? '').split('=')[1] ?? d;
const MODE = arg('mode', 'demo');
const ONLY = arg('only', '');
const SHOTS = process.argv.includes('--shots');
const PORT = 4420;
const BASE = `http://localhost:${PORT}`;
const shotDir = '../reports/visual/shop';
if (SHOTS) fs.mkdirSync(shotDir, { recursive: true });

const server = spawn(process.execPath, ['scripts/serve-build.mjs', String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));

const failures = [];
let passed = 0;
const ok = (cond, name, detail = '') => { if (cond) passed += 1; else failures.push(`${name}${detail ? `: ${detail}` : ''}`); };

const SLUG_MULTI = '/products/special-javvathu-scented-viboothi'; // 1 kg 300, 500 g 150
const SLUG_REQUEST = '/products/plain-viboothi-unscented'; // no printed price
const count = async (page) => (await page.locator('header [data-testid="cart-count"]').first().textContent()).trim();
const settle = async (page) => { await page.waitForLoadState('networkidle'); await page.waitForTimeout(500); };
const nextStep = async (page) => { await page.getByTestId('next-step').click(); await page.waitForTimeout(300); };
const open = async (page, path) => { await page.goto(BASE + path, { waitUntil: 'load' }); await settle(page); };

async function journeys(engName, eng, vpName, viewport) {
  const tag = `${engName} ${vpName} ${MODE}`;
  const browser = await eng.launch();
  const ctx = await browser.newContext({ viewport });
  await ctx.route(/onrender\.com|groq/, (r) => r.fulfill({ status: 503, body: 'stub' }));
  await ctx.addInitScript(() => {
    sessionStorage.setItem('pkv-splash', '1');
    window.__opened = [];
    window.open = (url) => { window.__opened.push(String(url)); return null; };
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = async (name) => { if (SHOTS && engName === 'chromium') await page.screenshot({ path: `${shotDir}/${MODE}-${vpName}-${name}.png` }); };

  // ---- empty states ----
  await open(page, '/cart');
  ok(await page.getByTestId('empty-cart').isVisible(), `${tag} empty cart`);
  await shot('cart-empty');
  await open(page, '/checkout');
  ok(await page.getByTestId('checkout-empty').isVisible(), `${tag} empty checkout`);

  // ---- add from a card (single-pack product), undo ----
  await open(page, '/products');
  const card = page.getByTestId('card-add').first();
  await card.click();
  ok((await count(page)) === '1', `${tag} badge after card add`, await count(page));
  ok(await page.getByTestId('toast').isVisible(), `${tag} toast after add`);
  await page.getByRole('button', { name: 'Undo' }).click();
  ok((await count(page)) === '0', `${tag} undo add`, await count(page));
  await card.click();
  ok((await count(page)) === '1', `${tag} re-add`);
  await shot('products-added');

  // ---- product page: choose pack, quantity, add ----
  await open(page, SLUG_MULTI);
  await page.locator('button[aria-pressed]', { hasText: '500 g' }).click();
  await page.getByRole('button', { name: /Increase quantity/ }).click();
  ok((await page.getByTestId('add-to-cart').textContent()).includes('₹300'), `${tag} price updates with pack and quantity`, await page.getByTestId('add-to-cart').textContent());
  await page.getByTestId('add-to-cart').click();
  ok((await count(page)) === '3', `${tag} badge after product add`, await count(page));
  await shot('product-added');
  ok((await page.getByRole('link', { name: 'Ask on WhatsApp' }).getAttribute('href')).startsWith(`https://wa.me/${SITE.whatsappNumber}`), `${tag} secondary Ask on WhatsApp`);

  // ---- persistence and two-tab sync ----
  await page.reload();
  await settle(page);
  ok((await count(page)) === '3', `${tag} cart survives refresh`, await count(page));
  const tab2 = await ctx.newPage();
  await tab2.goto(BASE + '/products');
  await settle(tab2);
  ok((await count(tab2)) === '3', `${tag} second tab sees the cart`);
  await tab2.getByTestId('card-add').first().click();
  await page.waitForFunction(() => document.querySelector('header [data-testid="cart-count"]')?.textContent.trim() === '4', null, { timeout: 4000 }).catch(() => {});
  ok((await count(page)) === '4', `${tag} cart syncs across tabs`, await count(page));
  await tab2.close();

  // ---- drawer: focus trap, escape, scroll lock, focus return ----
  const opener = page.locator('header button[aria-label^="Cart"]:visible').first();
  await opener.click();
  const drawer = page.getByTestId('cart-drawer');
  await drawer.waitFor();
  await page.waitForTimeout(500); // the drawer's effects (scroll lock, focus) run just after it mounts
  ok((await page.evaluate(() => document.documentElement.style.overflow)) === 'hidden', `${tag} drawer locks scroll`);
  for (let i = 0; i < 14; i += 1) await page.keyboard.press('Tab');
  ok(await page.evaluate(() => !!document.activeElement?.closest('[data-testid="cart-drawer"]')), `${tag} drawer traps focus`);
  await shot('drawer');
  await page.getByRole('button', { name: /^Remove .* from cart$/ }).first().click();
  ok(await page.getByTestId('toast').isVisible(), `${tag} remove shows toast`);
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.keyboard.press('Escape');
  await drawer.waitFor({ state: 'detached' });
  ok((await page.evaluate(() => document.documentElement.style.overflow)) !== 'hidden', `${tag} scroll lock released`);
  ok(await page.evaluate(() => !!document.activeElement?.closest('header')), `${tag} focus returns to the cart button`);

  // ---- cart page ----
  await open(page, '/cart');
  ok((await page.getByTestId('cart-line').count()) >= 2, `${tag} cart page lines`);
  const before = await page.getByTestId('cart-subtotal').textContent();
  await page.getByRole('button', { name: /^Increase quantity/ }).first().click();
  ok((await page.getByTestId('cart-subtotal').textContent()) !== before, `${tag} subtotal follows quantity`);
  await shot('cart');
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${tag} no horizontal overflow on /cart`);

  // ---- checkout: validation ----
  await page.getByTestId('go-checkout').click();
  await settle(page);
  await nextStep(page);
  ok((await page.locator('[role="alert"]').count()) >= 2, `${tag} contact errors shown`);
  await page.locator('#f-name').fill('A');
  await page.locator('#f-mobile').fill('12345');
  await nextStep(page);
  ok((await page.locator('#f-mobile-err').textContent()).includes('10-digit'), `${tag} bad mobile rejected`);
  await shot('checkout-errors');
  await page.locator('#f-name').fill('Test Shopper');
  await page.locator('#f-mobile').fill('+91 98765 43210');
  await page.locator('#f-email').fill('not-an-email');
  await nextStep(page);
  ok((await page.locator('#f-email-err').count()) === 1, `${tag} bad email rejected`);
  await page.locator('#f-email').fill('');
  await nextStep(page);
  await page.locator('#f-line1').fill('12 Test Street');
  await page.locator('#f-pin').fill('12345');
  await page.locator('#f-city').fill('Palani');
  await nextStep(page);
  ok((await page.locator('#f-pin-err').count()) === 1 && (await page.locator('#f-state-err').count()) === 1, `${tag} pin and state errors`);
  await page.locator('#f-pin').fill('624601');
  await page.locator('#f-state').selectOption('Tamil Nadu');
  ok(
    (await page.locator('#f-line1').evaluate((e) => e.getAttribute('autocomplete'))) === 'address-line1' && (await page.locator('#f-pin').evaluate((e) => e.getAttribute('inputmode'))) === 'numeric',
    `${tag} autofill attributes`,
  );
  ok((await page.locator('#f-line1').evaluate((e) => parseFloat(getComputedStyle(e).fontSize))) >= 16, `${tag} inputs are 16px or larger`);
  await nextStep(page);
  await shot('checkout-delivery');
  ok(MODE === 'demo' ? await page.getByTestId('demo-banner').isVisible() : (await page.getByTestId('demo-banner').count()) === 0, `${tag} demo banner matches mode`);
  await nextStep(page);
  await shot('checkout-review');

  // ---- place the order ----
  await page.getByTestId('place-order').click();
  await page.getByTestId('order-confirmed').waitFor({ timeout: 6000 });
  ok((await page.getByTestId('order-ref').textContent()).startsWith(`${SITE.commerce.orderRefPrefix}-`), `${tag} order reference`);
  ok((await count(page)) === '0', `${tag} cart emptied after the order`, await count(page));
  await shot('confirmed');
  const opened = await page.evaluate(() => window.__opened);
  if (MODE === 'whatsapp') {
    ok(opened.length === 1 && opened[0].startsWith(`https://wa.me/${SITE.whatsappNumber}?text=`), `${tag} WhatsApp URL generated`, opened[0]?.slice(0, 60));
    const text = decodeURIComponent((opened[0] ?? '').split('?text=')[1] ?? '');
    ok(/Test Shopper/.test(text) && /9876543210/.test(text) && /12 Test Street/.test(text) && /624601/.test(text) && /Special Quality Javvathu Scented Viboothi/.test(text) && /Items total at MRP/.test(text), `${tag} WhatsApp message content`);
    if (viewport.width === 390 && engName === 'chromium') fs.writeFileSync('../reports/visual/shop/whatsapp-message.txt', text);
  } else {
    ok(opened.length === 0, `${tag} demo mode opens nothing`);
    ok(await page.getByTestId('demo-banner').isVisible(), `${tag} demo banner on confirmation`);
  }

  // ---- priced on request ----
  await open(page, SLUG_REQUEST);
  ok((await page.getByTestId('add-to-cart').count()) === 0, `${tag} no add-to-cart without a price`);
  ok(await page.getByRole('link', { name: 'Request price on WhatsApp' }).first().isVisible(), `${tag} request price button on product page`);
  await open(page, '/products');
  ok((await page.getByRole('link', { name: /Request price of .* on WhatsApp/ }).count()) >= 1, `${tag} request price button on a card`);

  // ---- footer WhatsApp untouched, no JS errors ----
  const footerHref = await page.locator('footer a[href^="https://wa.me/"]').first().getAttribute('href').catch(() => null);
  ok(footerHref !== null && footerHref.startsWith(`https://wa.me/${SITE.whatsappNumber}`), `${tag} footer WhatsApp link present`, String(footerHref));
  ok(errors.length === 0, `${tag} no page errors`, errors.join(' | ').slice(0, 200));
  await browser.close();
}

if (MODE === 'demo') {
  // the adapter's reserved live mode fails loudly and cleanly
  let threw = false;
  try { await submit({}, 'live'); } catch (e) { threw = e instanceof OrderServiceNotConnected; }
  ok(threw, 'live mode throws OrderServiceNotConnected');
}
for (const [engName, eng] of Object.entries({ chromium, firefox, webkit })) {
  if (ONLY && ONLY !== engName) continue;
  for (const [vpName, viewport] of Object.entries({ mobile: { width: 390, height: 844 }, desktop: { width: 1440, height: 900 } })) {
    try { await journeys(engName, eng, vpName, viewport); } catch (e) { failures.push(`${engName} ${vpName} ${MODE}: crashed: ${String(e.message).split('\n').slice(0, 3).join(' ').slice(0, 220)} @ ${(String(e.stack).match(/e2e-shop\.mjs:\d+/) ?? [''])[0]}`); }
  }
}
server.kill();
console.log(`e2e ${MODE}: ${passed} checks passed, ${failures.length} failed`);
if (failures.length) { console.log(failures.map((f) => ` - ${f}`).join('\n')); process.exit(1); }
