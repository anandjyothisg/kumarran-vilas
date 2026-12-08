// Real product catalog for Palani Kumarran Vilas — Viboothi Stores.
// Image paths point at real product photography in client/public/images/.

const categoryContent = {
  viboothi: {
    description:
      'Prepared following traditional methods passed down through generations at Palani Kumarran Vilas since 1940, this Viboothi (sacred ash) is finely sifted for a smooth texture and gentle fragrance. It is suited for daily prayers, temple rituals, and pilgrimage kits.',
    specs: {
      Material: 'Traditional sacred ash blend',
      Texture: 'Fine powder',
      Usage: 'Daily prayers & rituals',
      Storage: 'Store in a cool, dry place',
    },
  },
  sandal: {
    description:
      'A pure sandal-scented powder crafted using time-honoured techniques, ideal for pooja, temple offerings, and everyday fragrance use. Packed fresh in sizes suited for both personal use and bulk temple supply.',
    specs: {
      Material: 'Sandalwood-scented powder blend',
      Texture: 'Fine powder',
      Usage: 'Pooja & fragrance',
      Storage: 'Store in a cool, dry place',
    },
  },
  dhoop: {
    description:
      'A traditional Dasangam dhoop powder blended for temple and home rituals, carrying forward the same recipe used at Palani Kumarran Vilas for over eight decades.',
    specs: {
      Material: 'Traditional Dasangam blend',
      Texture: 'Fine powder',
      Usage: 'Temple & home rituals',
      Storage: 'Store in a cool, dry place',
    },
  },
  packaging: {
    description:
      'Hand-made paper packets used for packing our sacred products, sized for both individual devotee use and bulk orders for temples and resellers.',
    specs: {
      Material: 'Hand-made paper',
      Usage: 'Retail & bulk packaging',
      Storage: 'Store flat in a dry place',
    },
  },
  other: {
    description:
      'A traditional spiritual product prepared at Palani Kumarran Vilas, trusted by generations of devotees and temples across India.',
    specs: {
      Usage: 'Pooja & daily rituals',
      Storage: 'Store in a cool, dry place',
    },
  },
};

export const products = [
  {
    id: 1,
    name: 'SPECIAL QUALITY JAVVATHU SCENTED VIBOOTHI',
    category: 'viboothi',
    subcategory: 'Incense & Viboothi',
    images: [
      '/images/specialvibuthi/01.webp',
      '/images/specialvibuthi/03.webp',
      '/images/specialvibuthi/04.webp',
      '/images/specialvibuthi/05.webp',
    ],
    featured: true,
    tint: '#f0e7cc', // soft plate colour taken from the product photo
    stage: '/images/specialvibuthi/01.webp', // cut-out for the spotlight stage
    mrp: [
      { size: '1 kg', price: 300 },
      { size: '500 g', price: 150 },
    ],
  },
  {
    id: 2,
    name: 'REGULAR QUALITY JAVVATHU SCENTED VIBOOTHI',
    category: 'viboothi',
    subcategory: 'Incense & Viboothi',
    images: [
      '/images/regularvibuthi/01.webp',
      '/images/regularvibuthi/02.webp',
      '/images/regularvibuthi/03.webp',
      '/images/regularvibuthi/04.webp',
      '/images/regularvibuthi/05.webp',
    ],
    featured: false,
    tint: '#f3e8ca', // soft plate colour taken from the product photo
    stage: '/images/regularvibuthi/01.webp', // cut-out for the spotlight stage
    mrp: [
      { size: '1 kg', price: 200 },
      { size: '500 g', price: 100 },
    ],
  },
  {
    id: 3,
    name: 'POUCH PACKING VIBOOTHI',
    category: 'viboothi',
    subcategory: 'Incense & Viboothi',
    images: [
      '/images/ppvibuthi/01.webp',
      '/images/ppvibuthi/02.webp',
      '/images/ppvibuthi/03.webp',
    ],
    featured: false,
    tint: '#f3e6cc', // soft plate colour taken from the product photo
    stage: '/images/ppvibuthi/03trans.webp', // cut-out for the spotlight stage
    mrp: [
      { size: '10 g', price: 4 },
      { size: '25 g', price: 8 },
      { size: '50 g', price: 15 },
      { size: '100 g', price: 30 },
    ],
  },
  {
    id: 4,
    name: 'HAND MADE PAPER PACKETS',
    category: 'packaging',
    subcategory: 'Packaging',
    images: [
      '/images/handmadevibuthi/01.webp',
      '/images/handmadevibuthi/02.webp',
      '/images/handmadevibuthi/03.webp',
    ],
    featured: false,
    tint: '#f7dac5', // soft plate colour taken from the product photo
    stage: '/images/handmadetranscopy.webp', // cut-out for the spotlight stage
    mrp: [
      { size: '40 g', price: 15 },
      { size: '80 g', price: 30 },
      { size: '160 g', price: 50 },
      { size: '320 g', price: 100 },
    ],
  },
  {
    id: 5,
    name: 'PLAIN VIBOOTHI WITHOUT SCENTED',
    category: 'viboothi',
    subcategory: 'Incense & Viboothi',
    images: [
      '/images/plainvibuthi/01.webp',
      '/images/plainvibuthi/02.webp',
      '/images/plainvibuthi/03.webp',
    ],
    featured: false,
    tint: '#f6ead3', // soft plate colour taken from the product photo
    stage: '/images/plainvibuthi/04.webp', // cut-out for the spotlight stage
  },
  {
    id: 6,
    name: 'SPECIAL QUALITY SANDAL SCENTED POWDER',
    category: 'sandal',
    subcategory: 'Cup & Dhoops',
    images: [
      '/images/specialsandal/01.webp',
      '/images/specialsandal/02.webp',
      '/images/specialsandal/03.webp',
      '/images/specialsandal/04.webp',
      '/images/specialsandal/05.webp',
    ],
    featured: true,
    tint: '#f6d9c8', // soft plate colour taken from the product photo
    mrp: [
      { size: '250 g', price: 100 },
      { size: '500 g', price: 160 },
    ],
  },
  {
    id: 7,
    name: 'REGULAR QUALITY SANDAL SCENTED POWDER',
    category: 'sandal',
    subcategory: 'Cup & Dhoops',
    images: [
      '/images/regularsandal/01.webp',
      '/images/regularsandal/02.webp',
      '/images/regularsandal/03.webp',
      '/images/regularsandal/04.webp',
      '/images/regularsandal/05.webp',
    ],
    featured: false,
    tint: '#f6ddc7', // soft plate colour taken from the product photo
    mrp: [
      { size: '250 g', price: 75 },
      { size: '500 g', price: 120 },
    ],
  },
  {
    id: 8,
    name: 'SANDAL SCENTED TABLETS',
    category: 'sandal',
    subcategory: 'Cup & Dhoops',
    images: [
      '/images/tabletsandal/01.webp',
      '/images/tabletsandal/02.webp',
      '/images/tabletsandal/03.webp',
      '/images/tabletsandal/04.webp',
      '/images/tabletsandal/05.webp',
    ],
    featured: true,
    tint: '#f7dec5', // soft plate colour taken from the product photo
    mrp: [{ size: '150 g jar', price: 30 }],
  },
  {
    id: 9,
    name: 'SANDAL SCENTED POWDER TIN',
    category: 'sandal',
    subcategory: 'Cup & Dhoops',
    images: [
      '/images/tinsandal/01.webp',
      '/images/tinsandal/02.webp',
      '/images/tinsandal/03.webp',
      '/images/tinsandal/04.webp',
      '/images/tinsandal/05.webp',
      '/images/tinsandal/06.webp',
    ],
    featured: false,
    tint: '#f5ddc8', // soft plate colour taken from the product photo
    mrp: [
      { size: '15 g tin', price: 10 },
      { size: '20 g special quality tin', price: 20 },
    ],
  },
  {
    id: 10,
    name: 'SANDAL SCENTED BALLS, IDLY VILLAI',
    category: 'sandal',
    subcategory: 'Cup & Dhoops',
    images: [
      '/images/villaisandal/01.webp',
      '/images/villaisandal/02.webp',
      '/images/villaisandal/03.webp',
      '/images/villaisandal/04.webp',
      '/images/villaisandal/05.webp',
    ],
    featured: false,
    tint: '#f3d6c9', // soft plate colour taken from the product photo
    stage: '/images/villaisandal/06.webp', // cut-out for the spotlight stage
  },
  {
    id: 11,
    name: 'DASANGAM DHOOP POWDER',
    category: 'dhoop',
    subcategory: 'Cup & Dhoops',
    images: [
      '/images/dasangam/01.webp',
      '/images/dasangam/02.webp',
      '/images/dasangam/03.webp',
      '/images/dasangam/04.webp',
      '/images/dasangam/05.webp',
      '/images/dasangam/06.webp',
    ],
    featured: true,
    tint: '#e7dad0', // soft plate colour taken from the product photo
    mrp: [{ size: null, price: 50 }],
  },
  {
    id: 12,
    name: 'JAVVATHU POWDER',
    category: 'other',
    subcategory: 'Incense & Viboothi',
    images: [
      '/images/javvadhu/01.webp',
      '/images/javvadhu/02.webp',
      '/images/javvadhu/03.webp',
    ],
    featured: false,
    tint: '#f7dad3', // soft plate colour taken from the product photo
    stage: '/images/javvadhu/01trans.webp', // cut-out for the spotlight stage
    mrp: [{ size: 'Per piece', price: 40 }],
    description:
      'Our premium traditional perfume powder, blended using a recipe carried forward through three generations of the founding family since 1940.',
  },
  {
    id: 13,
    name: 'Special Panchamirtham',
    category: 'other',
    subcategory: 'Special Products',
    images: [
      '/images/panchamirtham/01.webp',
      '/images/panchamirtham/02.webp',
    ],
    featured: true,
    tint: '#ebd9c7', // soft plate colour taken from the product photo
    description:
      'A traditional Panchamirtham mix prepared for temple rituals and personal pooja use, made with the same care and purity Palani Kumarran Vilas has been known for since 1940.',
  },
  {
    id: 14,
    name: 'STAND UP POUCH JAVVATHU SCENTED VIBOOTHI',
    category: 'viboothi',
    subcategory: 'Incense & Viboothi',
    images: [
      '/images/standupvibuthi/01.webp',
      '/images/standupvibuthi/02.webp',
    ],
    featured: false,
    tint: '#f3eac9', // soft plate colour taken from the product photo
    stage: '/images/standupvibuthi/01.webp', // cut-out for the spotlight stage
    mrp: [{ size: '250 g', price: 60 }],
  },
  {
    id: 15,
    name: 'SANDAL SCENTED POWDER POUCH',
    category: 'sandal',
    subcategory: 'Cup & Dhoops',
    images: ['/images/sandalpouch/01.webp'],
    featured: false,
    tint: '#f4d6c6', // soft plate colour taken from the product photo
    mrp: [{ size: '40 g', price: 30 }],
  },
];

// MRP figures come from the printed company catalogue. Only the MRP is
// published here; ordering and bulk rates are handled over WhatsApp/phone.
export function getLowestMrp(product) {
  if (!product?.mrp?.length) return null;
  return Math.min(...product.mrp.map((m) => m.price));
}

export const titleCase = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

export function formatInr(amount) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function getProductById(id) {
  // Only plain integer ids are valid, so /product/01 or /product/1.0 don't
  // create duplicate URLs for the same product.
  if (!/^[1-9]\d*$/.test(String(id))) return undefined;
  const numericId = Number(id);
  return products.find((product) => product.id === numericId);
}

export function getRelatedProducts(product, limit = 4) {
  if (!product) return [];
  return products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, limit);
}

export function getProductContent(product) {
  return categoryContent[product.category] || categoryContent.other;
}
