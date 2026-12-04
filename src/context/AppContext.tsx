import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setVisitorBearerToken } from '../lib/api';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  BlogPostItem,
  CreativeWorkItem,
  Language,
  ProjectItem,
  ServiceItem,
  SiteConfig,
  ThemeMode,
  VisitorUser,
} from '../types';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface AppContextValue {
  currentPath: string;
  navigate: (path: string) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  config: SiteConfig | null;
  projects: ProjectItem[];
  services: ServiceItem[];
  creativeWorks: CreativeWorkItem[];
  blogPosts: BlogPostItem[];
  loadingPublic: boolean;
  refreshPublicData: () => Promise<void>;
  visitor: VisitorUser | null;
  authChecked: boolean;
  setVisitor: (v: VisitorUser | null) => void;
  logoutVisitor: () => Promise<void>;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  inquiryModalOpen: boolean;
  openInquiryModal: (prefillType?: string) => void;
  closeInquiryModal: () => void;
  inquiryPrefillType: string;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], text: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('ad_lang');
    return saved === 'hi' ? 'hi' : 'en';
  });
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('ad_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [creativeWorks, setCreativeWorks] = useState<CreativeWorkItem[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPostItem[]>([]);
  const [loadingPublic, setLoadingPublic] = useState(true);

  const [visitor, setVisitor] = useState<VisitorUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [inquiryPrefillType, setInquiryPrefillType] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: ToastMessage['type'], text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const t = useCallback(
    (key: string) => {
      return TRANSLATIONS[lang][key] || TRANSLATIONS.en[key] || key;
    },
    [lang]
  );

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    localStorage.setItem('ad_lang', next);
    document.documentElement.lang = next;
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    localStorage.setItem('ad_theme', mode);
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.lang = lang;
  }, [theme, lang]);

  // Apply dynamic accent color from owner appearance settings
  useEffect(() => {
    if (config?.appearance?.accentColor) {
      document.documentElement.style.setProperty('--ad-accent', config.appearance.accentColor);
    }
  }, [config?.appearance?.accentColor]);

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshPublicData = useCallback(async () => {
    try {
      const data = await apiRequest<{
        config: SiteConfig;
        projects: ProjectItem[];
        services: ServiceItem[];
        creativeWorks: CreativeWorkItem[];
        blogPosts: BlogPostItem[];
      }>('/api/public/bootstrap');
      setConfig(data.config);
      setProjects(data.projects);
      setServices(data.services);
      setCreativeWorks(data.creativeWorks);
      setBlogPosts(data.blogPosts);

      if (!localStorage.getItem('ad_theme') && data.config.appearance?.defaultTheme) {
        setTheme(data.config.appearance.defaultTheme);
      }
      if (!localStorage.getItem('ad_lang') && data.config.general?.defaultLanguage) {
        setLang(data.config.general.defaultLanguage);
      }
    } catch (err) {
      console.error('Failed to load site data:', err);
    } finally {
      setLoadingPublic(false);
    }
  }, [setLang, setTheme]);

  const checkVisitorAuth = useCallback(async () => {
    try {
      const data = await apiRequest<{ authenticated: boolean; visitor: VisitorUser | null }>('/api/auth/me', {
        authScope: 'visitor',
      });
      if (data.authenticated && data.visitor) {
        setVisitor(data.visitor);
      } else {
        setVisitor(null);
      }
    } catch {
      setVisitor(null);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
    checkVisitorAuth();
  }, [refreshPublicData, checkVisitorAuth]);

  // Track page views (excluding private owner route) & update SEO tags dynamically
  useEffect(() => {
    if (!currentPath.startsWith('/owner-vault')) {
      apiRequest('/api/public/track-view', { method: 'POST', body: { path: currentPath } }).catch(() => {});
    }

    const isOwnerRoute = currentPath.startsWith('/owner-vault');
    const robotsMeta =
      (document.querySelector('meta[name="robots"]') as HTMLMetaElement | null) ||
      (() => {
        const m = document.createElement('meta');
        m.name = 'robots';
        document.head.appendChild(m);
        return m;
      })();

    if (isOwnerRoute) {
      robotsMeta.content = 'noindex, nofollow';
      document.title = 'Private Access — Owner Console';
      return;
    }

    robotsMeta.content = config?.seo?.robotsAllowIndexing === false ? 'noindex, nofollow' : 'index, follow';

    const routeKeyMap: Record<string, string> = {
      '/': 'home',
      '/about': 'about',
      '/journey': 'journey',
      '/skills': 'skills',
      '/projects': 'projects',
      '/services': 'services',
      '/studio': 'studio',
      '/creative': 'creative',
      '/case-studies': 'caseStudies',
      '/insights': 'insights',
      '/contact': 'contact',
      '/privacy-policy': 'privacy',
      '/terms-and-conditions': 'terms',
    };

    const metaKey = routeKeyMap[currentPath];
    const pageMeta = metaKey ? config?.seo?.pageMeta?.[metaKey] : undefined;
    const title = pageMeta?.title || config?.seo?.siteTitle || 'Aryan Dangi — Official Digital Portfolio';
    const description =
      pageMeta?.description ||
      config?.seo?.metaDescription ||
      'Official digital portfolio of Aryan Dangi, Founder in AI & Digital Technology, with associated studio Bhopal Website Studio.';

    document.title = title;

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, value: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = value;
    };

    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    if (config?.seo?.ogImage) {
      setMeta('meta[property="og:image"]', 'property', 'og:image', config.seo.ogImage);
    }

    const base = (config?.seo?.canonicalBaseUrl || window.location.origin).replace(/\/+$/, '');
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${base}${currentPath}`;

    if (config?.seo?.googleSiteVerification) {
      setMeta(
        'meta[name="google-site-verification"]',
        'name',
        'google-site-verification',
        config.seo.googleSiteVerification
      );
    }
  }, [currentPath, config]);

  const logoutVisitor = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST', authScope: 'visitor' });
    } catch {
      // ignore
    }
    setVisitorBearerToken('');
    setVisitor(null);
    pushToast('info', t('logoutSuccessToast'));
  }, [pushToast, t]);

  const openInquiryModal = useCallback((prefillType = '') => {
    setInquiryPrefillType(prefillType);
    setInquiryModalOpen(true);
  }, []);

  const closeInquiryModal = useCallback(() => {
    setInquiryModalOpen(false);
    setInquiryPrefillType('');
  }, []);

  return (
    <AppContext.Provider
      value={{
        currentPath,
        navigate,
        lang,
        setLang,
        t,
        theme,
        toggleTheme,
        setTheme,
        config,
        projects,
        services,
        creativeWorks,
        blogPosts,
        loadingPublic,
        refreshPublicData,
        visitor,
        authChecked,
        setVisitor,
        logoutVisitor,
        authModalOpen,
        setAuthModalOpen,
        inquiryModalOpen,
        openInquiryModal,
        closeInquiryModal,
        inquiryPrefillType,
        toasts,
        pushToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
