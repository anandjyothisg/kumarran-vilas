// Category pages (public URLs). `key` matches `product.category` in products.js.
// Text uses only facts already published on the site or in server/knowledge.js.
// The path is a data field: renaming a category URL (for example `/other` to
// `/special-products`) is a one-line change here, plus a redirect.

const WHOLESALE_LINE =
  'Each product page shows the printed MRP for every pack size. For wholesale or bulk rates and current availability, message or call the shop with the product and quantity you need.';

export const categories = [
  {
    key: 'viboothi',
    path: '/viboothi',
    name: 'Viboothi (Sacred Ash)',
    shortName: 'Viboothi',
    h1: 'Viboothi (Sacred Ash) from Palani',
    metaTitle: 'Viboothi (Sacred Ash) from Palani | Kumarran Vilas',
    blurb: 'Javvathu-scented and plain Viboothi in pouch, foil and bulk packs.',
    intro: [
      'Palani Kumarran Vilas has made Viboothi (sacred ash) in Palani since 1940, following methods passed down through the founding family. It is suited for daily prayers, temple rituals and pilgrimage kits.',
      'The range includes Javvathu-scented Viboothi in Special Quality (gold-foil pack) and Regular Quality grades, a stand-up pouch pack, small pouch packs and a plain Viboothi without scent.',
      WHOLESALE_LINE,
    ],
  },
  {
    key: 'sandal',
    path: '/sandal',
    name: 'Sandal Scented Powder, Tablets and Balls',
    shortName: 'Sandal',
    h1: 'Sandal Scented Pooja Powder, Tablets and Balls',
    metaTitle: 'Sandal Scented Pooja Powder & Tablets | Kumarran Vilas',
    blurb: 'Sandal-scented powder, tablets, tins, pouches and balls for pooja.',
    intro: [
      'Sandal-scented pooja products from Palani Kumarran Vilas are used in daily pooja, temple offerings and as a traditional fragrance, and are packed in sizes for personal use and bulk temple supply.',
      'The range includes Special and Regular Quality sandal-scented powder, sandal-scented tablets in a 150 g jar, powder in tins and pouches, and sandal-scented balls, also known as Idly Villai or Thattu Villai.',
      WHOLESALE_LINE,
    ],
  },
  {
    key: 'dhoop',
    path: '/dhoop',
    name: 'Dasangam Dhoop Powder',
    shortName: 'Dhoop',
    h1: 'Dasangam Dhoop Powder',
    metaTitle: 'Dasangam Dhoop Powder from Palani | Kumarran Vilas',
    blurb: 'Traditional Dasangam dhoop powder for temple and home rituals.',
    intro: [
      'Dasangam is a traditional dhoop (incense) powder for temple and home rituals. Palani Kumarran Vilas has carried forward the same recipe for over eight decades.',
      WHOLESALE_LINE,
    ],
  },
  {
    key: 'packaging',
    path: '/packaging',
    name: 'Hand Made Paper Packets',
    shortName: 'Packaging',
    h1: 'Hand Made Paper Packets',
    metaTitle: 'Hand Made Paper Packets for Viboothi | Kumarran Vilas',
    blurb: 'Hand-made paper packets for individual and bulk orders.',
    intro: [
      'Hand-made paper packets are used to pack our sacred products. They come in four sizes, for individual devotee use and for bulk orders from temples and resellers.',
      WHOLESALE_LINE,
    ],
  },
  {
    key: 'other',
    path: '/other',
    name: 'Javvathu Powder and Panchamirtham',
    shortName: 'Other products',
    h1: 'Javvathu Powder and Panchamirtham',
    metaTitle: 'Javvathu Powder & Panchamirtham | Kumarran Vilas',
    blurb: 'Javvathu powder and Special Panchamirtham for pooja.',
    intro: [
      'Two further traditional products from Palani Kumarran Vilas: Javvathu Powder, a premium traditional perfume powder, and Special Panchamirtham, a traditional mix prepared for temple rituals and personal pooja use.',
      WHOLESALE_LINE,
    ],
  },
];

export const getCategory = (key) => categories.find((c) => c.key === key);
export const getCategoryByPath = (path) => categories.find((c) => c.path === path);
