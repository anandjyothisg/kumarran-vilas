// ONE place for every fact that appears in components, JSON-LD, meta tags, the
// sitemap, llms.txt and the Merchant Center feed. Change a value here and it
// changes everywhere. Plain ES module (no JSX, no browser APIs) so the build
// scripts in /scripts can import it too.
//
// Values come from the repo only (old Footer/Story/Legacy and server/knowledge.js).
// Anything the owner still has to supply is `null` and is simply not rendered.

export const SITE = {
  // --- Brand -------------------------------------------------------------
  // The spelling "Kumarran" vs "Kumaran" is undecided (see CONTENT_TO_VERIFY.md).
  // Defaults follow the current UI. To switch, edit these three lines only.
  brandName: 'Palani Kumarran Vilas',
  shortName: 'Kumarran Vilas',
  legalName: 'Palani Kumaran Vilas Viboothi Store', // as written in the story text and server/knowledge.js
  tagline: 'Viboothi, sandal and pooja products from Palani since 1940',
  foundingYear: 1940,

  // --- Site --------------------------------------------------------------
  // Preferred host. The owner has to confirm www vs apex (DEPLOYMENT.md). The
  // non-preferred host must 301 to this one.
  url: 'https://www.palanikumaranvilas.com',
  locale: 'en_IN', // Open Graph form
  lang: 'en-IN', // <html lang>
  themeColor: '#5C2116',

  // --- Contact -----------------------------------------------------------
  phones: [
    { label: '+91 94430 60703', tel: '+919443060703', kind: 'mobile' },
    { label: '+91 99944 65006', tel: '+919994465006', kind: 'mobile' },
    { label: '04545-240302', tel: '+914545240302', kind: 'landline' },
    { label: '04545-240320', tel: '+914545240320', kind: 'landline' },
  ],
  whatsappNumber: '919443060703', // digits only, as wa.me expects
  primaryPhone: { label: '+91 94430 60703', tel: '+919443060703' },
  email: 'palanikumaranvilas1940@gmail.com',

  address: {
    streetAddress: 'No. 105, Sannathi Street, Adivaram',
    locality: 'Palani',
    region: 'Tamil Nadu',
    postalCode: '624601',
    country: 'IN',
  },
  // From server/knowledge.js ("Factory — Mullai Nagar, Kalikkanaickenpatti Road, Palani - 624601").
  factoryAddress: 'Mullai Nagar, Kalikkanaickenpatti Road, Palani - 624601',

  mapsUrl: 'https://maps.app.goo.gl/KmhuoCn2KzfwA7DG7',
  mapsEmbedUrl:
    'https://www.google.com/maps?q=No.105,+Sannathi+Street,+Adivaram,+Palani,+Tamil+Nadu+624601&output=embed',
  // TODO(owner): exact coordinates (not in the repo; only a Maps short link). Omitted from JSON-LD until set.
  geo: null, // shape: { latitude: <number>, longitude: <number> }. Never guess these.
  // TODO(owner): opening hours. The shop says hours are not published. Contact page and JSON-LD show nothing until set.
  // Free text for the page, e.g. 'Mon-Sat 9am-8pm'. Structured version (optional) for JSON-LD:
  // [{ days: ['Monday', ...], opens: '09:00', closes: '20:00' }]
  openingHoursText: null,
  openingHours: null,

  // --- Identifiers already public on the old and new site -------------------
  trademarkNo: '254739',
  gstin: '33AIOPG7435M1ZV',
  founder: 'Thiru. K. Sivagnana Nadar',
  presentProprietors: ['K.S.G. Gnanasekaran', 'K.S.G. Palanikumar'],

  // --- Social profiles ---------------------------------------------------
  // `verified: false` => shown in the footer as before, but NOT put in JSON-LD
  // `sameAs` until the owner confirms the profile exists (FIRST_MEASUREMENTS 1.1).
  socials: [
    { label: 'Facebook', url: 'https://facebook.com/kumarranvilas', verified: false },
    { label: 'Instagram', url: 'https://instagram.com/kumarranvilas', verified: false },
    { label: 'YouTube', url: 'https://youtube.com/@kumarranvilas', verified: false },
  ],

  // --- Assets ------------------------------------------------------------
  logo: '/images/logo_foot.webp',
  defaultOgImage: '/images/og-image.jpg',

  // --- Currency ----------------------------------------------------------
  currency: 'INR',

  // --- API (chat) ----------------------------------------------------------
  apiOrigin: 'https://kumarran-vilas.onrender.com',

  // --- Shop / checkout (UI only; docs/COMMERCE_UI.md) ------------------------------
  // mode: 'demo'     full flow, nothing is sent; every checkout screen says so (default until the owner decides)
  //       'whatsapp' "Place order" opens WhatsApp with the order written out (works today, no backend)
  //       'live'     reserved for a real order API and payment gateway; not connected, the UI falls back gracefully
  // Every fact below is null until the owner supplies it; nothing is invented. Where null, the checkout says
  // that the shop confirms it after the order is placed. Listed in CONTENT_TO_VERIFY.md.
  commerce: {
    mode: import.meta.env?.VITE_COMMERCE_MODE ?? 'demo',
    // TODO(owner): delivery options as [{ id, label, price (number, INR, 0 for free), eta (text) }]. null = "confirmed by us after you place the order".
    shippingOptions: null,
    // TODO(owner): payment options as [{ id, label, note }] (for example prepaid online, cash on delivery). null = "confirmed by us".
    paymentOptions: null,
    // TODO(owner): a discount label for prepaid orders. null = nothing is promoted.
    prepaidDiscountLabel: null,
    // TODO(owner): minimum order value in INR, if any. null = none stated.
    minimumOrder: null,
    orderRefPrefix: 'PKV',
  },

  // --- Owner-confirmed facts (all false/null until the owner says so) ---------
  // Merchant listing markup and the shipping/returns pages are driven by these.
  confirmed: {
    inStockDefault: false, // owner confirms products are generally in stock -> Offer.availability + feed availability
    shippingPolicy: false, // real shipping rules written on /shipping
    returnPolicy: false, // real returns rules written on /returns
    legalReviewed: false, // lawyer-reviewed /privacy and /terms
  },
};

export const absoluteUrl = (path = '/') => `${SITE.url}${path.startsWith('/') ? path : `/${path}`}`;

export const whatsappLink = (text) =>
  `https://wa.me/${SITE.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const addressLines = () => [
  SITE.address.streetAddress + ',',
  `${SITE.address.locality} – ${SITE.address.postalCode}, ${SITE.address.region}`,
];
