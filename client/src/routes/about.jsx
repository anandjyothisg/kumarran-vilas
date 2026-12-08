import { Link } from 'react-router';
import InfoPage from '../components/InfoPage';
import { SITE } from '../config/site.js';
import { categories } from '../data/categories.js';
import { pageMeta } from '../lib/seo.js';

const trail = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
];

export function meta() {
  return pageMeta({
    title: 'Our Story: Palani Kumarran Vilas Since 1940',
    description:
      'Palani Kumarran Vilas Viboothi Store was founded in 1940 by Thiru. K. Sivagnana Nadar in Palani and is now run by the third generation of the family.',
    path: '/about',
    image: '/images/founder.webp',
    imageAlt: `${SITE.founder}, founder of ${SITE.brandName}`,
    trail,
  });
}

export default function About() {
  return (
    <InfoPage
      trail={trail}
      title={`Our story: ${SITE.brandName} since ${SITE.foundingYear}`}
      lead="The journey of Kumarran Vilas is a tale of tradition, purity and devotion."
    >
      {/* TODO(owner): a short first-person note from the family, a dated photo of the old shop, and any
          milestones (new branch year, awards), only if the owner supplies and confirms them. */}
      <h2>How it began</h2>
      <p>
        &ldquo;{SITE.legalName}&rdquo; was established in {SITE.foundingYear} by (late) {SITE.founder} in Palani, Tamil Nadu.
        His son, K.S. Ganeshan Nadar, led the shop in the second generation. Today it is run by the third generation of the
        founding family, the proprietors {SITE.presentProprietors.join(' and ')}.
      </p>
      <p>
        Due to growing demand from devotees, a new branch was established in Palani, the third abode of Lord Muruga. For over
        eight decades the shop&apos;s pooja products have been sent to states across India, and the family is working toward the
        shop&apos;s 100th year of continuous service.
      </p>

      <h2>What we make</h2>
      <p>
        Our pooja products are suited for pooja, religious and ceremonial purposes. At every production and quality-testing
        stage, our personnel follow quality norms so that our goods are pure and consistent. The range:
      </p>
      <ul>
        {categories.map((c) => (
          <li key={c.key}>
            <Link to={c.path}>{c.name}</Link>: {c.blurb}
          </li>
        ))}
      </ul>
      <p>
        We also make Instant Benzoin Sambirani, which is not yet listed on this website; please ask us about it on WhatsApp or
        by phone.
      </p>

      <h2>Who we serve</h2>
      <p>
        We supply individual devotees, temples and pooja item sellers, for both retail and wholesale orders, with delivery
        across India. Our registered trade mark number is {SITE.trademarkNo}.
      </p>
      <p>
        To order or ask a question, see our <Link to="/contact">contact page</Link> or our{' '}
        <Link to="/faq">questions and answers</Link>.
      </p>
    </InfoPage>
  );
}
