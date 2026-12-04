export type Language = 'en' | 'hi';
export type ThemeMode = 'dark' | 'light';

export interface JourneyMilestone {
  id: string;
  periodEn: string;
  periodHi: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
}

export interface SkillGroup {
  id: string;
  categoryEn: string;
  categoryHi: string;
  itemsEn: string[];
  itemsHi: string[];
}

export interface StudioPillar {
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
}

export interface NavLinkConfig {
  id: string;
  path: string;
  labelEn: string;
  labelHi: string;
  visible: boolean;
}

export interface PageMetaEntry {
  title: string;
  description: string;
}

export interface SiteConfig {
  general: {
    brandName: string;
    websiteNameEn: string;
    websiteNameHi: string;
    professionalTitleEn: string;
    professionalTitleHi: string;
    studioName: string;
    studioNameHi: string;
    primaryTaglineEn: string;
    primaryTaglineHi: string;
    secondaryTaglineEn: string;
    secondaryTaglineHi: string;
    defaultLanguage: Language;
    footerNoteEn: string;
    footerNoteHi: string;
  };
  appearance: {
    defaultTheme: ThemeMode;
    accentColor: string;
    logoText: string;
    logoImageUrl: string;
    headingFont: string;
    bodyFont: string;
  };
  homepage: {
    heroHeadingEn: string;
    heroHeadingHi: string;
    heroDescriptionEn: string;
    heroDescriptionHi: string;
    primaryCtaEn: string;
    primaryCtaHi: string;
    secondaryCtaEn: string;
    secondaryCtaHi: string;
    heroBackgroundImage: string;
    bannerEnabled: boolean;
    bannerTextEn: string;
    bannerTextHi: string;
    visibleSections: {
      about: boolean;
      services: boolean;
      projects: boolean;
      studio: boolean;
      creative: boolean;
      insights: boolean;
      contact: boolean;
    };
  };
  about: {
    fullName: string;
    roleEn: string;
    roleHi: string;
    locationEn: string;
    locationHi: string;
    profileImageUrl: string;
    bioEn: string;
    bioHi: string;
    visionEn: string;
    visionHi: string;
    journey: JourneyMilestone[];
    skills: SkillGroup[];
  };
  studio: {
    headlineEn: string;
    headlineHi: string;
    subtitleEn: string;
    subtitleHi: string;
    descriptionEn: string;
    descriptionHi: string;
    heroImageUrl: string;
    pillars: StudioPillar[];
  };
  contact: {
    whatsappNumber: string;
    mobileNumber: string;
    email: string;
    publicWhatsappEnabled: boolean;
    publicCallEnabled: boolean;
    publicEmailEnabled: boolean;
    locationEn: string;
    locationHi: string;
    socialLinks: Array<{ label: string; url: string }>;
  };
  seo: {
    siteTitle: string;
    metaDescription: string;
    ogImage: string;
    canonicalBaseUrl: string;
    googleSiteVerification: string;
    sitemapEnabled: boolean;
    robotsAllowIndexing: boolean;
    pageMeta: Record<string, PageMetaEntry>;
  };
  navigation: {
    primaryLinks: NavLinkConfig[];
  };
}

export interface ProjectItem {
  id: number;
  slug: string;
  title_en: string;
  title_hi: string;
  category: string;
  summary_en: string;
  summary_hi: string;
  description_en: string;
  description_hi: string;
  challenge_en: string;
  challenge_hi: string;
  solution_en: string;
  solution_hi: string;
  tech_stack: string[];
  image_url: string;
  gallery_urls: string[];
  live_url: string;
  featured: boolean;
  published: boolean;
  is_case_study: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ServiceItem {
  id: number;
  title_en: string;
  title_hi: string;
  summary_en: string;
  summary_hi: string;
  details_en: string;
  details_hi: string;
  deliverables_en: string[];
  deliverables_hi: string[];
  image_url: string;
  icon: string;
  published: boolean;
  sort_order: number;
}

export interface CreativeWorkItem {
  id: number;
  title_en: string;
  title_hi: string;
  category: string;
  description_en: string;
  description_hi: string;
  image_url: string;
  published: boolean;
  sort_order: number;
  created_at: string;
}

export interface BlogPostItem {
  id: number;
  slug: string;
  title_en: string;
  title_hi: string;
  excerpt_en: string;
  excerpt_hi: string;
  content_en: string;
  content_hi: string;
  category: string;
  image_url: string;
  seo_title: string;
  seo_description: string;
  published: boolean;
  published_at: string;
  updated_at: string;
}

export interface VisitorUser {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  emailVerified: boolean;
  languagePref: Language;
  createdAt: string;
}

export interface InquiryItem {
  id: number;
  reference_id: string;
  full_name: string;
  mobile_number: string;
  whatsapp_number: string;
  email: string;
  project_name: string;
  business_name: string;
  industry: string;
  website_type: string;
  main_purpose: string;
  detailed_description: string;
  tech_requirements: string[];
  custom_features: string;
  preferred_language: string;
  estimated_budget: string;
  expected_timeline: string;
  additional_requirements: string;
  status: string;
  contact_status: string;
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

export interface OwnerProfile {
  username: string;
  email: string;
  totpEnabled: boolean;
}
