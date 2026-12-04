import React from 'react';
import { ArrowRight, ArrowUpRight, Mail, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ResilientImage } from '../components/ResilientImage';

export const HomePage: React.FC = () => {
  const { config, projects, services, creativeWorks, blogPosts, lang, t, navigate, openInquiryModal } = useApp();

  if (!config) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="h-72 rounded-xl bg-[#EAE7E0] dark:bg-[#121217] animate-pulse" />
      </div>
    );
  }

  const vis = config.homepage.visibleSections;
  const heroHeading = lang === 'hi' ? config.homepage.heroHeadingHi : config.homepage.heroHeadingEn;
  const heroDesc = lang === 'hi' ? config.homepage.heroDescriptionHi : config.homepage.heroDescriptionEn;
  const primaryCta = lang === 'hi' ? config.homepage.primaryCtaHi : config.homepage.primaryCtaEn;
  const secondaryCta = lang === 'hi' ? config.homepage.secondaryCtaHi : config.homepage.secondaryCtaEn;
  const profTitle = lang === 'hi' ? config.general.professionalTitleHi : config.general.professionalTitleEn;
  const secondaryTagline = lang === 'hi' ? config.general.secondaryTaglineHi : config.general.secondaryTaglineEn;

  const featuredProjects = (projects.filter((p) => p.featured).length > 0
    ? projects.filter((p) => p.featured)
    : projects
  ).slice(0, 3);

  const cleanWhatsapp = config.contact.whatsappNumber.replace(/[^\d]/g, '');
  const cleanPhone = config.contact.mobileNumber.replace(/[^\d+]/g, '');
  const hasAnyDirectChannel =
    (config.contact.publicWhatsappEnabled && cleanWhatsapp) ||
    (config.contact.publicCallEnabled && cleanPhone) ||
    (config.contact.publicEmailEnabled && config.contact.email);

  return (
    <div>
      {/* Optional Owner-Controlled Announcement Banner */}
      {config.homepage.bannerEnabled && (
        <div className="border-b border-[#E2DFD7] dark:border-[#222229] bg-[#F1EFE9] dark:bg-[#0E0E12]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 text-center text-xs text-[#3E4047] dark:text-[#C5C7D0]">
            {lang === 'hi' ? config.homepage.bannerTextHi : config.homepage.bannerTextEn}
          </div>
        </div>
      )}

      {/* Split Editorial Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium tracking-wide text-[#8A682D] dark:text-[#D2B478]">
              {config.general.brandName} · {profTitle}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-[#111114] dark:text-[#F4F3EF]">
              {heroHeading}
            </h1>
            <p className="text-base text-[#4D4F58] dark:text-[#A8AAB4] leading-relaxed max-w-xl">
              {heroDesc}
            </p>
            <p className="text-sm font-medium text-[#70727C] dark:text-[#8E909B]">
              {secondaryTagline}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => openInquiryModal()}
                className="h-12 px-6 inline-flex items-center gap-2 rounded-md bg-[#111114] text-[#F8F7F4] hover:bg-[#26262E] dark:bg-[#D2B478] dark:text-[#0B0B0E] dark:hover:bg-[#E0C691] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>{primaryCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/projects')}
                className="h-12 px-6 inline-flex items-center gap-2 rounded-md border border-[#D4D0C7] dark:border-[#2C2C35] text-sm font-medium text-[#111114] dark:text-[#F4F3EF] hover:border-[#9C7838] dark:hover:border-[#D2B478] transition-colors whitespace-nowrap"
              >
                <span>{secondaryCta}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] lg:min-h-[460px] rounded-xl overflow-hidden border border-[#E2DFD7] dark:border-[#23232B]">
              <ResilientImage
                src={config.homepage.heroBackgroundImage}
                alt={config.general.websiteNameEn}
                aspectClassName="h-full w-full min-h-[300px] lg:min-h-[460px]"
                priority
              />
            </div>
          </div>
        </div>

        {/* Full-Width Brand Pillar Row Below Hero Split */}
        <div className="mt-14 pt-8 border-t border-[#E2DFD7] dark:border-[#222229] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-[#6B6D76] dark:text-[#8B8D98]">{lang === 'hi' ? 'व्यक्तिगत ब्रांड' : 'Primary Brand'}</p>
            <p className="mt-1 font-display text-xl font-semibold text-[#111114] dark:text-[#F4F3EF]">{config.general.brandName}</p>
          </div>
          <div>
            <p className="text-xs text-[#6B6D76] dark:text-[#8B8D98]">{lang === 'hi' ? 'भूमिका' : 'Focus'}</p>
            <p className="mt-1 font-display text-xl font-semibold text-[#111114] dark:text-[#F4F3EF]">{profTitle}</p>
          </div>
          <div>
            <p className="text-xs text-[#6B6D76] dark:text-[#8B8D98]">{lang === 'hi' ? 'संबद्ध स्टूडियो' : 'Associated Studio'}</p>
            <button
              type="button"
              onClick={() => navigate('/studio')}
              className="mt-1 font-display text-xl font-semibold text-[#8A682D] dark:text-[#D2B478] hover:underline inline-flex items-center gap-1"
            >
              <span>{lang === 'hi' ? config.general.studioNameHi : config.general.studioName}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div>
            <p className="text-xs text-[#6B6D76] dark:text-[#8B8D98]">{lang === 'hi' ? 'परामर्श प्रक्रिया' : 'Engagement Model'}</p>
            <p className="mt-1 font-display text-xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
              {lang === 'hi' ? 'संरचित समीक्षा पहले' : 'Requirement-First Review'}
            </p>
          </div>
        </div>
      </section>

      {/* About Preview */}
      {vis.about && (
        <section className="border-t border-[#E2DFD7] dark:border-[#222229] bg-[#FFFFFF] dark:bg-[#0C0C10]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{t('homeAboutLabel')}</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                {t('aboutTitle')}
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-5">
              <p className="text-base text-[#3D3F47] dark:text-[#B4B6C0] leading-relaxed">
                {lang === 'hi' ? config.about.bioHi : config.about.bioEn}
              </p>
              <p className="text-sm text-[#5C5E68] dark:text-[#9496A1] leading-relaxed">
                {lang === 'hi' ? config.about.visionHi : config.about.visionEn}
              </p>
              <div className="pt-2 flex flex-wrap gap-6 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="inline-flex items-center gap-1.5 text-[#111114] dark:text-[#F4F3EF] hover:text-[#8A682D] dark:hover:text-[#D2B478] transition-colors"
                >
                  <span>{t('learnMoreAbout')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/journey')}
                  className="inline-flex items-center gap-1.5 text-[#555760] dark:text-[#A1A3AD] hover:text-[#111114] dark:hover:text-[#F4F3EF] transition-colors"
                >
                  <span>{t('navJourney')}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/skills')}
                  className="inline-flex items-center gap-1.5 text-[#555760] dark:text-[#A1A3AD] hover:text-[#111114] dark:hover:text-[#F4F3EF] transition-colors"
                >
                  <span>{t('navSkills')}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Projects */}
      {vis.projects && featuredProjects.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{t('homeProjectsLabel')}</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                {t('projectsTitle')}
              </h2>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <button
                type="button"
                onClick={() => navigate('/case-studies')}
                className="text-[#555760] dark:text-[#A1A3AD] hover:text-[#111114] dark:hover:text-[#F4F3EF]"
              >
                {t('viewCaseStudies')}
              </button>
              <button
                type="button"
                onClick={() => navigate('/projects')}
                className="inline-flex items-center gap-1.5 font-medium text-[#111114] dark:text-[#F4F3EF] hover:text-[#8A682D] dark:hover:text-[#D2B478]"
              >
                <span>{t('viewAllProjects')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredProjects.map((project) => (
              <article
                key={project.id}
                onClick={() => navigate(`/projects/${project.slug}`)}
                className="group cursor-pointer rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] overflow-hidden transition-colors hover:border-[#9C7838] dark:hover:border-[#D2B478]"
              >
                <ResilientImage
                  src={project.image_url}
                  alt={lang === 'hi' ? project.title_hi : project.title_en}
                  aspectClassName="aspect-[4/3]"
                />
                <div className="p-6 space-y-3">
                  <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">
                    {project.category}
                    {project.tech_stack.length > 0 ? ` · ${project.tech_stack.slice(0, 2).join(' / ')}` : ''}
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF] group-hover:text-[#8A682D] dark:group-hover:text-[#D2B478] transition-colors">
                    {lang === 'hi' ? project.title_hi : project.title_en}
                  </h3>
                  <p className="text-sm text-[#555760] dark:text-[#A1A3AD] leading-relaxed line-clamp-3">
                    {lang === 'hi' ? project.summary_hi : project.summary_en}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Services & Solutions */}
      {vis.services && services.length > 0 && (
        <section className="border-t border-[#E2DFD7] dark:border-[#222229] bg-[#FFFFFF] dark:bg-[#0C0C10]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{t('homeServicesLabel')}</p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                  {t('servicesTitle')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/services')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111114] dark:text-[#F4F3EF] hover:text-[#8A682D] dark:hover:text-[#D2B478]"
              >
                <span>{t('viewAllServices')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {services.slice(0, 4).map((service, idx) => (
                <div
                  key={service.id}
                  className="p-7 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#F8F7F4] dark:bg-[#0E0E13] flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <p className="font-mono-num text-xs text-[#8A682D] dark:text-[#D2B478]">
                      {String(idx + 1).padStart(2, '0')}.
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                      {lang === 'hi' ? service.title_hi : service.title_en}
                    </h3>
                    <p className="text-sm text-[#555760] dark:text-[#A1A3AD] leading-relaxed">
                      {lang === 'hi' ? service.summary_hi : service.summary_en}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openInquiryModal(lang === 'hi' ? service.title_hi : service.title_en)}
                    className="self-start inline-flex items-center gap-1.5 text-xs font-semibold text-[#111114] dark:text-[#D2B478] hover:underline"
                  >
                    <span>{t('startProject')}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Associated Studio: Bhopal Website Studio */}
      {vis.studio && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center rounded-2xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] overflow-hidden">
            <div className="lg:col-span-6 p-8 sm:p-12 space-y-5">
              <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{t('homeStudioLabel')}</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                {lang === 'hi' ? config.studio.headlineHi : config.studio.headlineEn}
              </h2>
              <p className="text-sm text-[#555760] dark:text-[#A1A3AD] leading-relaxed">
                {lang === 'hi' ? config.studio.descriptionHi : config.studio.descriptionEn}
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/studio')}
                  className="px-5 py-2.5 text-sm font-medium rounded-md border border-[#111114] dark:border-[#D2B478] text-[#111114] dark:text-[#D2B478] hover:bg-[#111114] hover:text-[#F8F7F4] dark:hover:bg-[#D2B478] dark:hover:text-[#0B0B0E] transition-colors"
                >
                  {t('exploreStudio')}
                </button>
              </div>
            </div>
            <div className="lg:col-span-6 h-full">
              <ResilientImage
                src={config.studio.heroImageUrl}
                alt={config.studio.headlineEn}
                aspectClassName="aspect-[16/11] lg:h-full"
              />
            </div>
          </div>
        </section>
      )}

      {/* Creative Preview & Insights */}
      {(vis.creative || vis.insights) && (
        <section className="border-t border-[#E2DFD7] dark:border-[#222229] bg-[#FFFFFF] dark:bg-[#0C0C10]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-20">
            {vis.creative && creativeWorks.length > 0 && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div>
                    <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{t('homeCreativeLabel')}</p>
                    <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                      {t('creativeTitle')}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/creative')}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111114] dark:text-[#F4F3EF] hover:text-[#8A682D] dark:hover:text-[#D2B478]"
                  >
                    <span>{t('viewAllCreative')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {creativeWorks.slice(0, 4).map((work) => (
                    <div
                      key={work.id}
                      onClick={() => navigate('/creative')}
                      className="group cursor-pointer rounded-xl overflow-hidden border border-[#E2DFD7] dark:border-[#23232B] bg-[#F8F7F4] dark:bg-[#0E0E13]"
                    >
                      <ResilientImage
                        src={work.image_url}
                        alt={lang === 'hi' ? work.title_hi : work.title_en}
                        aspectClassName="aspect-[4/3]"
                      />
                      <div className="p-4">
                        <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">{work.category}</p>
                        <h3 className="mt-1 font-display text-lg font-semibold text-[#111114] dark:text-[#F4F3EF] line-clamp-1">
                          {lang === 'hi' ? work.title_hi : work.title_en}
                        </h3>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {vis.insights && blogPosts.length > 0 && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div>
                    <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{t('homeInsightsLabel')}</p>
                    <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                      {t('insightsTitle')}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/insights')}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111114] dark:text-[#F4F3EF] hover:text-[#8A682D] dark:hover:text-[#D2B478]"
                  >
                    <span>{t('viewAllInsights')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {blogPosts.slice(0, 2).map((post) => (
                    <article
                      key={post.id}
                      onClick={() => navigate(`/insights/${post.slug}`)}
                      className="group cursor-pointer p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#F8F7F4] dark:bg-[#0E0E13] space-y-3 hover:border-[#9C7838] dark:hover:border-[#D2B478] transition-colors"
                    >
                      <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">
                        {post.category} · {new Date(post.published_at).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF] group-hover:text-[#8A682D] dark:group-hover:text-[#D2B478] transition-colors">
                        {lang === 'hi' ? post.title_hi : post.title_en}
                      </h3>
                      <p className="text-sm text-[#555760] dark:text-[#A1A3AD] leading-relaxed">
                        {lang === 'hi' ? post.excerpt_hi : post.excerpt_en}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Primary Project Inquiry CTA Band */}
      {vis.contact && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
          <div className="rounded-2xl border border-[#E2DFD7] dark:border-[#262630] bg-[#111114] dark:bg-[#111116] text-[#F4F3EF] p-8 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium text-[#D2B478]">
                {config.general.brandName} · {config.general.studioName}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F4F3EF]">
                {t('homeCtaTitle')}
              </h2>
              <p className="text-sm text-[#B8BAC4] leading-relaxed">{t('homeCtaBody')}</p>
            </div>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openInquiryModal()}
                className="h-12 px-6 inline-flex items-center justify-center gap-2 rounded-md bg-[#D2B478] text-[#0B0B0E] hover:bg-[#E1C791] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>{t('startProject')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {hasAnyDirectChannel && config.contact.publicWhatsappEnabled && cleanWhatsapp && (
                <a
                  href={`https://wa.me/${cleanWhatsapp.length === 10 ? `91${cleanWhatsapp}` : cleanWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-12 px-5 inline-flex items-center justify-center gap-2 rounded-md border border-[#34343F] text-sm text-[#F4F3EF] hover:border-[#D2B478] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#D2B478]" />
                  <span>{t('whatsappAction')}</span>
                </a>
              )}
              {hasAnyDirectChannel && config.contact.publicCallEnabled && cleanPhone && (
                <a
                  href={`tel:${cleanPhone}`}
                  className="h-12 px-5 inline-flex items-center justify-center gap-2 rounded-md border border-[#34343F] text-sm text-[#F4F3EF] hover:border-[#D2B478] transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-[#D2B478]" />
                  <span>{t('callAction')}</span>
                </a>
              )}
              {hasAnyDirectChannel && config.contact.publicEmailEnabled && config.contact.email && (
                <a
                  href={`mailto:${config.contact.email}`}
                  className="h-12 px-5 inline-flex items-center justify-center gap-2 rounded-md border border-[#34343F] text-sm text-[#F4F3EF] hover:border-[#D2B478] transition-colors whitespace-nowrap"
                >
                  <Mail className="w-4 h-4 text-[#D2B478]" />
                  <span>{t('emailAction')}</span>
                </a>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
