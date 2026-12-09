import { Link } from 'react-router';
import { SITE } from '../../config/site.js';
import { IconAward, IconPhone, IconShield } from '../Icons';

/** Compact trust strip: only facts the repo already states (since 1940, trade mark, contact) plus policy links. */
export const TrustStrip = ({ className = '' }) => (
  <div className={`rounded-[4px] bg-paper p-4 ring-1 ring-ink/10 ${className}`}>
    <ul className="grid gap-2.5 text-[13px] text-ink">
      <li className="flex items-start gap-2.5"><IconShield className="mt-0.5 h-5 w-5 shrink-0 text-proof-icon" /> Family-run in Palani since {SITE.foundingYear}</li>
      <li className="flex items-start gap-2.5"><IconAward className="mt-0.5 h-5 w-5 shrink-0 text-proof-icon" /> Regd. trade mark No. {SITE.trademarkNo}</li>
      <li className="flex items-start gap-2.5">
        <IconPhone className="mt-0.5 h-5 w-5 shrink-0 text-proof-icon" />
        <span>Questions? Call <a className="font-semibold underline decoration-gold-line decoration-2 underline-offset-4" href={`tel:${SITE.primaryPhone.tel}`}>{SITE.primaryPhone.label}</a></span>
      </li>
    </ul>
    <p className="mt-3 border-t border-ink/10 pt-3 text-[13px] text-muted">
      <Link to="/shipping" className="font-semibold text-ink underline decoration-gold-line decoration-2 underline-offset-4">Shipping</Link>
      {' · '}
      <Link to="/returns" className="font-semibold text-ink underline decoration-gold-line decoration-2 underline-offset-4">Returns</Link>
      {' · '}
      <Link to="/privacy" className="font-semibold text-ink underline decoration-gold-line decoration-2 underline-offset-4">Privacy</Link>
      {' · '}
      <Link to="/terms" className="font-semibold text-ink underline decoration-gold-line decoration-2 underline-offset-4">Terms</Link>
    </p>
  </div>
);

/** Shown on every shop screen while COMMERCE_MODE is "demo", so nobody thinks they ordered something. */
export const DemoBanner = ({ className = '' }) => {
  if (SITE.commerce.mode !== 'demo') return null;
  return (
    <p role="note" data-testid="demo-banner" className={`rounded-[3px] bg-accent-soft px-4 py-3 text-sm font-semibold text-ink ring-1 ring-gold-line ${className}`}>
      Demo store: no payment is taken and no order is placed.
    </p>
  );
};
