import { Link } from 'react-router';
import InfoPage from '../components/InfoPage';
import { SITE } from '../config/site.js';
import { pageMeta } from '../lib/seo.js';

const trail = [
  { name: 'Home', path: '/' },
  { name: 'Terms', path: '/terms' },
];

export function meta() {
  return pageMeta({
    title: 'Terms of Use | Palani Kumarran Vilas',
    description: 'Terms for using the Palani Kumarran Vilas website: prices are printed MRP, and orders are confirmed personally by the shop.',
    path: '/terms',
    // Kept out of search until the owner and a lawyer have reviewed it (SITE.confirmed.legalReviewed).
    noindex: !SITE.confirmed.legalReviewed,
    trail,
  });
}

// TEMPLATE for owner and lawyer review (CONTENT_TO_VERIFY.md). It restates only
// how the shop already works.
// TODO(lawyer): governing law and jurisdiction, liability wording, intellectual property wording,
// terms of sale (returns, cancellation), consumer-protection e-commerce disclosures (if required).
export default function Terms() {
  return (
    <InfoPage trail={trail} title="Terms of use" lead="How this website and our ordering work.">
      <h2>Information on this website</h2>
      <p>
        This website describes the products of {SITE.brandName}. Prices shown are the MRP (maximum retail price) printed in our
        catalogue; they can change, and products without a printed MRP are priced on request.
      </p>
      <h2>Orders</h2>
      <p>
        You cannot buy on this website. An order is made by WhatsApp, phone or in person, and it is accepted only when the shop
        confirms availability, price and delivery with you. See our <Link to="/shipping">shipping</Link> and{' '}
        <Link to="/returns">returns</Link> pages.
      </p>
      <h2>Trade mark and content</h2>
      <p>
        {SITE.brandName} is a registered trade mark (No. {SITE.trademarkNo}). The photographs, text and design of this website
        belong to the shop; please ask before you copy them.
      </p>
      <h2>Contact</h2>
      <p>
        Questions about these terms: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>
    </InfoPage>
  );
}
