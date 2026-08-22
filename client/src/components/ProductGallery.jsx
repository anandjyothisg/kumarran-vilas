import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { products as allProducts } from '../data/products';

const ProductGallery = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('all');
  const [products, setProducts] = useState(allProducts);

  useEffect(() => {
    if (activeCategory === 'all') {
      setProducts(allProducts);
    } else if (activeCategory === 'new') {
      setProducts(allProducts.slice(0, 4)); // First 4 as "new products"
    } else if (activeCategory === 'trending') {
      setProducts(allProducts.filter(product => product.featured));
    } else {
      setProducts(allProducts.filter(product => product.category === activeCategory));
    }
  }, [activeCategory]);

  const handleViewDetails = (product) => {
    navigate(`/product/${product.id}`);
  };

  const categories = [
    { id: 'all', name: 'Show All' },
    { id: 'new', name: 'New Products' },
    { id: 'trending', name: 'Trending' },
    { id: 'viboothi', name: 'Viboothi' },
    { id: 'sandal', name: 'Sandal' },
    { id: 'dhoop', name: 'Dhoop' },
  ];

  return (
    <section id="products" className="py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-amber-50 to-amber-100">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="t-h2 text-maroon-800 mb-4">
            Our Authentic Collection of Products
          </h2>
          <div className="w-16 h-0.5 bg-accent-500 mx-auto mb-6"></div>
        </div>

        {/* Category filters - Simple elegant tabs */}
        <div className="flex justify-center mb-12 flex-wrap">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`px-4 py-2 mx-1 my-1 rounded-full text-sm transition-all duration-200 font-medium ${
                activeCategory === category.id
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-maroon-800 hover:bg-sky-100'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {/* Products Grid - 2 columns on mobile, more on larger screens */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-stretch">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewDetails={() => handleViewDetails(product)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

// Image slideshow component for product cards
const ImageSlideshow = ({ images, name }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const showControls = images.length > 1;

  const goToNext = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  const goToPrev = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length);
  };

  return (
    // 4:3 rectangle with contained images — the catalogue mixes square, 4:3
    // and 2:1 source files, so nothing is cropped here.
    <div className="media-contain relative w-full aspect-[4/3]">
      {images.map((image, index) => (
        <div
          key={index}
          className={`absolute inset-0 p-2 transition-opacity duration-500 ${
            index === currentIndex ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <img
            src={image}
            alt={`${name} — view ${index + 1}`}
            className="w-full h-full object-contain"
            loading="lazy"
          />
        </div>
      ))}

      {showControls && (
        <>
          <button
            onClick={goToPrev}
            className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/85 rounded-full p-1 shadow-sm text-sky-700 hover:bg-white transition-all z-10"
            aria-label="Previous image"
          >
            <svg className="w-4 h-4 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <button
            onClick={goToNext}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/85 rounded-full p-1 shadow-sm text-sky-700 hover:bg-white transition-all z-10"
            aria-label="Next image"
          >
            <svg className="w-4 h-4 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <div className="absolute bottom-2 left-0 right-0 flex justify-center space-x-1 z-10">
            {images.map((_, index) => (
              <span
                key={index}
                className={`h-1 sm:h-1.5 rounded-full transition-all duration-300 ${
                  index === currentIndex ? 'w-3 sm:w-4 bg-sky-600' : 'w-1 sm:w-1.5 bg-sky-200'
                }`}
              ></span>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// Product card, matched in height so the grid stays even across breakpoints
const ProductCard = ({ product, onViewDetails }) => {
  return (
    // h-full + the grid's default stretch keeps every card in a row identical
    // in height without hard-coding a pixel height that content can outgrow.
    <div className="bg-white rounded-lg overflow-hidden border border-sky-100 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
      <div className="relative overflow-hidden">
        <ImageSlideshow images={product.images} name={product.name} />
        {product.featured && (
          <div className="absolute top-2 right-2 bg-sky-700 text-white text-[11px] font-semibold px-2 py-0.5 rounded z-20">
            Premium
          </div>
        )}
      </div>

      <div className="p-3 sm:p-4 flex flex-col flex-grow">
        <div className="t-small text-stone-500 mb-1">{product.subcategory}</div>
        <h3 className="text-maroon-800 font-semibold text-[13px] sm:text-sm leading-snug mb-3 line-clamp-3 sm:line-clamp-2 flex-grow">
          {product.name}
        </h3>
        <button
          onClick={onViewDetails}
          className="btn-sky w-full mt-auto py-2 rounded-md font-semibold text-xs sm:text-sm"
        >
          View Details
        </button>
      </div>
    </div>
  );
};

export default ProductGallery;
