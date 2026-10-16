import { useParams, Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ProductDetailPage from '../components/ProductDetailPage';
import Footer from '../components/Footer';
import AIAssistant from '../components/AIChat.jsx';
import MobileNav from '../components/MobileNav';
import { getProductById, getProductContent } from '../data/products';
import { useDocumentMeta, SITE_URL } from '../hooks/useDocumentMeta';

function ProductPage() {
  const { id } = useParams();
  const product = getProductById(id);

  useDocumentMeta({
    title: product ? `${product.name} — Palani Kumarran Vilas` : undefined,
    description: product ? (product.description || getProductContent(product).description) : undefined,
    path: product ? `/product/${product.id}` : undefined,
    image: product?.images[0],
  });

  if (!product) {
    return <Navigate to="/" replace />;
  }

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images.map((img) => `${SITE_URL}${img}`),
    description: product.description || getProductContent(product).description,
    category: product.subcategory,
    brand: {
      '@type': 'Brand',
      name: 'Palani Kumarran Vilas',
    },
    // Printed MRP only; no availability or delivery claims are made here.
    ...(product.mrp?.length && {
      offers: product.mrp.map((pack) => ({
        '@type': 'Offer',
        ...(pack.size && { name: pack.size }),
        price: pack.price,
        priceCurrency: 'INR',
        url: `${SITE_URL}/product/${product.id}`,
      })),
    }),
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <script type="application/ld+json">{JSON.stringify(productJsonLd)}</script>
      <main className="flex-grow">
        <Navbar />
        {/* keyed by id so gallery/tab state resets when moving between products */}
        <ProductDetailPage key={product.id} product={product} />
      </main>
      <Footer />
      <AIAssistant />
      <MobileNav />
    </div>
  );
}

export default ProductPage;
