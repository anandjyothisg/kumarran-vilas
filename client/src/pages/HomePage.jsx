import Navbar from '../components/Navbar';
import NameBand from '../components/NameBand';
import Hero from '../components/Hero';
import Legacy from '../components/Legacy';
import Story from '../components/Story';
import ProductGallery from '../components/ProductGallery';
import Footer from '../components/Footer';
import ProductStage from '../components/ProductStage';
import AIAssistant from '../components/AIChat.jsx';
import MobileNav from '../components/MobileNav';
import { useDocumentMeta, SITE_URL } from '../hooks/useDocumentMeta';

const STORE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Store',
  name: 'Palani Kumarran Vilas',
  description: 'Family-run spiritual shop in Palani, Tamil Nadu since 1940, offering Viboothi, sandalwood powder, Dasangam, and traditional pooja products.',
  foundingDate: '1940',
  image: `${SITE_URL}/images/og-image.jpg`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'No.105, Sannathi Street, Adivaram',
    addressLocality: 'Palani',
    addressRegion: 'Tamil Nadu',
    postalCode: '624601',
    addressCountry: 'IN',
  },
  telephone: ['+91-4545-240302', '+91-4545-240320', '+91-94430-60703', '+91-99944-65006'],
  email: 'palanikumaranvilas1940@gmail.com',
  url: SITE_URL,
  sameAs: [
    'https://facebook.com/kumarranvilas',
    'https://instagram.com/kumarranvilas',
    'https://youtube.com/@kumarranvilas',
  ],
};

const HomePage = () => {
  useDocumentMeta({
    title: 'Palani Kumarran Vilas — Viboothi Stores',
    description: 'Family-run spiritual shop in Palani, Tamil Nadu since 1940, offering pure Viboothi, sandalwood powder, Dasangam, and traditional pooja products with all-India delivery.',
    path: '/',
  });

  return (
    // overflow-x-clip (not hidden) so the page can't scroll sideways without
    // turning this wrapper into a scroll container, which breaks the sticky navbar.
    <div className="min-h-screen w-full overflow-x-clip bg-gradient-to-br from-amber-50 to-amber-100">
      <script type="application/ld+json">{JSON.stringify(STORE_JSON_LD)}</script>
      <Navbar />
      <main>
        <NameBand />
        <Hero />
        <Legacy />

        <ProductStage />

        <ProductGallery />
        <Story />
      </main>
      <Footer />
      <AIAssistant />
      <MobileNav />
    </div>
  );
};

export default HomePage;
