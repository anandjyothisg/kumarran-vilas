import Breadcrumbs from './Breadcrumbs';

/**
 * Shared frame for plain content pages: breadcrumb, one <h1>, optional lead
 * paragraph, then body content styled by `.prose-page` (index.css).
 */
const InfoPage = ({ trail, title, lead, children }) => (
  <div className="bg-gradient-to-b from-amber-50 to-amber-100 min-h-[70vh]">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-20 lg:pt-8 lg:pb-28">
      <Breadcrumbs trail={trail} className="mb-6" />
      <h1 className="font-[family-name:var(--font-display)] text-[1.875rem] sm:text-[2.5rem] font-bold leading-[1.1] tracking-[-0.025em] text-[#4a1610]">
        {title}
      </h1>
      {lead && <p className="mt-4 text-[1.125rem] leading-relaxed text-stone-700">{lead}</p>}
      <div className="prose-page mt-8 text-[1.0625rem] leading-[1.75] text-stone-800">{children}</div>
    </div>
  </div>
);

export default InfoPage;
