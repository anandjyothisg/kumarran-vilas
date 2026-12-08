// Schema.org builders. Pure functions, no browser APIs, imported by both the
// route modules (rendered into the static HTML) and the build scripts.
import { SITE, absoluteUrl } from '../config/site.js';
import { getCategory } from '../data/categories.js';
import { getProductDescription, packSku, productName, productPath } from '../data/products.js';

const orgId = `${SITE.url}/#organization`;
const storeId = `${SITE.url}/#store`;

const verifiedSameAs = () => SITE.socials.filter((s) => s.verified).map((s) => s.url);

export function organizationLd() {
  const sameAs = verifiedSameAs();
  return {
    '@type': 'Organization',
    '@id': orgId,
    name: SITE.brandName,
    legalName: SITE.legalName,
    url: `${SITE.url}/`,
    logo: { '@type': 'ImageObject', url: absoluteUrl(SITE.logo), width: 400, height: 143 },
    foundingDate: String(SITE.foundingYear),
    ...(sameAs.length && { sameAs }),
  };
}

export function websiteLd() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE.url}/#website`,
    url: `${SITE.url}/`,
    name: SITE.brandName,
    inLanguage: SITE.lang,
    publisher: { '@id': orgId },
  };
}

export function storeLd() {
  const sameAs = verifiedSameAs();
  const a = SITE.address;
  return {
    '@type': 'Store',
    '@id': storeId,
    name: SITE.brandName,
    legalName: SITE.legalName,
    description:
      'Family-run maker and seller of Viboothi (sacred ash), sandal-scented pooja products, Dasangam dhoop, Javvathu powder and Panchamirtham in Palani, Tamil Nadu, since 1940.',
    url: `${SITE.url}/`,
    image: absoluteUrl(SITE.defaultOgImage),
    logo: absoluteUrl(SITE.logo),
    telephone: SITE.phones.map((p) => p.tel),
    email: SITE.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: a.streetAddress,
      addressLocality: a.locality,
      addressRegion: a.region,
      postalCode: a.postalCode,
      addressCountry: a.country,
    },
    ...(SITE.geo && { geo: { '@type': 'GeoCoordinates', ...SITE.geo } }),
    ...(SITE.openingHours && {
      openingHoursSpecification: SITE.openingHours.map((h) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: h.days,
        opens: h.opens,
        closes: h.closes,
      })),
    }),
    hasMap: SITE.mapsUrl,
    areaServed: { '@type': 'Country', name: 'India' },
    foundingDate: String(SITE.foundingYear),
    founder: { '@type': 'Person', name: SITE.founder },
    // Public on the site already; plain text identifiers only.
    identifier: [
      { '@type': 'PropertyValue', name: 'Registered trade mark No.', value: SITE.trademarkNo },
      { '@type': 'PropertyValue', name: 'GSTIN', value: SITE.gstin },
    ],
    parentOrganization: { '@id': orgId },
    ...(sameAs.length && { sameAs }),
  };
}

/** @param {{name: string, path: string}[]} trail  from Home to the current page */
export function breadcrumbLd(trail) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function productLd(product) {
  const url = absoluteUrl(productPath(product));
  const category = getCategory(product.category);
  return {
    '@type': 'Product',
    '@id': `${url}#product`,
    name: productName(product),
    url,
    image: product.images.map((img) => absoluteUrl(img)),
    description: getProductDescription(product),
    sku: product.sku,
    category: category?.name ?? product.subcategory,
    brand: { '@type': 'Brand', name: SITE.brandName },
    // One Offer per pack. Products without a printed MRP get no Offer at all.
    // `availability` is only emitted once the owner confirms stock (config.confirmed).
    ...(product.mrp?.length && {
      offers: product.mrp.map((pack) => ({
        '@type': 'Offer',
        ...(pack.size && { name: `${productName(product)} – ${pack.size}` }),
        sku: packSku(product, pack),
        price: pack.price,
        priceCurrency: SITE.currency,
        url,
        ...(SITE.confirmed.inStockDefault && { availability: 'https://schema.org/InStock' }),
      })),
    }),
  };
}

export const graph = (...nodes) => ({ '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) });
