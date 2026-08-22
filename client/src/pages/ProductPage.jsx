import { useState, useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ProductDetailPage from '../components/ProductDetailPage';
import Footer from '../components/Footer';
import AIAssistant from '../components/AIChat.jsx';
import MobileNav from '../components/MobileNav';
import { getProductById, getProductContent } from '../data/products';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

function ProductPage() {
  const { id } = useParams();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const product = id ? getProductById(id) : undefined;

  useDocumentMeta({
    title: product ? `${product.name} — Palani Kumaran Vilas` : 'Product — Palani Kumaran Vilas',
    description: product ? (product.description || getProductContent(product).description) : undefined,
  });

  if (id && !product) {
    return <Navigate to="/" replace />;
  }

  const productJsonLd = product && {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images.map((img) => `https://www.palanikumaranvilas.com${img}`),
    description: product.description || getProductContent(product).description,
    category: product.subcategory,
    brand: {
      '@type': 'Brand',
      name: 'Palani Kumaran Vilas',
    },
  };

  return (
    <div className="min-h-screen flex flex-col">
      {productJsonLd && (
        <script type="application/ld+json">{JSON.stringify(productJsonLd)}</script>
      )}
      <main className="flex-grow">
        <Navbar scrollY={scrollY} />
        <ProductDetailPage product={product} />
      </main>
      <Footer />
      <AIAssistant />
      {/* spacer so the fixed mobile nav never covers footer content */}
      <div className="h-16 md:hidden" />
      <MobileNav />
    </div>
  );
}

export default ProductPage;
