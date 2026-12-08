import { Link } from 'react-router';
import { m } from 'motion/react';
import {
  IconPhone, IconMail, IconPin, IconWhatsApp, IconArrowRight,
  IconFacebook, IconInstagram, IconYouTube,
} from './Icons';
import FitText from './FitText';
import { EASE_OUT, VIEWPORT } from './motion-tokens';
import { SITE, addressLines, whatsappLink } from '../config/site.js';
import { categories } from '../data/categories.js';
import { track } from '../lib/analytics.js';

const aboutLinks = [
  { label: 'Our Story', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'Questions & Answers', to: '/faq' },
  { label: 'All Products', to: '/products' },
];

const policyLinks = [
  { label: 'Shipping', to: '/shipping' },
  { label: 'Returns', to: '/returns' },
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
];

const socialIcons = { Facebook: IconFacebook, Instagram: IconInstagram, YouTube: IconYouTube };
const socials = [
  ...SITE.socials.map((s) => ({ href: s.url, label: s.label, icon: socialIcons[s.label] })),
  { href: whatsappLink(), label: 'WhatsApp', icon: IconWhatsApp },
];

const rise = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } },
};
const group = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };

const linkClass =
  'inline-block py-1.5 text-[0.9375rem] text-[#4a1610]/85 underline decoration-transparent decoration-[1.5px] underline-offset-[5px] transition-colors duration-200 hover:text-[#4a1610] hover:decoration-[#c9a24b]';

