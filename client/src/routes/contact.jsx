import InfoPage from '../components/InfoPage';
import { SITE, addressLines, whatsappLink } from '../config/site.js';
import { pageMeta } from '../lib/seo.js';
import { storeLd } from '../lib/jsonld.js';
import { track } from '../lib/analytics.js';

const trail = [
  { name: 'Home', path: '/' },
  { name: 'Contact', path: '/contact' },
];

export function meta() {
  return pageMeta({
    title: 'Contact Palani Kumarran Vilas | Address, Phone, WhatsApp',
    description: `Visit or contact ${SITE.brandName}: ${SITE.address.streetAddress}, ${SITE.address.locality} ${SITE.address.postalCode}. Call ${SITE.primaryPhone.label} or message on WhatsApp.`,
    path: '/contact',
    nodes: [storeLd()],
    trail,
  });
}

export default function Contact() {
  return (
    <InfoPage
      trail={trail}
      title="Contact Palani Kumarran Vilas"
      lead="Every order is handled personally. Message or call us with the product, pack size and quantity you need."
    >
      <h2>Order or ask on WhatsApp or phone</h2>
      <ul>
        <li>
          WhatsApp:{' '}
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" onClick={() => track('order_whatsapp', { place: 'contact' })}>
            {SITE.primaryPhone.label}
          </a>
        </li>
        {SITE.phones.map((p) => (
          <li key={p.tel}>
            {p.kind === 'mobile' ? 'Mobile' : 'Telephone'}:{' '}
            <a href={`tel:${p.tel}`} onClick={() => track('call', { place: 'contact' })}>{p.label}</a>
          </li>
        ))}
        <li>
          Email: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </li>
      </ul>

      <h2>Visit the shop</h2>
      <address className="not-italic">
        <strong>{SITE.brandName}</strong>
        <br />
        {addressLines().map((line, i) => (
          <span key={line}>
            {i > 0 && <br />}
            {line}
          </span>
        ))}
      </address>
      <p>
        <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" onClick={() => track('directions', { place: 'contact' })}>
          Get directions on Google Maps
        </a>
      </p>
      {/* Hours appear only once the owner sets SITE.openingHoursText (TODO(owner), see CONTENT_TO_VERIFY.md). */}
      {SITE.openingHoursText ? (
        <p>
          <strong>Opening hours:</strong> {SITE.openingHoursText}
        </p>
      ) : (
        <p>Opening hours are not published; please call or message us to check before you visit.</p>
      )}
      <h3>Factory</h3>
      <p>{SITE.factoryAddress}</p>

      <iframe
        title={`${SITE.brandName} location`}
        src={SITE.mapsEmbedUrl}
        className="block h-72 w-full rounded-[4px] border-0 ring-1 ring-[#4a1610]/15"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </InfoPage>
  );
}
