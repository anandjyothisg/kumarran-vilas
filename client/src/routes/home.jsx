import NameBand from '../components/NameBand';
import Hero from '../components/Hero';
import Legacy from '../components/Legacy';
import ProductStage from '../components/ProductStage';
import ProductGallery from '../components/ProductGallery';
import Story from '../components/Story';
import { pageMeta } from '../lib/seo.js';
import { storeLd } from '../lib/jsonld.js';

export function meta() {
  return pageMeta({
    title: 'Palani Kumarran Vilas | Viboothi & Pooja Products Since 1940',
    description:
      'Family-run shop in Palani, Tamil Nadu, since 1940: Viboothi (sacred ash), sandal-scented pooja powder and tablets, Dasangam and Javvathu powder. All-India delivery.',
    path: '/',
    nodes: [storeLd()],
  });
}

export default function Home() {
  return (
    // overflow-x-clip (not hidden) so the page can't scroll sideways without
    // turning this wrapper into a scroll container, which breaks the sticky navbar.
    <div className="w-full overflow-x-clip bg-gradient-to-br from-amber-50 to-amber-100">
      <NameBand />
      <Hero />
      <Legacy />
      <ProductStage />
      <ProductGallery />
      <Story />
    </div>
  );
}
