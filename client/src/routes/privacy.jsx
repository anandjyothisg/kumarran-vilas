import InfoPage from '../components/InfoPage';
import { SITE } from '../config/site.js';
import { pageMeta } from '../lib/seo.js';

const trail = [
  { name: 'Home', path: '/' },
  { name: 'Privacy', path: '/privacy' },
];

export function meta() {
  return pageMeta({
    title: 'Privacy | Palani Kumarran Vilas',
    description: 'What this website does and does not collect, and how the Ask Rani chat assistant handles the messages you type.',
    path: '/privacy',
    // Kept out of search until the owner and a lawyer have reviewed it (SITE.confirmed.legalReviewed).
    noindex: !SITE.confirmed.legalReviewed,
    trail,
  });
}

// TEMPLATE for owner and lawyer review (CONTENT_TO_VERIFY.md). It describes only
// what the code does today. A lawyer must check it against Indian law (the
// Digital Personal Data Protection Act, 2023) before it is relied on.
// TODO(lawyer): controller name and grievance contact, retention, legal basis, user rights.
export default function Privacy() {
  return (
    <InfoPage trail={trail} title="Privacy" lead="This website is a catalogue. It has no accounts, no cart and no online payments.">
      <h2>What the website collects</h2>
      <p>
        The website does not ask you to sign in or to fill in a form, and it does not take payments. If we turn on visit
        statistics in future, they will count page views and clicks on the order buttons only, and will not include your name,
        phone number or the text of your messages.
      </p>
      <h2>Ordering by WhatsApp, phone or email</h2>
      <p>
        When you contact us by WhatsApp, phone or email, we receive what you send (such as your name, number and order). We use
        it only to answer you and handle your order. WhatsApp and your email provider process your messages under their own
        privacy policies.
      </p>
      <h2>The Ask Rani chat assistant</h2>
      <p>
        If you open the chat, the text you type is sent to our assistant service and processed by an AI provider to write a
        reply. Please do not type personal or sensitive details into the chat.
      </p>
      <h2>Maps</h2>
      <p>The location map on our contact page and footer is provided by Google Maps and is loaded from Google.</p>
      <h2>Contact</h2>
      <p>
        For questions about this page, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>
    </InfoPage>
  );
}
