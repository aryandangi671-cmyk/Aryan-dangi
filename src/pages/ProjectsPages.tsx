import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ResilientImage } from '../components/ResilientImage';

export const ProjectsPage: React.FC = () => {
  const { projects, lang, t, navigate, openInquiryModal } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{t('homeProjectsLabel')}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
            {t('projectsTitle')}
          </h1>
          <p className="text-base text-[#555760] dark:text-[#A1A3AD]">{t('projectsSubtitle')}</p>
        </div>

        {/* Interactive Category Filter Control */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#ECEAE4] dark:bg-[#131318] border border-[#E2DFD7] dark:border-[#23232B] self-start">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#FFFFFF] dark:bg-[#22222B] text-[#111114] dark:text-[#F4F3EF] shadow-xs'
                  : 'text-[#555760] dark:text-[#9A9CA7] hover:text-[#111114] dark:hover:text-[#F4F3EF]'
              }`}
            >
              {cat === 'All' ? t('allCategories') : cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center rounded-xl border border-[#E2DFD7] dark:border-[#23232B]">
          <p className="text-sm text-[#555760] dark:text-[#A1A3AD]">{t('noItemsYet')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((project) => (
            <article
              key={project.id}
              onClick={() => navigate(`/projects/${project.slug}`)}
              className="group cursor-pointer rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] overflow-hidden flex flex-col hover:border-[#9C7838] dark:hover:border-[#D2B478] transition-colors"
            >
              <ResilientImage
                src={project.image_url}
                alt={lang === 'hi' ? project.title_hi : project.title_en}
                aspectClassName="aspect-[4/3]"
              />
              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">
                    {project.category}
                    {project.tech_stack.length > 0 ? ` · ${project.tech_stack.slice(0, 3).join(' / ')}` : ''}
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF] group-hover:text-[#8A682D] dark:group-hover:text-[#D2B478] transition-colors">
                    {lang === 'hi' ? project.title_hi : project.title_en}
                  </h2>
                  <p className="text-sm text-[#555760] dark:text-[#A1A3AD] leading-relaxed">
                    {lang === 'hi' ? project.summary_hi : project.summary_en}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111114] dark:text-[#D2B478]">
                  <span>{t('viewDetails')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="pt-6 border-t border-[#E2DFD7] dark:border-[#222229] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

export const ProjectDetailsPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { projects, lang, t, navigate, openInquiryModal } = useApp();
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-5">
        <h1 className="font-display text-3xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
          {lang === 'hi' ? 'प्रोजेक्ट नहीं मिला' : 'Project Not Found'}
        </h1>
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="px-5 py-2.5 rounded-md border border-[#D4D0C7] dark:border-[#2C2C35] text-sm text-[#111114] dark:text-[#F4F3EF]"
        >
          {t('backToProjects')}
        </button>
      </div>
    );
  }

  const title = lang === 'hi' ? project.title_hi : project.title_en;
  const summary = lang === 'hi' ? project.summary_hi : project.summary_en;
  const description = lang === 'hi' ? project.description_hi : project.description_en;
  const challenge = lang === 'hi' ? project.challenge_hi : project.challenge_en;
  const solution = lang === 'hi' ? project.solution_hi : project.solution_en;

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <button
        type="button"
        onClick={() => navigate('/projects')}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#555760] dark:text-[#A1A3AD] hover:text-[#111114] dark:hover:text-[#F4F3EF]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{t('backToProjects')}</span>
      </button>

      <header className="space-y-4">
        <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">
          {project.category}
          {project.is_case_study ? ` · ${t('navCaseStudies')}` : ''}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
          {title}
        </h1>
        <p className="text-base sm:text-lg text-[#4D4F58] dark:text-[#A8AAB4] leading-relaxed max-w-3xl">
          {summary}
        </p>
      </header>

      <div className="rounded-2xl overflow-hidden border border-[#E2DFD7] dark:border-[#23232B]">
        <ResilientImage src={project.image_url} alt={title} aspectClassName="aspect-[16/9]" priority />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-4">
        <div className="lg:col-span-8 space-y-8">
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
              {lang === 'hi' ? 'विवरण' : 'Overview'}
            </h2>
            <p className="text-base text-[#3D3F47] dark:text-[#B4B6C0] leading-relaxed whitespace-pre-line">
              {description}
            </p>
          </div>

          {challenge && (
            <div className="pt-6 border-t border-[#E2DFD7] dark:border-[#222229] space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                {t('challengeHeading')}
              </h2>
              <p className="text-base text-[#3D3F47] dark:text-[#B4B6C0] leading-relaxed whitespace-pre-line">
                {challenge}
              </p>
            </div>
          )}

          {solution && (
            <div className="pt-6 border-t border-[#E2DFD7] dark:border-[#222229] space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                {t('solutionHeading')}
              </h2>
              <p className="text-base text-[#3D3F47] dark:text-[#B4B6C0] leading-relaxed whitespace-pre-line">
                {solution}
              </p>
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-5">
            <div>
              <h3 className="font-sans text-xs font-semibold text-[#6B6D76] dark:text-[#8E909B]">
                {t('techStackHeading')}
              </h3>
              <p className="mt-2 text-sm text-[#111114] dark:text-[#F4F3EF] leading-relaxed">
                {project.tech_stack.length > 0 ? project.tech_stack.join(' · ') : '—'}
              </p>
            </div>

            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-md border border-[#D4D0C7] dark:border-[#2C2C35] text-xs font-semibold text-[#111114] dark:text-[#F4F3EF] hover:border-[#9C7838] dark:hover:border-[#D2B478]"
              >
                <span>{t('visitLive')}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            <button
              type="button"
              onClick={() => openInquiryModal(title)}
              className="w-full h-11 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
            >
              {t('inquireSimilar')}
            </button>
          </div>
        </aside>
      </div>

      {project.gallery_urls.length > 1 && (
        <div className="pt-8 border-t border-[#E2DFD7] dark:border-[#222229] grid grid-cols-1 sm:grid-cols-2 gap-6">
          {project.gallery_urls.map((img, i) => (
            <div key={i} className="rounded-xl overflow-hidden border border-[#E2DFD7] dark:border-[#23232B]">
              <ResilientImage src={img} alt={`${title} ${i + 1}`} aspectClassName="aspect-[4/3]" />
            </div>
          ))}
        </div>
      )}
    </article>
  );
};

export const CaseStudiesPage: React.FC = () => {
  const { projects, lang, t, navigate, openInquiryModal } = useApp();
  const caseStudies = projects.filter((p) => p.is_case_study);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-14">
      <div className="space-y-4 max-w-2xl">
        <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{t('navCaseStudies')}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
          {t('caseStudiesTitle')}
        </h1>
        <p className="text-base text-[#555760] dark:text-[#A1A3AD]">{t('caseStudiesSubtitle')}</p>
      </div>

      {caseStudies.length === 0 ? (
        <div className="py-16 text-center rounded-xl border border-[#E2DFD7] dark:border-[#23232B]">
          <p className="text-sm text-[#555760] dark:text-[#A1A3AD]">{t('noItemsYet')}</p>
        </div>
      ) : (
        <div className="space-y-10">
          {caseStudies.map((study, idx) => (
            <article
              key={study.id}
              className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13]"
            >
              <div className="lg:col-span-5">
                <ResilientImage
                  src={study.image_url}
                  alt={lang === 'hi' ? study.title_hi : study.title_en}
                  aspectClassName="aspect-[4/3] lg:h-full"
                />
              </div>
              <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <p className="font-mono-num text-xs text-[#8A682D] dark:text-[#D2B478]">
                    {String(idx + 1).padStart(2, '0')} · {study.category}
                  </p>
                  <h2 className="font-display text-3xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
                    {lang === 'hi' ? study.title_hi : study.title_en}
                  </h2>
                  <p className="text-sm text-[#4D4F58] dark:text-[#A8AAB4] leading-relaxed">
                    {lang === 'hi' ? study.summary_hi : study.summary_en}
                  </p>
                  {(lang === 'hi' ? study.challenge_hi : study.challenge_en) && (
                    <div className="pt-3 border-t border-[#EAE7E0] dark:border-[#1E1E26] text-xs text-[#555760] dark:text-[#9A9CA7] space-y-1">
                      <span className="font-semibold text-[#111114] dark:text-[#E7E5DE]">{t('challengeHeading')}: </span>
                      <span>{lang === 'hi' ? study.challenge_hi : study.challenge_en}</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={() => navigate(`/projects/${study.slug}`)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111114] dark:text-[#D2B478] hover:underline"
                  >
                    <span>{t('viewDetails')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openInquiryModal(lang === 'hi' ? study.title_hi : study.title_en)}
                    className="text-sm text-[#555760] dark:text-[#A1A3AD] hover:text-[#111114] dark:hover:text-[#F4F3EF]"
                  >
                    {t('inquireSimilar')}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
