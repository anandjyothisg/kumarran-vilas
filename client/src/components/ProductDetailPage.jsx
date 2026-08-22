import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IconWhatsApp, IconPhone, IconShare, IconChevronLeft, IconChevronRight,
  IconPlus, IconMinus, IconTruck, IconShield, IconAward, IconCheck,
} from './Icons';
import { getRelatedProducts, getProductContent } from '../data/products';

const WHATSAPP_NUMBER = '919443060703';
const PHONE_NUMBER = '+919443060703';

const ProductDetailPage = ({ product }) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  if (!product) {
    return (
      <div className="bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="t-h2 text-maroon-800 mb-3">Product not found</h1>
          <p className="text-maroon-700 mb-6">This product may have been removed or the link is out of date.</p>
          <Link to="/" className="inline-block bg-maroon-700 hover:bg-maroon-800 text-white py-3 px-6 rounded-md font-semibold transition-colors">
            Browse our collection
          </Link>
        </div>
      </div>
    );
  }

  const { description, specs } = getProductContent(product);
  const relatedProducts = getRelatedProducts(product);
  const images = product.images;

  const handleImageChange = (direction) => {
    if (direction === 'prev') {
      setSelectedImageIndex(prev => prev === 0 ? images.length - 1 : prev - 1);
    } else {
      setSelectedImageIndex(prev => prev === images.length - 1 ? 0 : prev + 1);
    }
  };

  const enquiryMessage =
    `Hi 👋, I just visited your website PALANI KUMARAN VILAS and I would like to enquire ` +
    `about the price and availability of ${product.name} (Quantity: ${quantity}). 😊`;
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(enquiryMessage)}`;

  const handleShare = async () => {
    const shareData = {
      title: product.name,
      text: `Check out ${product.name} at Palani Kumaran Vilas`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // user cancelled the share sheet — nothing to do
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div className="bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-12">
        {/* Breadcrumb */}
        <nav className="text-sm text-maroon-600 mb-6 lg:mb-10 flex items-center space-x-2 flex-wrap">
          <Link to="/" className="hover:text-maroon-800 transition-colors font-medium">Home</Link>
          <IconChevronRight className="w-3 h-3" />
          <span className="hover:text-maroon-800 transition-colors font-medium">{product.subcategory}</span>
          <IconChevronRight className="w-3 h-3" />
          <span className="text-maroon-900 font-semibold">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 mb-16 lg:mb-24">
          {/* Image Gallery */}
          <div className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <div className="media-contain relative aspect-[4/3] rounded-lg overflow-hidden shadow-md border border-sky-100 group">
              {product.featured && (
                <div className="absolute top-5 left-5 bg-gradient-to-r from-maroon-600 to-maroon-700 text-white px-4 py-1.5 rounded-full text-xs font-bold z-20 shadow-lg uppercase tracking-wide">
                  Premium
                </div>
              )}
              <img
                src={images[selectedImageIndex]}
                alt={product.name}
                className="w-full h-full object-contain p-4"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => handleImageChange('prev')}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/95 hover:bg-white rounded-full p-3 shadow-xl transition-all hover:scale-110 border border-amber-100 opacity-0 group-hover:opacity-100 focus:opacity-100"
                    aria-label="Previous image"
                  >
                    <IconChevronLeft className="w-5 h-5 text-maroon-800" />
                  </button>
                  <button
                    onClick={() => handleImageChange('next')}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/95 hover:bg-white rounded-full p-3 shadow-xl transition-all hover:scale-110 border border-amber-100 opacity-0 group-hover:opacity-100 focus:opacity-100"
                    aria-label="Next image"
                  >
                    <IconChevronRight className="w-5 h-5 text-maroon-800" />
                  </button>
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                    {images.map((_, index) => (
                      <div
                        key={index}
                        className={`w-2 h-2 rounded-full transition-all ${
                          selectedImageIndex === index ? 'bg-white w-6' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`media-contain aspect-square rounded-md overflow-hidden border-2 transition-all ${
                      selectedImageIndex === index
                        ? 'border-sky-600 ring-2 ring-sky-200'
                        : 'border-sky-100 hover:border-sky-300'
                    }`}
                  >
                    <img src={image} alt={`${product.name} thumbnail ${index + 1}`} className="w-full h-full object-contain p-1" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-7">
            <div>
              <div className="inline-flex items-center bg-gradient-to-r from-amber-100 to-amber-50 px-4 py-1.5 rounded-full text-sm text-maroon-800 font-semibold mb-4 border border-amber-200">
                {product.subcategory}
              </div>
              <h1 className="t-h1 text-maroon-900 mb-3">{product.name}</h1>
              <p className="t-body text-maroon-700">
                Message us on WhatsApp or call for current pricing and availability.
              </p>
            </div>

            {/* Quantity */}
            <div className="bg-white p-5 rounded-md shadow-sm border border-amber-100">
              <h3 className="text-sm font-semibold text-maroon-900 mb-3 uppercase tracking-wide">Quantity</h3>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-3 border-2 border-amber-300 rounded-md hover:bg-amber-50 bg-white transition-all hover:border-amber-500 active:scale-95"
                  aria-label="Decrease quantity"
                >
                  <IconMinus className="w-5 h-5 text-maroon-800" />
                </button>
                <span className="px-6 py-3 border-2 border-amber-300 rounded-md min-w-20 text-center bg-amber-50 font-bold text-maroon-900 text-lg">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-3 border-2 border-amber-300 rounded-md hover:bg-amber-50 bg-white transition-all hover:border-amber-500 active:scale-95"
                  aria-label="Increase quantity"
                >
                  <IconPlus className="w-5 h-5 text-maroon-800" />
                </button>
              </div>
            </div>

            {/* Action Buttons — real contact channels, no cart exists */}
            <div className="space-y-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-green-700 hover:bg-green-800 text-white py-4 px-8 rounded-md font-bold text-lg flex items-center justify-center space-x-3 transition-all shadow-md hover:shadow-lg"
              >
                <IconWhatsApp className="w-6 h-6" />
                <span>Enquire on WhatsApp</span>
              </a>
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={`tel:${PHONE_NUMBER}`}
                  className="border-2 border-amber-300 hover:border-amber-500 hover:bg-amber-50 py-3 px-6 rounded-md font-semibold flex items-center justify-center space-x-2 transition-all bg-white text-maroon-800 shadow-sm hover:shadow-md"
                >
                  <IconPhone className="w-5 h-5" />
                  <span>Call to Order</span>
                </a>
                <button
                  onClick={handleShare}
                  className="border-2 border-amber-300 hover:border-amber-500 hover:bg-amber-50 py-3 px-6 rounded-md font-semibold flex items-center justify-center space-x-2 transition-all bg-white text-maroon-800 shadow-sm hover:shadow-md"
                >
                  <IconShare className="w-5 h-5" />
                  <span>Share</span>
                </button>
              </div>
            </div>

            {/* Features */}
            <div className="bg-gradient-to-br from-white to-amber-50 rounded-md p-6 shadow-sm border border-amber-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start space-x-3">
                  <div className="bg-green-100 p-2 rounded-md">
                    <IconTruck className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-maroon-900">All-India Delivery</p>
                    <p className="text-xs text-maroon-700">Retail & wholesale supply</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-purple-100 p-2 rounded-md">
                    <IconShield className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-maroon-900">100% Authentic</p>
                    <p className="text-xs text-maroon-700">Traditional preparation</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-yellow-100 p-2 rounded-md">
                    <IconAward className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-maroon-900">Trusted Brand</p>
                    <p className="text-xs text-maroon-700">Since 1940</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Information Tabs */}
        <div className="bg-white rounded-lg shadow-lg border border-amber-100 overflow-hidden mb-16 lg:mb-24">
          <nav className="flex border-b border-amber-100 overflow-x-auto">
            {['description', 'specifications'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 min-w-fit py-5 px-8 font-semibold text-base capitalize transition-all relative ${
                  activeTab === tab
                    ? 'text-maroon-900 bg-gradient-to-b from-amber-50 to-white'
                    : 'text-maroon-600 hover:text-maroon-800 hover:bg-amber-50/50'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-maroon-700" />
                )}
              </button>
            ))}
          </nav>

          <div className="p-8 lg:p-12">
            {activeTab === 'description' && (
              <div className="prose max-w-none">
                <p className="text-maroon-800 leading-relaxed mb-6 text-lg">
                  {product.description || description}
                </p>
                <h4 className="t-h3 text-maroon-900 mb-5">Highlights:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(specs).map(([label, value]) => (
                    <div key={label} className="flex items-start space-x-3 bg-amber-50 p-4 rounded-md border border-amber-100">
                      <IconCheck className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-maroon-800 font-medium">{label}: {value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'specifications' && (
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-md border border-amber-100 max-w-xl">
                <dl className="space-y-4">
                  {Object.entries(specs).map(([label, value]) => (
                    <div key={label} className="flex justify-between items-center pb-3 border-b border-amber-200 last:border-b-0 last:pb-0">
                      <dt className="text-maroon-700 font-medium">{label}:</dt>
                      <dd className="text-maroon-900 font-semibold text-right">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div>
            <div className="mb-10">
              <h2 className="t-h2 text-maroon-900 mb-2">You May Also Like</h2>
              <div className="flex items-center space-x-3">
                <div className="h-1 w-20 bg-maroon-700" />
                <div className="h-1 w-12 bg-gold-600" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((related) => (
                <Link
                  key={related.id}
                  to={`/product/${related.id}`}
                  className="group cursor-pointer bg-white rounded-lg shadow-md overflow-hidden border border-amber-100 hover:shadow-xl transition-all duration-300"
                >
                  <div className="media-contain aspect-[4/3] overflow-hidden relative">
                    <img
                      src={related.images[0]}
                      alt={related.name}
                      className="w-full h-full object-contain p-2 group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="t-h3 text-maroon-900 group-hover:text-maroon-700 transition-colors line-clamp-2">{related.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetailPage;
