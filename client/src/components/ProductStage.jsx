import React, { useState, useEffect } from 'react';

const ProductStage = () => {
  // Replace these with your actual product images
  const products = [
    { id: 1, name: 'Special Quality Viboothi', image: '/images/specialvibuthi/03.png' },
    { id: 2, name: 'Hand Made Paper Packets', image: '/images/handmadetranscopy.png' },
    { id: 3, name: 'Regular Quality Viboothi', image: '/images/regularvibuthi/03trans.png' },
    { id: 4, name: 'Plain Viboothi', image: '/images/plainvibuthi/04.png' },
    { id: 5, name: 'Sandal Scented Balls', image: '/images/villaisandal/06.png' },
    { id: 6, name: 'Pouch Packing Viboothi', image: '/images/ppvibuthi/03trans.png' },
    { id: 7, name: 'Javvathu Powder', image: '/images/javvadhu/01trans.png' },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-slide products every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % products.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [products.length]);

  return (
    <div className="w-full overflow-hidden">
      {/* Main Container */}
      <div className="relative w-full">

        {/* Background Stage Image Container.
            Mobile zooms in slightly to keep the stage readable, but the parent
            clips the overflow so the page never scrolls sideways. */}
        <div
          className="relative w-full scale-125 md:scale-100 origin-center"
          style={{
            aspectRatio: '2368/1204', // Maintains original image aspect ratio (2368:1204)
            backgroundImage: "url('/images/stagebg.png')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        >
          {/* Product Display Area */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-[45%] md:-translate-y-1/4">
            <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center">
              
              {/* Products with sliding animations */}
              {products.map((product, index) => (
                <div
                  key={product.id}
                  className={`absolute transition-all duration-1000 ease-in-out transform ${
                    index === currentIndex
                      ? 'opacity-100 scale-100 translate-x-0 rotate-0'
                      : 'opacity-0 scale-75'
                  }`}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-20 h-20 md:w-52 md:h-52 object-contain drop-shadow-2xl"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductStage;