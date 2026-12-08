// Off by default. Nothing is loaded, stored or sent unless VITE_GA_ID (a Google
// Analytics 4 measurement ID such as "G-XXXXXXX") is set at build time AND the
// visitor has not asked for "Do Not Track". Only event names and a coarse
// "place" label are sent: never names, phone numbers, message text or any other
// personal data. See DEPLOYMENT.md for the consent considerations.
const GA_ID = import.meta.env.VITE_GA_ID;

let started = false;

function start() {
  if (started || !GA_ID || typeof window === 'undefined') return false;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return false;
  started = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  // No ad personalisation, no cookies for ads, IP anonymised by GA4 by default.
  window.gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(script);
  return true;
}

/**
 * @param {'order_whatsapp'|'call'|'directions'|'share'|'category_filter'|'chat_open'} name
 * @param {{place?: string, value?: string}} [params]  never personal data
 */
export function track(name, params = {}) {
  try {
    if (!GA_ID) return;
    if (!start() && typeof window.gtag !== 'function') return;
    window.gtag('event', name, params);
  } catch {
    // measurement must never break the page
  }
}
