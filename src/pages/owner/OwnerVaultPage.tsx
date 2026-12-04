import React, { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  FileText,
  FolderKanban,
  Globe,
  Image,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Moon,
  Palette,
  Phone,
  Search,
  Settings,
  Shield,
  Sun,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiRequest, setOwnerBearerToken, type ApiError } from '../../lib/api';
import { ConfigEditorsModule, OverviewModule, type OverviewData } from './OwnerContentModules';
import {
  BlogManagerModule,
  CreativeManagerModule,
  ProjectsManagerModule,
  ServicesManagerModule,
} from './OwnerCrudModules';
import {
  InquiriesManagerModule,
  SecurityManagerModule,
  VisitorsManagerModule,
} from './OwnerOperationsModules';
import type { OwnerProfile, SiteConfig } from '../../types';

type OwnerModuleId =
  | 'overview'
  | 'homepage'
  | 'about'
  | 'projects'
  | 'services'
  | 'creative'
  | 'blog'
  | 'inquiries'
  | 'visitors'
  | 'contact'
  | 'appearance'
  | 'seo'
  | 'settings'
  | 'security';

export const OwnerVaultPage: React.FC = () => {
  const { lang, setLang, t, theme, toggleTheme, navigate, refreshPublicData, pushToast } = useApp();

  const [checking, setChecking] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [locked, setLocked] = useState(false);
  const [owner, setOwner] = useState<OwnerProfile | null>(null);

  // Auth form fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [totpPrompted, setTotpPrompted] = useState(false);
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Active dashboard state
  const [activeModule, setActiveModule] = useState<OwnerModuleId>('overview');
  const [overviewData, setOverviewData] = useState<OverviewData | null>(null);
  const [ownerConfig, setOwnerConfig] = useState<SiteConfig | null>(null);

  const loadProtectedData = useCallback(async () => {
    try {
      const [ov, cfg] = await Promise.all([
        apiRequest<OverviewData>('/api/owner/overview', { authScope: 'owner' }),
        apiRequest<{ config: SiteConfig }>('/api/owner/config', { authScope: 'owner' }),
      ]);
      setOverviewData(ov);
      setOwnerConfig(cfg.config);
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.status === 423) {
        setLocked(true);
      } else if (apiErr.status === 401) {
        setAuthenticated(false);
      }
    }
  }, []);

  // On fresh dashboard mount, verify status; if an existing cookie session is present, enforce password re-authentication lock!
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const status = await apiRequest<{
          setupRequired: boolean;
          authenticated: boolean;
          locked: boolean;
          owner: OwnerProfile | null;
        }>('/api/owner/status', { authScope: 'owner' });

        if (!active) return;
        setSetupRequired(status.setupRequired);
        setOwner(status.owner);

        if (status.authenticated) {
          setAuthenticated(true);
          // Reopening dashboard always requires password re-authentication
          if (!status.locked) {
            await apiRequest('/api/owner/lock', { method: 'POST', authScope: 'owner' }).catch(() => {});
          }
          setLocked(true);
        } else {
          setAuthenticated(false);
          setLocked(false);
        }
      } catch {
        // ignore
      } finally {
        if (active) setChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (authenticated && !locked) {
      loadProtectedData();
    }
  }, [authenticated, locked, loadProtectedData]);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ ok: boolean; token: string; owner: OwnerProfile }>('/api/owner/setup', {
        method: 'POST',
        body: { username, email, password },
      });
      if (res.token) setOwnerBearerToken(res.token);
      setOwner(res.owner);
      setSetupRequired(false);
      setAuthenticated(true);
      setLocked(false);
      setPassword('');
      pushToast('success', 'Owner account created securely.');
    } catch (err) {
      setAuthError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ ok?: boolean; requiresTotp?: boolean; token?: string; owner?: OwnerProfile }>(
        '/api/owner/login',
        {
          method: 'POST',
          body: { identifier, password, totpCode: totpPrompted ? totpCode : undefined },
        }
      );
      if (res.requiresTotp) {
        setTotpPrompted(true);
        return;
      }
      if (res.token) setOwnerBearerToken(res.token);
      if (res.owner) setOwner(res.owner);
      setAuthenticated(true);
      setLocked(false);
      setPassword('');
      setTotpCode('');
      setTotpPrompted(false);
    } catch (err) {
      setAuthError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReauth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ ok?: boolean; requiresTotp?: boolean }>('/api/owner/reauth', {
        method: 'POST',
        authScope: 'owner',
        body: { password, totpCode: totpPrompted ? totpCode : undefined },
      });
      if (res.requiresTotp) {
        setTotpPrompted(true);
        return;
      }
      setLocked(false);
      setPassword('');
      setTotpCode('');
      setTotpPrompted(false);
    } catch (err) {
      setAuthError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLockSession = async () => {
    await apiRequest('/api/owner/lock', { method: 'POST', authScope: 'owner' }).catch(() => {});
    setLocked(true);
    setPassword('');
    setTotpCode('');
    setTotpPrompted(false);
    pushToast('info', 'Dashboard session locked.');
  };

  const handleLogout = async () => {
    await apiRequest('/api/owner/logout', { method: 'POST', authScope: 'owner' }).catch(() => {});
    setOwnerBearerToken('');
    setAuthenticated(false);
    setLocked(false);
    setOwner(null);
    setPassword('');
    pushToast('info', 'Signed out of Owner Dashboard.');
  };

  const handleSaveConfig = async (nextConfig: SiteConfig) => {
    const res = await apiRequest<{ ok: boolean; config: SiteConfig }>('/api/owner/config', {
      method: 'PUT',
      authScope: 'owner',
      body: { config: nextConfig },
    });
    setOwnerConfig(res.config);
    await refreshPublicData();
    pushToast('success', t('ownerSavedToast'));
  };

  const notify = (type: 'success' | 'error', msg: string) => pushToast(type, msg);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4] dark:bg-[#070709]">
        <p className="text-sm text-[#6B6D76]">{t('loading')}</p>
      </div>
    );
  }

  // Gate 1: Setup / Login / Password Re-Authentication Screen
  if (setupRequired || !authenticated || locked) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#F8F7F4] dark:bg-[#070709] text-[#111114] dark:text-[#F4F3EF]">
        <div className="w-full max-w-md rounded-2xl border border-[#DFDCD3] dark:border-[#262630] bg-[#FFFFFF] dark:bg-[#0E0E13] p-8 space-y-6">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{t('ownerVaultTitle')}</p>
              <h1 className="font-display text-3xl font-semibold">
                {setupRequired
                  ? t('ownerSetupTitle')
                  : locked
                  ? t('ownerReauthTitle')
                  : t('ownerLoginTitle')}
              </h1>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                className="h-8 px-2 text-xs rounded border border-[#DFDCD3] dark:border-[#272730]"
              >
                {t('switchLanguage')}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="h-8 w-8 inline-flex items-center justify-center rounded border border-[#DFDCD3] dark:border-[#272730]"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <p className="text-xs text-[#555760] dark:text-[#A1A3AD] leading-relaxed">
            {setupRequired
              ? t('ownerSetupDesc')
              : locked
              ? `${t('ownerReauthDesc')} (${owner?.email || ''})`
              : t('ownerLoginDesc')}
          </p>

          {authError && (
            <div className="p-3 rounded-lg border border-[#E4B8BE] dark:border-[#5C262E] bg-[#FDF2F3] dark:bg-[#1D1013] text-xs text-[#7F1D2B] dark:text-[#F5C5CC]">
              {authError}
            </div>
          )}

          {setupRequired ? (
            <form onSubmit={handleSetup} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">{t('ownerUsername')}</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="aryandangi"
                  className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">{t('ownerEmail')}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@domain.com"
                  className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">{t('ownerPassword')} (min. 10 chars)</label>
                <input
                  type="password"
                  required
                  minLength={10}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-sm font-semibold"
              >
                {submitting ? t('loading') : t('ownerClaimBtn')}
              </button>
            </form>
          ) : locked ? (
            <form onSubmit={handleReauth} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">{t('ownerPassword')}</label>
                <input
                  type="password"
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                />
              </div>
              {(totpPrompted || owner?.totpEnabled) && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">{t('ownerTotpCode')}</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] font-mono-num text-sm"
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-sm font-semibold"
              >
                {submitting ? t('loading') : t('ownerUnlockBtn')}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full h-9 text-xs text-[#6B6D76] hover:underline"
              >
                {t('ownerLogoutBtn')}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">{t('ownerIdentifier')}</label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">{t('ownerPassword')}</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                />
              </div>
              {totpPrompted && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">{t('ownerTotpCode')}</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] font-mono-num text-sm"
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-sm font-semibold"
              >
                {submitting ? t('loading') : t('ownerSignInBtn')}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[#EAE7E0] dark:border-[#1E1E26] text-center">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-xs text-[#6B6D76] dark:text-[#8E909B] hover:underline"
            >
              {t('ownerViewPublic')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Unlocked Owner Dashboard Workspace
  const navItems: Array<{ id: OwnerModuleId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: t('modOverview'), icon: LayoutDashboard },
    { id: 'homepage', label: t('modHomepage'), icon: Globe },
    { id: 'about', label: t('modAbout'), icon: User },
    { id: 'projects', label: t('modProjects'), icon: FolderKanban },
    { id: 'services', label: t('modServices'), icon: Briefcase },
    { id: 'creative', label: t('modCreative'), icon: Image },
    { id: 'blog', label: t('modBlog'), icon: FileText },
    { id: 'inquiries', label: t('modInquiries'), icon: Inbox },
    { id: 'visitors', label: t('modVisitors'), icon: Users },
    { id: 'contact', label: t('modContact'), icon: Phone },
    { id: 'appearance', label: t('modAppearance'), icon: Palette },
    { id: 'seo', label: t('modSeo'), icon: Search },
    { id: 'settings', label: t('modSettings'), icon: Settings },
    { id: 'security', label: t('modSecurity'), icon: Shield },
  ];

  const activeTitle = navItems.find((n) => n.id === activeModule)?.label || t('modOverview');

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8F7F4] dark:bg-[#070709] text-[#111114] dark:text-[#F4F3EF]">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[#E2DFD7] dark:border-[#222229] bg-[#FFFFFF] dark:bg-[#0B0B0F] flex flex-col">
        <div className="px-5 h-16 border-b border-[#EAE7E0] dark:border-[#1E1E26] flex items-center justify-between">
          <div>
            <p className="font-display text-xl font-semibold">Aryan Dangi</p>
            <p className="text-[11px] text-[#8A682D] dark:text-[#D2B478]">{t('ownerVaultTitle')}</p>
          </div>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveModule(item.id)}
                className={`px-3 py-2 rounded-md text-xs font-medium inline-flex items-center gap-2.5 whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E]'
                    : 'text-[#4D4F58] dark:text-[#A1A3AD] hover:bg-[#F1EFEA] dark:hover:bg-[#15151C]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#EAE7E0] dark:border-[#1E1E26] hidden lg:flex flex-col gap-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="h-9 px-3 rounded-md border border-[#DFDCD3] dark:border-[#272730] text-xs font-medium hover:border-[#9C7838] dark:hover:border-[#D2B478]"
          >
            {t('ownerViewPublic')}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-6 border-b border-[#E2DFD7] dark:border-[#222229] bg-[#FFFFFF] dark:bg-[#0B0B0F] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-[#6B6D76] dark:text-[#8E909B] truncate">
              {t('ownerVaultTitle')} / <span className="text-[#111114] dark:text-[#F4F3EF] font-medium">{activeTitle}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="h-8 px-2.5 text-xs rounded border border-[#DFDCD3] dark:border-[#272730] whitespace-nowrap"
            >
              {t('switchLanguage')}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="h-8 w-8 inline-flex items-center justify-center rounded border border-[#DFDCD3] dark:border-[#272730]"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleLockSession}
              className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded border border-[#DFDCD3] dark:border-[#272730] hover:border-[#9C7838] dark:hover:border-[#D2B478] whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('ownerLockBtn')}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded border border-[#E2C2C7] dark:border-[#492228] text-[#9C2335] dark:text-[#F0B4BC] whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('ownerLogoutBtn')}</span>
            </button>
          </div>
        </header>

        <main className="p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {activeModule === 'overview' && (
            <OverviewModule data={overviewData} onJump={(m) => setActiveModule(m as OwnerModuleId)} />
          )}

          {ownerConfig &&
            (activeModule === 'homepage' ||
              activeModule === 'about' ||
              activeModule === 'contact' ||
              activeModule === 'appearance' ||
              activeModule === 'seo' ||
              activeModule === 'settings') && (
              <ConfigEditorsModule
                key={activeModule}
                section={activeModule}
                config={ownerConfig}
                onSave={handleSaveConfig}
                onNotify={notify}
              />
            )}

          {activeModule === 'projects' && (
            <ProjectsManagerModule onNotify={notify} onPublicSync={refreshPublicData} />
          )}
          {activeModule === 'services' && (
            <ServicesManagerModule onNotify={notify} onPublicSync={refreshPublicData} />
          )}
          {activeModule === 'creative' && (
            <CreativeManagerModule onNotify={notify} onPublicSync={refreshPublicData} />
          )}
          {activeModule === 'blog' && (
            <BlogManagerModule onNotify={notify} onPublicSync={refreshPublicData} />
          )}
          {activeModule === 'inquiries' && <InquiriesManagerModule onNotify={notify} />}
          {activeModule === 'visitors' && <VisitorsManagerModule onNotify={notify} />}
          {activeModule === 'security' && (
            <SecurityManagerModule onLockSession={handleLockSession} onNotify={notify} />
          )}
        </main>
      </div>
    </div>
  );
};
