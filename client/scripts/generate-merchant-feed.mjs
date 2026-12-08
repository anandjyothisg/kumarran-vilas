// Writes ../feeds/google-merchant.tsv from the product data, following Google's
// product data specification. OUTPUT ONLY: nothing is uploaded anywhere.
// One row per pack size; packs of one product share item_group_id.
//   npm run feed
import fs from 'node:fs';
import path from 'node:path';
import { SITE, absoluteUrl } from '../src/config/site.js';
import { getCategory } from '../src/data/categories.js';
import { getProductDescription, packSku, productName, productPath, products } from '../src/data/products.js';

const columns = [
  'id', 'title', 'description', 'link', 'image_link', 'additional_image_link', 'availability', 'price',
  'brand', 'condition', 'identifier_exists', 'item_group_id', 'product_type', 'google_product_category',
];
const clean = (s) => String(s ?? '').replace(/[\t\r\n]+/g, ' ').trim();
const inStock = SITE.confirmed.inStockDefault ? 'in_stock' : '';

const rows = [];
let skipped = 0;
for (const product of products) {
  if (!product.mrp?.length) { skipped += 1; continue; } // no price, so no feed row (Merchant Center requires one)
  for (const pack of product.mrp) {
    const name = productName(product);
    rows.push({
      id: packSku(product, pack),
      title: clean(pack.size ? `${name} - ${pack.size}` : name),
      description: clean(getProductDescription(product)),
      link: absoluteUrl(productPath(product)),
      image_link: absoluteUrl(product.images[0]),
      additional_image_link: product.images.slice(1, 11).map((i) => absoluteUrl(i)).join(','),
      // Left EMPTY until the owner confirms stock (SITE.confirmed.inStockDefault); an empty
      // availability makes the feed invalid on purpose, so it cannot be uploaded by accident.
      availability: inStock,
      price: `${pack.price.toFixed(2)} ${SITE.currency}`,
      brand: SITE.brandName,
      condition: 'new',
      identifier_exists: 'no', // no GTIN/MPN: these are the shop's own products
      item_group_id: product.sku,
      product_type: getCategory(product.category)?.name ?? '',
      google_product_category: '', // TODO(owner): choose from Google's taxonomy before upload
    });
  }
}

const tsv = [columns.join('\t'), ...rows.map((r) => columns.map((c) => clean(r[c])).join('\t'))].join('\n') + '\n';
const out = path.resolve('..', 'feeds', 'google-merchant.tsv');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, tsv);
console.log(`${rows.length} rows -> feeds/google-merchant.tsv (${skipped} products without a printed MRP skipped)`);
if (!inStock) console.log('NOTE: availability is empty until the owner confirms stock (see feeds/README.md).');
