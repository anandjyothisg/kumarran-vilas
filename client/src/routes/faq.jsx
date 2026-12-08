import { Link } from 'react-router';
import InfoPage from '../components/InfoPage';
import { SITE, whatsappLink } from '../config/site.js';
import { categories } from '../data/categories.js';
import { formatInr, getProductBySlug, productName, productPath, products } from '../data/products.js';
import { pageMeta } from '../lib/seo.js';

const trail = [
  { name: 'Home', path: '/' },
  { name: 'Questions & answers', path: '/faq' },
];

export function meta() {
  return pageMeta({
    title: 'Questions & Answers: Ordering, Delivery, Wholesale',
    description:
      'How to order from Palani Kumarran Vilas, delivery across India, wholesale supply, pack sizes and MRP of every product, and where the shop is.',
    path: '/faq',
    trail,
  });
}

const grade = (slug) => getProductBySlug(slug);

// Plain question-and-answer HTML on purpose (no accordion), so the answers are
// readable by people, search engines and AI assistants alike. Answers use only
// facts already published by the shop; anything else stays a TODO(owner).
export default function Faq() {
  return (
    <InfoPage
      trail={trail}
      title="Questions and answers"
      lead="Ordering, delivery, wholesale and pack sizes at Palani Kumarran Vilas."
    >
      {/* TODO(owner): delivery charges and typical delivery time; payment methods accepted; whether COD is offered. */}
      <h2>Ordering</h2>
      <h3>How do I order?</h3>
      <p>
        Message us on <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp ({SITE.primaryPhone.label})</a> or call{' '}
        <a href={`tel:${SITE.primaryPhone.tel}`}>{SITE.primaryPhone.label}</a> with the product, pack size and quantity you need.
        The &ldquo;Order on WhatsApp&rdquo; button on each product page opens a message with these details filled in.
      </p>
      <h3>Can I pay online or add products to a cart?</h3>
      <p>
        No. There is no online payment or cart on this website. Every order is handled personally, so you get accurate, current
        pricing and the shop confirms availability and delivery with you.
      </p>
      <h3>What are the prices?</h3>
      <p>
        Each product page shows the printed MRP (maximum retail price) for every pack size. The full list is in the table below.
      </p>

      <h2>Delivery and wholesale</h2>
      <h3>Do you deliver across India?</h3>
      <p>
        Yes. Delivery is available all across India by postal and courier services. Please ask us for the delivery charge and
        timing when you place your order.
      </p>
      <h3>Do you supply wholesale, temples and pooja item sellers?</h3>
      <p>
        Yes. We support both retail and wholesale orders and have supplied temples, pooja item resellers and individual devotees
        across India for over eight decades. Wholesale and bulk rates are shared on WhatsApp or by phone, so message us the
        product and quantity you need.
      </p>

      <h2>Products</h2>
      <h3>What does Palani Kumarran Vilas make?</h3>
      <p>The range is:</p>
      <ul>
        {categories.map((c) => (
          <li key={c.key}>
            <Link to={c.path}>{c.name}</Link>
          </li>
        ))}
      </ul>
      <h3>What grades of Viboothi do you offer?</h3>
      <p>
        <Link to={productPath(grade('special-javvathu-scented-viboothi'))}>Special Quality Javvathu Scented Viboothi</Link> (gold-foil pack),{' '}
        <Link to={productPath(grade('regular-javvathu-scented-viboothi'))}>Regular Quality Javvathu Scented Viboothi</Link>,{' '}
        <Link to={productPath(grade('stand-up-pouch-javvathu-scented-viboothi'))}>Stand Up Pouch Javvathu Scented Viboothi</Link>,{' '}
        <Link to={productPath(grade('pouch-packing-viboothi'))}>Pouch Packing Viboothi</Link> and{' '}
        <Link to={productPath(grade('plain-viboothi-unscented'))}>Plain Viboothi without scent</Link>.
      </p>
      <h3>What are the pack sizes and MRP of each product?</h3>
      <div className="overflow-x-auto">
      <table>
        <caption>Printed MRP in Indian rupees. Products without a printed MRP: price on request.</caption>
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Packs and MRP</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <th scope="row" className="font-semibold">
                <Link to={productPath(p)}>{productName(p)}</Link>
              </th>
              <td>
                {p.mrp?.length
                  ? p.mrp.map((pack) => `${pack.size ?? 'Per pack'} ${formatInr(pack.price)}`).join(' · ')
                  : 'Price on request'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>

      <h2>The shop</h2>
      <h3>Where is the shop?</h3>
      <p>
        {SITE.address.streetAddress}, {SITE.address.locality} – {SITE.address.postalCode}, {SITE.address.region}. Opening hours
        are not published, so please call or message us before you visit. See the <Link to="/contact">contact page</Link> for
        directions.
      </p>
      <h3>Since when has the shop been running?</h3>
      <p>
        Since {SITE.foundingYear}. It was founded by (late) {SITE.founder} and is now run by the third generation of the family.
        Read <Link to="/about">our story</Link>.
      </p>
      <h3>Is the brand registered?</h3>
      <p>Yes. Our registered trade mark number is {SITE.trademarkNo}.</p>
    </InfoPage>
  );
}
