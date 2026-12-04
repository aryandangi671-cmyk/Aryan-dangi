import React, { useState } from 'react';
import { Globe, LogOut, Menu, Moon, Sun, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Header: React.FC = () => {
  const {
    currentPath,
    navigate,
    lang,
    setLang,
    t,
    theme,
    toggleTheme,
    config,
    visitor,
    logoutVisitor,
    setAuthModalOpen,
    openInquiryModal,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);

  const brandName = config?.appearance?.logoText || config?.general?.brandName || 'Aryan Dangi';

  const desktopLinks = (config?.navigation?.primaryLinks || [
    { id: 'about', path: '/about', labelEn: 'About', labelHi: 'परिचय', visible: true },
    { id: 'projects', path: '/projects', labelEn: 'Projects', labelHi: 'प्रोजेक्ट्स', visible: true },
    { id: 'services', path: '/services', labelEn: 'Services', labelHi: 'सेवाएँ', visible: true },
    { id: 'studio', path: '/studio', labelEn: 'Studio', labelHi: 'स्टूडियो', visible: true },
    { id: 'contact', path: '/contact', labelEn: 'Contact', labelHi: 'संपर्क', visible: true },
  ])
    .filter((l) => l.visible && l.path !== '/')
    .slice(0, 5);

  const allPublicRoutes = [
    { path: '/', label: t('navHome') },
    { path: '/about', label: t('navAbout') },
    { path: '/journey', label: t('navJourney') },
    { path: '/skills', label: t('navSkills') },
    { path: '/projects', label: t('navProjects') },
    { path: '/services', label: t('navServices') },
    { path: '/studio', label: t('navStudio') },
    { path: '/creative', label: t('navCreative') },
    { path: '/case-studies', label: t('navCaseStudies') },
    { path: '/insights', label: t('navInsights') },
    { path: '/contact', label: t('navContact') },
    { path: '/privacy-policy', label: t('navPrivacy') },
    { path: '/terms-and-conditions', label: t('navTerms') },
  ];

  const handleNav = (path: string) => {
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DFD7] dark:border-[#222229] bg-[#F8F7F4]/95 dark:bg-[#070709]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="font-display text-2xl font-semibold tracking-tight text-[#111114] dark:text-[#F4F3EF] whitespace-nowrap shrink-0 flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C7838] dark:focus-visible:ring-[#D2B478] rounded-sm"
        >
          {config?.appearance?.logoImageUrl ? (
            <img
              src={config.appearance.logoImageUrl}
              alt={brandName}
              className="h-7 w-7 object-contain rounded-sm"
              referrerPolicy="no-referrer"
            />
          ) : null}
          <span>{brandName}</span>
        </a>

        {/* Zone 2: Concise single-line desktop nav links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {desktopLinks.map((link) => {
            const active = currentPath === link.path || (link.path !== '/' && currentPath.startsWith(link.path + '/'));
            const label = lang === 'hi' ? link.labelHi : link.labelEn;
            return (
              <a
                key={link.id}
                href={link.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(link.path);
                }}
                className={`text-sm whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b ${
                  active
                    ? 'text-[#111114] dark:text-[#F4F3EF] border-[#9C7838] dark:border-[#D2B478] font-medium'
                    : 'text-[#555760] dark:text-[#A1A3AD] border-transparent hover:text-[#111114] dark:hover:text-[#F4F3EF]'
                }`}
              >
                {label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Utilities + Single Primary Action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            aria-label={lang === 'en' ? 'Switch to Hindi' : 'Switch to English'}
            className="h-9 px-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0] hover:text-[#111114] dark:hover:text-[#F4F3EF] border border-[#DFDCD3] dark:border-[#272730] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('switchLanguage')}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            className="h-9 w-9 inline-flex items-center justify-center text-[#3F4149] dark:text-[#C5C7D0] hover:text-[#111114] dark:hover:text-[#F4F3EF] border border-[#DFDCD3] dark:border-[#272730] rounded-md transition-colors shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {visitor ? (
            <button
              type="button"
              onClick={logoutVisitor}
              title={`${visitor.fullName} — ${t('signOut')}`}
              className="hidden sm:inline-flex h-9 px-2.5 items-center gap-1.5 text-xs text-[#555760] dark:text-[#A1A3AD] hover:text-[#111114] dark:hover:text-[#F4F3EF] border border-[#DFDCD3] dark:border-[#272730] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="max-w-[96px] truncate">{visitor.fullName.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              aria-label={t('signIn')}
              className="hidden sm:inline-flex h-9 px-2.5 items-center gap-1.5 text-xs text-[#555760] dark:text-[#A1A3AD] hover:text-[#111114] dark:hover:text-[#F4F3EF] border border-[#DFDCD3] dark:border-[#272730] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('signIn')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => openInquiryModal()}
            className="hidden sm:inline-flex h-9 px-4 items-center justify-center text-xs font-semibold tracking-wide rounded-md bg-[#111114] text-[#F8F7F4] hover:bg-[#26262D] dark:bg-[#D2B478] dark:text-[#0B0B0E] dark:hover:bg-[#DEC48D] transition-colors whitespace-nowrap shrink-0"
          >
            {t('startProject')}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t('close') : t('menu')}
            aria-expanded={mobileOpen}
            className="h-9 w-9 inline-flex items-center justify-center text-[#111114] dark:text-[#F4F3EF] border border-[#DFDCD3] dark:border-[#272730] rounded-md lg:hidden shrink-0"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Drawer Menu covering all public pages */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E2DFD7] dark:border-[#222229] bg-[#F8F7F4] dark:bg-[#0A0A0D] px-4 py-5 space-y-5">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
            {allPublicRoutes.map((route) => {
              const active = currentPath === route.path;
              return (
                <a
                  key={route.path}
                  href={route.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(route.path);
                  }}
                  className={`py-2 text-sm transition-colors ${
                    active
                      ? 'text-[#9C7838] dark:text-[#D2B478] font-semibold'
                      : 'text-[#3F4149] dark:text-[#B8BAC4]'
                  }`}
                >
                  {route.label}
                </a>
              );
            })}
          </div>
          <div className="pt-4 border-t border-[#E2DFD7] dark:border-[#222229] flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openInquiryModal();
              }}
              className="w-full h-11 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-sm font-semibold"
            >
              {t('startProject')}
            </button>
            {visitor ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  logoutVisitor();
                }}
                className="w-full h-10 rounded-md border border-[#DFDCD3] dark:border-[#272730] text-sm text-[#3F4149] dark:text-[#C5C7D0]"
              >
                {t('signOut')} ({visitor.fullName})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setAuthModalOpen(true);
                }}
                className="w-full h-10 rounded-md border border-[#DFDCD3] dark:border-[#272730] text-sm text-[#3F4149] dark:text-[#C5C7D0]"
              >
                {t('signIn')}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
