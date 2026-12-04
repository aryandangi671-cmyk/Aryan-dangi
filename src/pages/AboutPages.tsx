import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ResilientImage } from '../components/ResilientImage';

export const AboutPage: React.FC = () => {
  const { config, lang, t, navigate, openInquiryModal } = useApp();
  if (!config) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5">
          {config.about.profileImageUrl ? (
            <div className="rounded-2xl overflow-hidden border border-[#E2DFD7] dark:border-[#23232B]">
              <ResilientImage
                src={config.about.profileImageUrl}
                alt={config.about.fullName}
                aspectClassName="aspect-[4/5]"
                priority
              />
            </div>
          ) : (
            <div className="aspect-[4/5] rounded-2xl border border-[#E2DFD7] dark:border-[#23232B] bg-gradient-to-br from-[#F2EFE8] to-[#E6E1D5] dark:from-[#121218] dark:to-[#0C0C10] flex flex-col items-center justify-center p-10 text-center">
              <div className="w-24 h-24 rounded-full border border-[#9C7838]/50 dark:border-[#D2B478]/50 flex items-center justify-center font-display text-4xl font-semibold text-[#8A682D] dark:text-[#D2B478]">
                AD
              </div>
              <p className="mt-6 font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                {config.about.fullName}
              </p>
              <p className="mt-1 text-xs text-[#6B6D76] dark:text-[#8E909B]">
                {lang === 'hi' ? config.about.roleHi : config.about.roleEn}
              </p>
              <p className="mt-6 text-xs text-[#7A7C86] dark:text-[#7E808A] max-w-xs leading-relaxed">
                {t('aboutPortraitNote')}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-6">
          <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">
            {lang === 'hi' ? config.about.roleHi : config.about.roleEn} ·{' '}
            {lang === 'hi' ? config.about.locationHi : config.about.locationEn}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
            {t('aboutTitle')}
          </h1>
          <p className="text-base text-[#3D3F47] dark:text-[#B4B6C0] leading-relaxed whitespace-pre-line">
            {lang === 'hi' ? config.about.bioHi : config.about.bioEn}
          </p>

          <div className="pt-6 border-t border-[#E2DFD7] dark:border-[#222229] space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
              {t('aboutVisionTitle')}
            </h2>
            <p className="text-base text-[#4D4F58] dark:text-[#A6A8B2] leading-relaxed">
              {lang === 'hi' ? config.about.visionHi : config.about.visionEn}
            </p>
          </div>

          <div className="pt-4 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => openInquiryModal()}
              className="h-11 px-6 inline-flex items-center gap-2 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-sm font-semibold"
            >
              <span>{t('startProject')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/journey')}
              className="h-11 px-5 rounded-md border border-[#D4D0C7] dark:border-[#2C2C35] text-sm text-[#111114] dark:text-[#F4F3EF]"
            >
              {t('navJourney')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/skills')}
              className="h-11 px-5 rounded-md border border-[#D4D0C7] dark:border-[#2C2C35] text-sm text-[#111114] dark:text-[#F4F3EF]"
            >
              {t('navSkills')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const JourneyPage: React.FC = () => {
  const { config, lang, t, openInquiryModal } = useApp();
  if (!config) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-14">
      <div className="space-y-4">
        <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{config.general.brandName}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
          {t('journeyTitle')}
        </h1>
        <p className="text-base text-[#555760] dark:text-[#A1A3AD] max-w-2xl">{t('journeySubtitle')}</p>
      </div>

      <div className="divide-y divide-[#E2DFD7] dark:divide-[#222229] border-t border-b border-[#E2DFD7] dark:border-[#222229]">
        {config.about.journey.map((item, idx) => (
          <div key={item.id || idx} className="py-10 grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-4">
              <p className="font-mono-num text-xs text-[#8A682D] dark:text-[#D2B478]">
                {lang === 'hi' ? item.periodHi : item.periodEn}
              </p>
            </div>
            <div className="md:col-span-8 space-y-3">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                {lang === 'hi' ? item.titleHi : item.titleEn}
              </h2>
              <p className="text-sm sm:text-base text-[#4D4F58] dark:text-[#A6A8B2] leading-relaxed">
                {lang === 'hi' ? item.descriptionHi : item.descriptionEn}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">{t('editableTemplateNote')}</p>
        <button
          type="button"
          onClick={() => openInquiryModal()}
          className="h-11 px-6 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-sm font-semibold self-start"
        >
          {t('startProject')}
        </button>
      </div>
    </div>
  );
};

export const SkillsPage: React.FC = () => {
  const { config, lang, t, openInquiryModal } = useApp();
  if (!config) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-14">
      <div className="space-y-4 max-w-2xl">
        <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{config.general.brandName}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
          {t('skillsTitle')}
        </h1>
        <p className="text-base text-[#555760] dark:text-[#A1A3AD]">{t('skillsSubtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {config.about.skills.map((group, idx) => (
          <div
            key={group.id || idx}
            className="p-8 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-5"
          >
            <div className="flex items-baseline justify-between gap-4 border-b border-[#EAE7E0] dark:border-[#1E1E26] pb-4">
              <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                {lang === 'hi' ? group.categoryHi : group.categoryEn}
              </h2>
              <span className="font-mono-num text-xs text-[#8A682D] dark:text-[#D2B478]">
                {String(idx + 1).padStart(2, '0')}
              </span>
            </div>
            <ul className="space-y-2.5 text-sm text-[#3F4149] dark:text-[#B4B6C0]">
              {(lang === 'hi' ? group.itemsHi : group.itemsEn).map((skill, sIdx) => (
                <li key={sIdx} className="flex items-center gap-3">
                  <span className="w-1.5 h-px bg-[#9C7838] dark:bg-[#D2B478] shrink-0" aria-hidden="true" />
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="pt-4">
        <button
          type="button"
          onClick={() => openInquiryModal()}
          className="h-11 px-6 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-sm font-semibold"
        >
          {t('startProject')}
        </button>
      </div>
    </div>
  );
};
