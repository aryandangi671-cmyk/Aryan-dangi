import React, { useMemo, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ResilientImage } from '../components/ResilientImage';
import type { CreativeWorkItem } from '../types';

export const ServicesPage: React.FC = () => {
  const { services, lang, t, openInquiryModal } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-14">
      <div className="space-y-4 max-w-2xl">
        <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{t('homeServicesLabel')}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
          {t('servicesTitle')}
        </h1>
        <p className="text-base text-[#555760] dark:text-[#A1A3AD]">{t('servicesSubtitle')}</p>
      </div>

      <div className="space-y-8">
        {services.map((service, idx) => {
          const title = lang === 'hi' ? service.title_hi : service.title_en;
          const summary = lang === 'hi' ? service.summary_hi : service.summary_en;
          const details = lang === 'hi' ? service.details_hi : service.details_en;
          const deliverables = lang === 'hi' ? service.deliverables_hi : service.deliverables_en;

          return (
            <section
              key={service.id}
              className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13]"
            >
              <div className="lg:col-span-5">
                <ResilientImage src={service.image_url} alt={title} aspectClassName="aspect-[4/3] lg:h-full" />
              </div>
              <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <p className="font-mono-num text-xs text-[#8A682D] dark:text-[#D2B478]">
                    {String(idx + 1).padStart(2, '0')}.
                  </p>
                  <h2 className="font-display text-3xl font-semibold text-[#111114] dark:text-[#F4F3EF]">{title}</h2>
                  <p className="text-sm sm:text-base text-[#3D3F47] dark:text-[#B4B6C0] leading-relaxed">{summary}</p>
                  <p className="text-sm text-[#555760] dark:text-[#9A9CA7] leading-relaxed">{details}</p>
                  {deliverables.length > 0 && (
                    <div className="pt-4 border-t border-[#EAE7E0] dark:border-[#1E1E26]">
                      <p className="text-xs font-semibold text-[#111114] dark:text-[#F4F3EF] mb-2">
                        {t('deliverablesLabel')}
                      </p>
                      <p className="text-xs sm:text-sm text-[#555760] dark:text-[#A1A3AD]">
                        {deliverables.join(' · ')}
                      </p>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => openInquiryModal(title)}
                  className="self-start h-11 px-5 inline-flex items-center gap-2 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
                >
                  <span>{t('startProject')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          );
        })}
      </div>

      <p className="text-xs text-[#6B6D76] dark:text-[#8E909B] pt-4 border-t border-[#E2DFD7] dark:border-[#222229]">
        {t('quotationDisclaimer')}
      </p>
    </div>
  );
};

export const StudioPage: React.FC = () => {
  const { config, lang, t, openInquiryModal, navigate } = useApp();
  if (!config) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{t('studioBadge')}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
            {lang === 'hi' ? config.studio.headlineHi : config.studio.headlineEn}
          </h1>
          <p className="text-base text-[#4D4F58] dark:text-[#A8AAB4] leading-relaxed">
            {lang === 'hi' ? config.studio.descriptionHi : config.studio.descriptionEn}
          </p>
          <div className="pt-2 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => openInquiryModal('Bhopal Website Studio Inquiry')}
              className="h-11 px-6 inline-flex items-center gap-2 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-sm font-semibold"
            >
              <span>{t('startProject')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="h-11 px-5 rounded-md border border-[#D4D0C7] dark:border-[#2C2C35] text-sm text-[#111114] dark:text-[#F4F3EF]"
            >
              {t('navServices')}
            </button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden border border-[#E2DFD7] dark:border-[#23232B]">
            <ResilientImage
              src={config.studio.heroImageUrl}
              alt={config.studio.headlineEn}
              aspectClassName="aspect-[16/10]"
              priority
            />
          </div>
        </div>
      </div>

      <div className="pt-12 border-t border-[#E2DFD7] dark:border-[#222229] space-y-8">
        <h2 className="font-display text-3xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
          {t('studioPillarsHeading')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {config.studio.pillars.map((pillar, idx) => (
            <div
              key={idx}
              className="p-7 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-3"
            >
              <p className="font-mono-num text-xs text-[#8A682D] dark:text-[#D2B478]">
                {String(idx + 1).padStart(2, '0')}.
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                {lang === 'hi' ? pillar.titleHi : pillar.titleEn}
              </h3>
              <p className="text-sm text-[#555760] dark:text-[#A1A3AD] leading-relaxed">
                {lang === 'hi' ? pillar.bodyHi : pillar.bodyEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const CreativePage: React.FC = () => {
  const { creativeWorks, lang, t } = useApp();
  const [filter, setFilter] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<CreativeWorkItem | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    creativeWorks.forEach((w) => {
      if (w.category) set.add(w.category);
    });
    return Array.from(set);
  }, [creativeWorks]);

  const filtered = useMemo(() => {
    if (filter === 'All') return creativeWorks;
    return creativeWorks.filter((w) => w.category === filter);
  }, [creativeWorks, filter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{t('homeCreativeLabel')}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
            {t('creativeTitle')}
          </h1>
          <p className="text-base text-[#555760] dark:text-[#A1A3AD]">{t('creativeSubtitle')}</p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#ECEAE4] dark:bg-[#131318] border border-[#E2DFD7] dark:border-[#23232B] self-start">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filter === cat
                  ? 'bg-[#FFFFFF] dark:bg-[#22222B] text-[#111114] dark:text-[#F4F3EF] shadow-xs'
                  : 'text-[#555760] dark:text-[#9A9CA7] hover:text-[#111114] dark:hover:text-[#F4F3EF]'
              }`}
            >
              {cat === 'All' ? t('allCategories') : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filtered.map((work) => (
          <figure
            key={work.id}
            onClick={() => setLightboxItem(work)}
            className="group cursor-pointer rounded-xl overflow-hidden border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13]"
          >
            <ResilientImage
              src={work.image_url}
              alt={lang === 'hi' ? work.title_hi : work.title_en}
              aspectClassName="aspect-[16/10]"
            />
            <figcaption className="p-6 space-y-2">
              <p className="text-xs text-[#8A682D] dark:text-[#D2B478]">{work.category}</p>
              <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                {lang === 'hi' ? work.title_hi : work.title_en}
              </h2>
              <p className="text-sm text-[#555760] dark:text-[#A1A3AD] leading-relaxed">
                {lang === 'hi' ? work.description_hi : work.description_en}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Fullscreen Lightbox Viewer */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full rounded-xl overflow-hidden border border-[#2B2B34] bg-[#0D0D11] text-[#F4F3EF]"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#22222A]">
              <div>
                <p className="text-xs text-[#D2B478]">{lightboxItem.category}</p>
                <h3 className="font-display text-xl font-semibold">
                  {lang === 'hi' ? lightboxItem.title_hi : lightboxItem.title_en}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label={t('close')}
                className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-[#2D2D37] text-[#F4F3EF] hover:border-[#D2B478]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-hidden bg-black">
              <img
                src={lightboxItem.image_url}
                alt={lang === 'hi' ? lightboxItem.title_hi : lightboxItem.title_en}
                className="w-full max-h-[70vh] object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <p className="px-6 py-4 text-sm text-[#B4B6C0]">
              {lang === 'hi' ? lightboxItem.description_hi : lightboxItem.description_en}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
