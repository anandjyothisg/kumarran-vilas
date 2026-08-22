// Real product catalog for Palani Kumaran Vilas — Viboothi Stores.
// Image paths point at real product photography in client/public/images/.

const categoryContent = {
  viboothi: {
    description:
      'Prepared following traditional methods passed down through generations at Palani Kumaran Vilas since 1940, this Viboothi (sacred ash) is finely sifted for a smooth texture and gentle fragrance. It is suited for daily prayers, temple rituals, and pilgrimage kits.',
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
      'A traditional Dasangam dhoop powder blended for temple and home rituals, carrying forward the same recipe used at Palani Kumaran Vilas for over eight decades.',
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
      'A traditional spiritual product prepared at Palani Kumaran Vilas, trusted by generations of devotees and temples across India.',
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
      '/images/specialvibuthi/01.png',
      '/images/specialvibuthi/03.png',
      '/images/specialvibuthi/04.png',
      '/images/specialvibuthi/05.png',
    ],
    featured: true,
  },
  {
    id: 2,
    name: 'REGULAR QUALITY JAVVATHU SCENTED VIBOOTHI',
    category: 'viboothi',
    subcategory: 'Incense & Viboothi',
    images: [
      '/images/regularvibuthi/01.png',
      '/images/regularvibuthi/02.png',
      '/images/regularvibuthi/03.png',
      '/images/regularvibuthi/04.png',
      '/images/regularvibuthi/05.png',
    ],
    featured: false,
  },
  {
    id: 3,
    name: 'POUCH PACKING VIBOOTHI',
    category: 'viboothi',
    subcategory: 'Incense & Viboothi',
    images: [
      '/images/ppvibuthi/01.png',
      '/images/ppvibuthi/02.png',
      '/images/ppvibuthi/03.png',
    ],
    featured: false,
  },
  {
    id: 4,
    name: 'HAND MADE PAPER PACKETS',
    category: 'packaging',
    subcategory: 'Packaging',
    images: [
      '/images/handmadevibuthi/01.png',
      '/images/handmadevibuthi/02.png',
      '/images/handmadevibuthi/03.png',
    ],
    featured: false,
  },
  {
    id: 5,
    name: 'PLAIN VIBOOTHI WITHOUT SCENTED',
    category: 'viboothi',
    subcategory: 'Incense & Viboothi',
    images: [
      '/images/plainvibuthi/01.png',
      '/images/plainvibuthi/02.png',
      '/images/plainvibuthi/03.png',
    ],
    featured: false,
  },
  {
    id: 6,
    name: 'SPECIAL QUALITY SANDAL SCENTED POWDER',
    category: 'sandal',
    subcategory: 'Cup & Dhoops',
    images: [
      '/images/specialsandal/01.png',
      '/images/specialsandal/02.png',
      '/images/specialsandal/03.png',
      '/images/specialsandal/04.png',
      '/images/specialsandal/05.png',
    ],
    featured: true,
  },
  {
    id: 7,
    name: 'REGULAR QUALITY SANDAL SCENTED POWDER',
    category: 'sandal',
    subcategory: 'Cup & Dhoops',
    images: [
      '/images/regularsandal/01.png',
      '/images/regularsandal/02.png',
      '/images/regularsandal/03.png',
      '/images/regularsandal/04.png',
      '/images/regularsandal/05.png',
    ],
    featured: false,
  },
  {
    id: 8,
    name: 'SANDAL SCENTED TABLETS',
    category: 'sandal',
    subcategory: 'Cup & Dhoops',
    images: [
      '/images/tabletsandal/01.png',
      '/images/tabletsandal/02.png',
      '/images/tabletsandal/03.png',
      '/images/tabletsandal/04.png',
      '/images/tabletsandal/05.png',
    ],
    featured: true,
  },
  {
    id: 9,
    name: 'SANDAL SCENTED POWDER TIN',
    category: 'sandal',
    subcategory: 'Cup & Dhoops',
    images: [
      '/images/tinsandal/01.png',
      '/images/tinsandal/02.png',
      '/images/tinsandal/03.png',
      '/images/tinsandal/04.png',
      '/images/tinsandal/05.png',
      '/images/tinsandal/06.png',
    ],
    featured: false,
  },
  {
    id: 10,
    name: 'SANDAL SCENTED BALLS, IDLY VILLAI',
    category: 'sandal',
    subcategory: 'Cup & Dhoops',
    images: [
      '/images/villaisandal/01.png',
      '/images/villaisandal/02.png',
      '/images/villaisandal/03.png',
      '/images/villaisandal/04.png',
      '/images/villaisandal/05.png',
    ],
    featured: false,
  },
  {
    id: 11,
    name: 'DASANGAM DHOOP POWDER',
    category: 'dhoop',
    subcategory: 'Cup & Dhoops',
    images: [
      '/images/dasangam/01.png',
      '/images/dasangam/02.png',
      '/images/dasangam/03.png',
      '/images/dasangam/04.png',
      '/images/dasangam/05.png',
      '/images/dasangam/06.png',
    ],
    featured: true,
  },
  {
    id: 12,
    name: 'JAVVATHU POWDER',
    category: 'other',
    subcategory: 'Incense & Viboothi',
    images: [
      '/images/javvadhu/01.png',
      '/images/javvadhu/02.png',
      '/images/javvadhu/03.png',
    ],
    featured: false,
    description:
      'Our premium traditional perfume powder, blended using a recipe carried forward through three generations of the founding family since 1940.',
  },
  {
    id: 13,
    name: 'Special Panchamirtham',
    category: 'other',
    subcategory: 'Special Products',
    images: [
      '/images/panchamirtham/01.png',
      '/images/panchamirtham/02.png',
    ],
    featured: true,
    description:
      'A traditional Panchamirtham mix prepared for temple rituals and personal pooja use, made with the same care and purity Palani Kumaran Vilas has been known for since 1940.',
  },
];

export function getProductById(id) {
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
