import { useEffect, useRef } from 'react';

const Story = () => {
  const imgRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('opacity-100', 'translate-y-0');
            entry.target.classList.remove('opacity-0', 'translate-y-10');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    if (imgRef.current) observer.observe(imgRef.current);
    if (contentRef.current) observer.observe(contentRef.current);

    return () => {
      if (imgRef.current) observer.unobserve(imgRef.current);
      if (contentRef.current) observer.unobserve(contentRef.current);
    };
  }, []);

  return (
    <section id="story" className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-t from-amber-100 to-amber-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="t-h2 text-maroon-800 mb-4">
            Our Story
          </h2>
          <div className="w-16 h-0.5 bg-accent-500 mx-auto mb-6"></div>
          <p className="t-body text-stone-600 max-w-2xl mx-auto">
            The journey of Kumaran Vilas is a tale of tradition, purity, and devotion.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <div
            ref={imgRef}
            className="relative opacity-0 translate-y-10 transition-all duration-1000"
          >
            {/* Old_shop.png is a tall 672x1536 portrait, so it is contained
                rather than cropped into a landscape frame. */}
            <div className="media-contain relative h-96 sm:h-[32rem] rounded-lg overflow-hidden border border-sky-100">
              <img
                src="/images/Old_shop.png"
                alt="The original Palani Kumaran Vilas shopfront"
                className="w-full h-full object-contain"
                loading="lazy"
              />
            </div>
          </div>

          {/* Content */}
          <div
            ref={contentRef}
            className="bg-white bg-opacity-30 backdrop-filter backdrop-blur-md rounded-lg border border-white border-opacity-50 p-8 shadow-xl opacity-0 translate-y-10 transition-all duration-1000"
            style={{ transitionDelay: '300ms' }}
          >
            <h3 className="t-h3 text-maroon-900 mb-6">
              A Legacy Since 1940
            </h3>

            <div className="space-y-5 t-body text-stone-600">
              <p>
                "Palani Kumaran Vilas Viboothi Store" was established in 1940 by (late) Thiru. K. Sivagnana Nadar. The pooja products we manufacture — Viboothi, Sandal Scented Pooja Powder, Sandal Scented Pooja Tablets, Thattu Villai (Idly Kalabam), Javvathu Powder, Dasangam, Instant Benzoin Sambirani, and Panchamirtham — have been sent to states across India for over eight decades at a reasonable price and good quality.
              </p>

              <p>
                Our products are suited for pooja and religious purposes. At every production and quality-testing stage, our personnel follow quality norms to ensure our goods are pure and consistent.
              </p>

              <p>
                Today, under the leadership of the third generation of the founding family, we continue to honor our heritage while serving devotees, temples, and pooja item sellers across the country.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <StoryHighlight number="1940" text="Founded" />
              <StoryHighlight number="3rd" text="Generation Family-Run" />
              <StoryHighlight number="85+" text="Years of Heritage" />
              <StoryHighlight number="All-India" text="Delivery" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};


const StoryHighlight = ({ number, text }) => {
  return (
    <div className="bg-amber-800 text-white p-4 rounded-lg flex flex-col items-center justify-center w-32 h-32">
      <span className="text-2xl font-bold">{number}</span>
      <span className="text-xs text-center mt-1">{text}</span>
    </div>
  );
};

export default Story;