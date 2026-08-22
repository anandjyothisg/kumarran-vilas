import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Legacy from '../components/Legacy';
import Story from '../components/Story';
import ProductGallery from '../components/ProductGallery';
import Footer from '../components/Footer';
import ProductStage from '../components/ProductStage';
import AIAssistant from '../components/AIChat.jsx';
import MobileNav from '../components/MobileNav';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const STORE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Store',
  name: 'Palani Kumaran Vilas',
  description: 'Family-run spiritual shop in Palani, Tamil Nadu since 1940, offering Viboothi, sandalwood powder, Dasangam, and traditional pooja products.',
  foundingDate: '1940',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'No.105, Sannathi Street, Adivaram',
    addressLocality: 'Palani',
    addressRegion: 'Tamil Nadu',
    postalCode: '624601',
    addressCountry: 'IN',
  },
  telephone: ['+91-4545-240302', '+91-94430-60703', '+91-99944-65006'],
  email: 'palanikumaranvilas1940@gmail.com',
  url: 'https://www.palanikumaranvilas.com',
  sameAs: [
    'https://facebook.com/kumarranvilas',
    'https://instagram.com/kumarranvilas',
    'https://youtube.com/@kumarranvilas',
  ],
};

const HomePage = () => {
  const [scrollY, setScrollY] = useState(0);

  useDocumentMeta({
    title: 'Palani Kumaran Vilas — Viboothi Stores',
    description: 'Family-run spiritual shop in Palani, Tamil Nadu since 1940, offering pure Viboothi, sandalwood powder, Dasangam, and traditional pooja products with all-India delivery.',
  });

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-amber-50 to-amber-100">
      <script type="application/ld+json">{JSON.stringify(STORE_JSON_LD)}</script>
      <Navbar scrollY={scrollY} />
      <Hero />
      <Legacy />
      
      {/* ProductStage with extra spacing on mobile to account for scale transform */}
      <div className="mb-16 md:mb-0">
        <ProductStage />
      </div>
      
      <ProductGallery />
      <Story />
      <Footer />
      <AIAssistant />
      {/* spacer so the fixed mobile nav never covers footer content */}
      <div className="h-16 md:hidden" />
      <MobileNav />
    </div>
  );
};

export default HomePage;