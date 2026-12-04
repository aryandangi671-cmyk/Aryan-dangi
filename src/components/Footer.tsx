import React from 'react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { navigate, lang, t, config, openInquiryModal } = useApp();

  const handleNav = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    navigate(path);
  };

  const primaryTagline =
    lang === 'hi'
      ? config?.general?.primaryTaglineHi || 'डिजिटल अनुभवों का निर्माण। भविष्य की इंजीनियरिंग।'
      : config?.general?.primaryTaglineEn || 'Building Digital Experiences. Engineering the Future.';

  const secondaryTagline =
    lang === 'hi'
      ? config?.general?.secondaryTaglineHi || 'विचारों को डिजिटल वास्तविकता में बदलना।'
      : config?.general?.secondaryTaglineEn || 'Turning Ideas Into Digital Reality.';

  const footerNote =
    lang === 'hi'
      ? config?.general?.footerNoteHi || 'आर्यन दांगी — व्यक्तिगत तकनीकी ब्रांड एवं संबद्ध स्टूडियो भोपाल वेबसाइट स्टूडियो।'
      : config?.general?.footerNoteEn || 'Aryan Dangi — Personal Technology Brand & Associated Studio Bhopal Website Studio.';

  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E2DFD7] dark:border-[#222229] bg-[#F2F0EA] dark:bg-[#0A0A0D] mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-[#DFDCD3] dark:border-[#1E1E25]">
          <div className="md:col-span-5 space-y-4">
            <a
              href="/"
              onClick={(e) => handleNav(e, '/')}
              className="font-display text-3xl font-semibold text-[#111114] dark:text-[#F4F3EF] inline-block"
            >
              {config?.general?.brandName || 'Aryan Dangi'}
            </a>
            <p className="text-sm text-[#555760] dark:text-[#A1A3AD] max-w-md leading-relaxed">
              {primaryTagline}
            </p>
            <p className="text-xs text-[#72747E] dark:text-[#868892]">{secondaryTagline}</p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => openInquiryModal()}
                className="px-4 py-2.5 text-xs font-semibold rounded-md bg-[#111114] text-[#F8F7F4] hover:bg-[#26262D] dark:bg-[#D2B478] dark:text-[#0B0B0E] dark:hover:bg-[#DEC48D] transition-colors"
              >
                {t('startProject')}
              </button>
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="font-sans text-xs font-semibold text-[#111114] dark:text-[#F4F3EF]">
              {lang === 'hi' ? 'पोर्टफोलियो' : 'Portfolio'}
            </h3>
            <ul className="space-y-2 text-sm text-[#555760] dark:text-[#A1A3AD]">
              <li><a href="/about" onClick={(e) => handleNav(e, '/about')} className="hover:text-[#111114] dark:hover:text-[#F4F3EF]">{t('navAbout')}</a></li>
              <li><a href="/journey" onClick={(e) => handleNav(e, '/journey')} className="hover:text-[#111114] dark:hover:text-[#F4F3EF]">{t('navJourney')}</a></li>
              <li><a href="/skills" onClick={(e) => handleNav(e, '/skills')} className="hover:text-[#111114] dark:hover:text-[#F4F3EF]">{t('navSkills')}</a></li>
              <li><a href="/projects" onClick={(e) => handleNav(e, '/projects')} className="hover:text-[#111114] dark:hover:text-[#F4F3EF]">{t('navProjects')}</a></li>
              <li><a href="/case-studies" onClick={(e) => handleNav(e, '/case-studies')} className="hover:text-[#111114] dark:hover:text-[#F4F3EF]">{t('navCaseStudies')}</a></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-sans text-xs font-semibold text-[#111114] dark:text-[#F4F3EF]">
              {lang === 'hi' ? 'स्टूडियो एवं कार्य' : 'Studio & Practice'}
            </h3>
            <ul className="space-y-2 text-sm text-[#555760] dark:text-[#A1A3AD]">
              <li><a href="/services" onClick={(e) => handleNav(e, '/services')} className="hover:text-[#111114] dark:hover:text-[#F4F3EF]">{t('navServices')}</a></li>
              <li><a href="/studio" onClick={(e) => handleNav(e, '/studio')} className="hover:text-[#111114] dark:hover:text-[#F4F3EF]">{config?.general?.studioName || 'Bhopal Website Studio'}</a></li>
              <li><a href="/creative" onClick={(e) => handleNav(e, '/creative')} className="hover:text-[#111114] dark:hover:text-[#F4F3EF]">{t('navCreative')}</a></li>
              <li><a href="/insights" onClick={(e) => handleNav(e, '/insights')} className="hover:text-[#111114] dark:hover:text-[#F4F3EF]">{t('navInsights')}</a></li>
              <li><a href="/contact" onClick={(e) => handleNav(e, '/contact')} className="hover:text-[#111114] dark:hover:text-[#F4F3EF]">{t('navContact')}</a></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="font-sans text-xs font-semibold text-[#111114] dark:text-[#F4F3EF]">
              {lang === 'hi' ? 'कानूनी जानकारी' : 'Legal'}
            </h3>
            <ul className="space-y-2 text-sm text-[#555760] dark:text-[#A1A3AD]">
              <li><a href="/privacy-policy" onClick={(e) => handleNav(e, '/privacy-policy')} className="hover:text-[#111114] dark:hover:text-[#F4F3EF]">{t('navPrivacy')}</a></li>
              <li><a href="/terms-and-conditions" onClick={(e) => handleNav(e, '/terms-and-conditions')} className="hover:text-[#111114] dark:hover:text-[#F4F3EF]">{t('navTerms')}</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B6D76] dark:text-[#868892]">
          <p>{footerNote}</p>
          <p className="font-mono-num">
            © {year} {config?.general?.brandName || 'Aryan Dangi'}.
          </p>
        </div>
      </div>
    </footer>
  );
};
