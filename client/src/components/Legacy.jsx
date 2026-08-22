import { IconCalendar, IconLeaf, IconStarOutline } from './Icons';

const Legacy = () => {
  return (
    <section id="legacy" className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-amber-50 to-amber-100 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-5">
        <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-amber-700 blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-64 h-64 rounded-full bg-amber-500 blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="t-h2 text-maroon-800 mb-4">
            Legacy
          </h2>
          
          {/* Ribbon badge image */}
          <div className="flex justify-center mb-6">
            <img
              src="/images/85_years.png"
              alt="85 Years of Excellence"
              className="h-56 w-auto mx-auto transform hover:scale-105 transition-transform duration-500"
            />
          </div>
          
          <div className="w-16 h-0.5 bg-accent-500 mx-auto mb-6"></div>
          <p className="t-body text-stone-600 max-w-2xl mx-auto">
            Discover the heritage of Kumaran Vilas, a story of tradition passed down through generations.
          </p>
        </div>

        {/* Legacy Cards — equal-height flex layout so differing text/image
            proportions never throw the three cards out of alignment */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          <LegacyCard
            title="Founded in 1940"
            image="/images/1940_image.png"
            alt="Palani Kumaran Vilas storefront"
            description={`"Palani Kumaran Vilas Viboothi Store" was established in 1940 by (late) Thiru. K. Sivagnana Nadar.`}
            tagline="85+ years of excellence"
            icon={IconCalendar}
          />
          <LegacyCard
            title="Traditional Methods"
            image="/images/workers.png"
            alt="Traditional preparation of Palani Kumaran Vilas products"
            description="Our products are prepared for pooja and religious use following methods passed down through the founding family, with quality norms followed at every production stage."
            tagline="Ancient methods preserved"
            icon={IconLeaf}
          />
          <LegacyCard
            title="Trusted Nationwide"
            image="/images/Crowd.png"
            alt="Devotees trusting Palani Kumaran Vilas products"
            description="Trusted by generations of devotees, temples, and pooja item sellers, with all-India delivery supporting both retail and wholesale supply."
            tagline="Retail & wholesale, pan-India"
            icon={IconStarOutline}
          />
        </div>
      </div>
    </section>
  );
};

const LegacyCard = ({ title, image, alt, description, tagline, icon: Icon }) => {
  return (
    <div className="relative flex flex-col h-full bg-gradient-to-b from-red-900 to-red-800 rounded-lg overflow-hidden shadow-xl transition-all duration-500 group hover:-translate-y-2">
      <div className="p-6 pb-4">
        <h3 className="t-h3 text-accent-400 mb-2">{title}</h3>
        <div className="border-b border-amber-300/30 w-16 mb-4"></div>
      </div>

      <div className="px-6">
        {/* These photos are square 1024x1024 files, so a square frame shows
            them in full with no cropping. */}
        <div className="relative aspect-square rounded-lg overflow-hidden border border-accent-metal/40">
          <img src={image} alt={alt} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
        </div>
      </div>

      <div className="px-6 py-4 t-small text-amber-50/90 flex-grow">
        <p>{description}</p>
      </div>

      <div className="px-6 py-5 mt-2 bg-red-950/50 border-t border-amber-200/20">
        <div className="flex items-center justify-center gap-2.5">
          <Icon className="w-[18px] h-[18px] text-accent-400 shrink-0" />
          <p className="t-small font-medium text-amber-100">{tagline}</p>
        </div>
      </div>

      {/* Gold border effect on hover */}
      <div className="absolute inset-0 border border-accent-400/0 rounded-lg transition-all duration-300 group-hover:border-accent-400/60 pointer-events-none"></div>
    </div>
  );
};

export default Legacy;