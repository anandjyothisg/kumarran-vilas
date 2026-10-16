// Knowledge base for Rani, the Palani Kumaran Vilas AI assistant.
// Content is sourced from the shop's real business records and its live
// website (palanikumaranvilas.com) — nothing here is invented.

export const knowledgeBase = [
  {
    id: 'company_history',
    title: 'Company History',
    keywords: ['history', 'founded', 'founder', 'started', 'old', 'year', 'legacy', 'story', 'proprietor', 'owner', 'generation'],
    content: `Palani Kumaran Vilas Viboothi Store was established in 1940 by the late Thiru. K. Sivagnana Nadar in Palani, Tamil Nadu. The second-generation leader was K.S. Ganeshan Nadar. The business is now run by the third generation of the founding family — the present proprietors are K.S.G. Gnanasekaran and K.S.G. Palanikumar. Due to growing demand from devotees, a new branch was established in Palani, the third abode of Lord Muruga. For over eight decades, the shop's pooja products have been distributed to states across India. The family is proud to be working toward the shop's 100th year of continuous service.`,
  },
  {
    id: 'mission_values',
    title: 'Mission & Quality',
    keywords: ['quality', 'pure', 'authentic', 'genuine', 'trust', 'values', 'mission', 'certified', 'standard'],
    content: `Our products are suited for pooja, religious, and ceremonial purposes. At every production and quality-testing stage, we follow strict quality norms to ensure our goods are flawless and consistent. We are committed to 100% pure and original products and have built a loyal client base across India, including temples, pooja item resellers, and individual devotees.`,
  },
  {
    id: 'products_viboothi',
    title: 'Viboothi (Sacred Ash) Products',
    keywords: ['viboothi', 'vibhuthi', 'bhasma', 'sacred ash', 'thiruneeru', 'forehead', 'javvathu'],
    content: `We offer several grades of Viboothi (sacred ash): Special Quality Javvathu Scented Viboothi (gold foil pack), Regular Quality Javvathu Scented Viboothi, Stand Up Pouch Javvathu Scented Viboothi, Pouch Packing Viboothi, and Plain Viboothi (without scent). We also supply Hand Made Paper Packets used to pack these products, in sizes from small sachets for personal/pilgrimage use up to bulk packs for temples and resellers.`,
  },
  {
    id: 'products_sandal',
    title: 'Sandal-Scented Products',
    keywords: ['sandal', 'sandalwood', 'chandan', 'powder', 'tablet', 'ball', 'idly villai', 'thattu villai', 'tin'],
    content: `Our sandal-scented range includes Special and Regular Quality Sandal Scented Pooja Powder, Sandal Scented Pooja Tablets (including a 150 g tablet jar), Sandal Scented Powder Tins, Sandal Scented Powder Pouches, and Sandal Scented Balls (also called Idly Villai or Thattu Villai). These are used in daily pooja, temple offerings, and as a traditional fragrance.`,
  },
  {
    id: 'products_dhoop_other',
    title: 'Dhoop, Perfume Powder & Ritual Mixes',
    keywords: ['dhoop', 'dasangam', 'javvathu powder', 'sambirani', 'benzoin', 'panchamirtham', 'incense'],
    content: `We also manufacture Dasangam (a traditional dhoop/incense powder for temple and home rituals), Javvathu Powder (a premium traditional perfume powder), Instant Benzoin Sambirani, and Panchamirtham (a traditional mix used in temple rituals and personal pooja).`,
  },
  {
    id: 'ordering_delivery',
    title: 'Ordering, Pricing & Delivery',
    keywords: ['price', 'cost', 'order', 'buy', 'purchase', 'delivery', 'shipping', 'wholesale', 'retail', 'bulk', 'quantity'],
    content: `We support both retail and wholesale orders, with delivery available all across India via postal and courier services. The printed MRP of each pack is listed on the website and in the MRP list below. For bulk, wholesale or reseller rates and current availability, customers should message us on WhatsApp or call with the product and quantity they need, and we'll respond directly. There is no online payment or cart on the website; every order is handled personally so customers get accurate, current pricing.`,
  },
  {
    id: 'contact_info',
    title: 'Contact Information',
    keywords: ['contact', 'address', 'location', 'phone', 'number', 'email', 'whatsapp', 'reach', 'call', 'where'],
    content: `You can reach Palani Kumaran Vilas at: Address — No. 105, Sannathi Street, Adivaram, Palani - 624601, Tamil Nadu. Factory — Mullai Nagar, Kalikkanaickenpatti Road, Palani - 624601. Telephone — 04545-240302 or 04545-240320. Mobile/WhatsApp — +91 94430 60703 or +91 99944 65006. Email — palanikumaranvilas1940@gmail.com. Specific daily opening hours aren't published, so customers are welcome to call or WhatsApp directly to check availability.`,
  },
  {
    // MRP only, from the company's printed product catalogue. Keep in sync with
    // the `mrp` fields in client/src/data/products.js. Never add trade,
    // wholesale or dealer rates here — those are shared only by phone/WhatsApp.
    id: 'mrp_list',
    title: 'MRP (Maximum Retail Price) List',
    keywords: ['price', 'mrp', 'cost', 'rate', 'rs', 'rupees', 'how much', 'kg', 'gram'],
    content: `MRP of each pack (in Indian Rupees):
- Special Quality Javvathu Scented Viboothi (gold foil): 1 kg ₹300; 500 g ₹150
- Regular Quality Javvathu Scented Viboothi: 1 kg ₹200; 500 g ₹100
- Stand Up Pouch Javvathu Scented Viboothi: 250 g ₹60
- Pouch Packing Viboothi: 10 g ₹4; 25 g ₹8; 50 g ₹15; 100 g ₹30
- Hand Made Paper Packets (Viboothi): 40 g ₹15; 80 g ₹30; 160 g ₹50; 320 g ₹100
- Special Quality Sandal Scented Powder: 250 g ₹100; 500 g ₹160
- Regular Quality Sandal Scented Powder: 250 g ₹75; 500 g ₹120
- Sandal Scented Powder Pouch: 40 g ₹30
- Sandal Scented Powder Tin: 15 g tin ₹10; 20 g special quality tin ₹20
- Sandal Scented Tablet Jar: 150 g ₹30
- Dasangam Dhoop Powder: ₹50
- Javvathu Powder: ₹40 per piece
MRP is not published for loose Sandal Scented Balls (Idly Villai), loose sandal tablets, Plain Viboothi or Panchamirtham — customers should call or WhatsApp for those.`,
  },
];