/*
  The close of every page: one clear way to order, the ways to reach the shop,
  the links, the shop on the map, and the name at full width.
*/
const Footer = () => (
  <footer id="contact" className="relative bg-[#f0e3c6] text-[#4a1610] overflow-hidden">
    <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-16 lg:pt-24">
      {/* ---------- Order ---------- */}
      <m.div className="grid lg:grid-cols-12 gap-8 lg:items-end" initial="hidden" whileInView="show" viewport={VIEWPORT} variants={group}>
        <m.p variants={rise} className="lg:col-span-7 font-[family-name:var(--font-display)] font-bold leading-[1.02] tracking-[-0.035em] text-[clamp(2rem,6vw,3.75rem)] text-[#4a1610]">
          Order by WhatsApp or phone.
          <span className="block text-[#9a6b1c]">We deliver across India.</span>
        </m.p>
        <m.div variants={rise} className="lg:col-span-5 flex flex-col sm:flex-row sm:flex-wrap lg:justify-end gap-3">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('order_whatsapp', { place: 'footer' })}
            className="inline-flex items-center justify-center gap-2.5 min-h-[54px] px-6 rounded-[3px] whitespace-nowrap bg-[#167a40] text-white font-bold transition-colors hover:bg-[#126633] active:scale-[0.98]"
          >
            <IconWhatsApp className="w-5 h-5" />
            Enquire on WhatsApp
          </a>
          <a
            href={`tel:${SITE.primaryPhone.tel}`}
            onClick={() => track('call', { place: 'footer' })}
            className="inline-flex items-center justify-center gap-2.5 min-h-[54px] px-6 rounded-[3px] whitespace-nowrap ring-1 ring-[#4a1610]/30 text-[#4a1610] font-semibold transition-colors hover:bg-[#4a1610]/5 hover:ring-[#4a1610]/60 active:scale-[0.98]"
          >
            <IconPhone className="w-5 h-5" />
            Call {SITE.primaryPhone.label}
          </a>
        </m.div>
      </m.div>

      {/* ---------- Reach us, and the links ---------- */}
      <m.div
        className="mt-16 lg:mt-24 grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-12 lg:gap-8"
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT}
        variants={group}
      >
        {/* Brand */}
        <m.div variants={rise} className="col-span-2 lg:col-span-3">
          <img src={SITE.logo} alt={SITE.brandName} width={400} height={143} loading="lazy" decoding="async" className="h-12 w-auto" />
          <p className="mt-5 text-[0.9375rem] leading-relaxed text-[#5a3a2c] max-w-[34ch]">
            Preserving traditional spiritual values since {SITE.foundingYear} — pure Viboothi, sandalwood
            and pooja products for devotees across India.
          </p>
          <div className="mt-6 flex gap-2">
            {socials.map(({ href, label, icon }) => {
              const Icon = icon;
              return (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="w-11 h-11 grid place-items-center rounded-[3px] ring-1 ring-[#4a1610]/20 text-[#4a1610] transition-colors hover:bg-[#4a1610] hover:text-[#fbf7ee] hover:ring-[#4a1610]"
              >
                <Icon className="w-[18px] h-[18px]" />
              </a>
              );
            })}
          </div>
        </m.div>

        {/* Contact */}
        <m.div variants={rise} className="col-span-2 sm:col-span-1 lg:col-span-3">
          <FooterHeading>Contact</FooterHeading>
          <ul>
            {SITE.phones.map((p) => (
              <li key={p.tel}>
                <a href={`tel:${p.tel}`} onClick={() => track('call', { place: 'footer_list' })} className={`${linkClass} inline-flex items-center gap-2.5 tabular-nums`}>
                  <IconPhone className="w-4 h-4 text-[#a3741f] shrink-0" />
                  {p.label}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${SITE.email}`} className={`${linkClass} inline-flex items-center gap-2.5 [overflow-wrap:anywhere]`}>
                <IconMail className="w-4 h-4 text-[#a3741f] shrink-0" />
                {SITE.email}
              </a>
            </li>
          </ul>
        </m.div>

        {/* About */}
        <m.div variants={rise} className="lg:col-span-2">
          <FooterHeading>About</FooterHeading>
          <ul>
            {aboutLinks.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className={linkClass}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </m.div>

        {/* Products */}
        <m.div variants={rise} className="lg:col-span-2">
          <FooterHeading>Products</FooterHeading>
          <ul>
            {categories.map((c) => (
              <li key={c.key}>
                <Link to={c.path} className={linkClass}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </m.div>

        {/* Policies */}
        <m.div variants={rise} className="lg:col-span-2">
          <FooterHeading>Policies</FooterHeading>
          <ul>
            {policyLinks.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className={linkClass}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </m.div>
      </m.div>

      {/* ---------- Visit us ---------- */}
      <m.div
        className="mt-14 lg:mt-20 grid lg:grid-cols-12 gap-6 lg:gap-8 items-stretch"
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT}
        variants={group}
      >
        <m.div variants={rise} className="lg:col-span-4 flex flex-col">
          <FooterHeading>Visit Us</FooterHeading>
          <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex items-start gap-2.5 text-[1.0625rem] leading-relaxed text-[#4a1610]">
            <IconPin className="w-5 h-5 mt-1 text-[#a3741f] shrink-0" />
            <address className="not-italic">
              {addressLines().map((line, i) => (
                <span key={line}>
                  {i > 0 && <br />}
                  {line}
                </span>
              ))}
            </address>
          </a>
          <a
            href={SITE.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('directions', { place: 'footer' })}
            className="mt-5 lg:mt-auto self-start inline-flex items-center gap-2 min-h-11 px-4 rounded-[3px] ring-1 ring-[#4a1610]/25 text-sm font-semibold text-[#4a1610] transition-colors hover:bg-[#4a1610]/5"
          >
            Get directions
            <IconArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </a>
        </m.div>
        <m.div variants={rise} className="lg:col-span-8 overflow-hidden rounded-[4px] ring-1 ring-[#4a1610]/15 bg-[#e8d8b6]">
          <iframe
            title={`${SITE.brandName} location`}
            src={SITE.mapsEmbedUrl}
            className="block w-full h-56 lg:h-64 border-0 [filter:sepia(0.35)_saturate(0.85)_contrast(0.95)]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </m.div>
      </m.div>
    </div>

    {/* ---------- The name, at full width ---------- */}
    <m.div
      aria-hidden="true"
      className="mt-16 lg:mt-24 px-3 sm:px-5 select-none"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -5% 0px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.035 } } }}
    >
      {/* FitText sizes to its parent's width, so it sits inside the padding */}
      <div>
      <FitText
        lines={['KUMARRAN VILAS']}
        fallback="12vw"
        max={420}
        className="font-[family-name:var(--font-display)] font-bold leading-[0.82] tracking-[-0.045em] text-[#e2cd9f]"
        lineClassName="overflow-hidden pb-[0.04em]"
        renderLine={(line) =>
          line.split('').map((ch, i) => (
            <m.span
              key={`${ch}-${i}`}
              className="inline-block"
              variants={{ hidden: { y: '100%' }, show: { y: '0%', transition: { duration: 0.9, ease: EASE_OUT } } }}
            >
              {ch === ' ' ? ' ' : ch}
            </m.span>
          ))
        }
      />
      </div>
    </m.div>

    {/* ---------- Legal ---------- */}
    <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-8 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between text-[13px] text-[#7a5a45]">
      <p>
        © {new Date().getFullYear()} {SITE.brandName}. All rights reserved. · Regd. trade mark No. {SITE.trademarkNo}
      </p>
      <div className="flex items-center gap-6">
        <p>
          Developed by{' '}
          <a
            href="https://anand-jyothis-portfolio.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#4a1610] underline decoration-[#c9a24b] underline-offset-4 hover:text-[#8f1d16]"
          >
            Anand Jyothis
          </a>
        </p>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="font-semibold text-[#4a1610] hover:text-[#8f1d16] transition-colors"
        >
          Back to top ↑
        </button>
      </div>
    </div>
  </footer>
);

const FooterHeading = ({ children }) => (
  <h2 className="mb-3 text-[0.9375rem] font-bold text-[#4a1610] font-[family-name:var(--font-body)] tracking-normal">
    {children}
  </h2>
);

export default Footer;
