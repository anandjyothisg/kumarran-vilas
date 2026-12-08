import { Link } from 'react-router';
import InfoPage from '../components/InfoPage';
import { SITE, whatsappLink } from '../config/site.js';
import { pageMeta } from '../lib/seo.js';

const trail = [
  { name: 'Home', path: '/' },
  { name: 'Shipping', path: '/shipping' },
];

export function meta() {
  return pageMeta({
    title: 'Shipping and Delivery | Palani Kumarran Vilas',
    description: 'How Palani Kumarran Vilas delivers Viboothi, sandal and pooja products across India by postal and courier services.',
    path: '/shipping',
    // Kept out of search until the owner confirms real shipping rules (SITE.confirmed.shippingPolicy).
    noindex: !SITE.confirmed.shippingPolicy,
    trail,
  });
}

// TEMPLATE for owner review (CONTENT_TO_VERIFY.md). Only facts already published
// by the shop are stated. No shipping prices, times or zones are invented.
// TODO(owner): delivery charges, free-delivery threshold, dispatch time, typical delivery time by region,
// courier partners, packing, damaged-in-transit handling. Then set SITE.confirmed.shippingPolicy = true.
export default function Shipping() {
  return (
    <InfoPage trail={trail} title="Shipping and delivery" lead="We deliver across India.">
      <h2>Where we deliver</h2>
      <p>
        Delivery is available all across India by postal and courier services, for both retail and wholesale orders. The shop&apos;s
        products have been sent to states across India for over eight decades.
      </p>
      <h2>How an order is handled</h2>
      <p>
        There is no online checkout. You send us the product, pack size and quantity on{' '}
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp</a> or by phone, and we confirm availability and
        delivery with you personally. Please ask for the delivery charge and expected delivery time when you order.
      </p>
      <h2>Questions</h2>
      <p>
        Call <a href={`tel:${SITE.primaryPhone.tel}`}>{SITE.primaryPhone.label}</a> or see our <Link to="/faq">questions and answers</Link>.
      </p>
    </InfoPage>
  );
}
