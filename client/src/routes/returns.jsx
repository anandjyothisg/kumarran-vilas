import { Link } from 'react-router';
import InfoPage from '../components/InfoPage';
import { SITE, whatsappLink } from '../config/site.js';
import { pageMeta } from '../lib/seo.js';

const trail = [
  { name: 'Home', path: '/' },
  { name: 'Returns', path: '/returns' },
];

export function meta() {
  return pageMeta({
    title: 'Returns and Problems with an Order | Kumarran Vilas',
    description: 'What to do if there is a problem with an order from Palani Kumarran Vilas: contact the shop on WhatsApp or by phone.',
    path: '/returns',
    // Kept out of search until the owner confirms a real returns policy (SITE.confirmed.returnPolicy).
    noindex: !SITE.confirmed.returnPolicy,
    trail,
  });
}

// TEMPLATE for owner and lawyer review (CONTENT_TO_VERIFY.md). No return window,
// refund or replacement rule exists in the repo, so none is stated.
// TODO(owner): return/replacement window, which products qualify (sacred and consumable items are often
// excluded), who pays return shipping, refund method and time. Then set SITE.confirmed.returnPolicy = true
// and add hasMerchantReturnPolicy to the Product JSON-LD.
export default function Returns() {
  return (
    <InfoPage trail={trail} title="Returns and problems with an order" lead="Every order is handled personally.">
      <h2>If something is wrong with your order</h2>
      <p>
        Please contact us as soon as you notice a problem, by{' '}
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp</a> or by phone on{' '}
        <a href={`tel:${SITE.primaryPhone.tel}`}>{SITE.primaryPhone.label}</a>, with the product name and what went wrong. We
        respond to you directly.
      </p>
      <p>
        More about how orders work is in our <Link to="/faq">questions and answers</Link>.
      </p>
    </InfoPage>
  );
}
