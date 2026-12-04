import React, { useEffect, useState } from 'react';
import { Globe, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest, setVisitorBearerToken, type ApiError } from '../lib/api';
import type { VisitorUser } from '../types';

export const VisitorAuthModal: React.FC = () => {
  const {
    currentPath,
    visitor,
    authChecked,
    setVisitor,
    authModalOpen,
    setAuthModalOpen,
    lang,
    setLang,
    t,
    navigate,
    pushToast,
  } = useApp();

  const [mode, setMode] = useState<'register' | 'login' | 'verify'>('register');
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [verifyCode, setVerifyCode] = useState('');
  const [previewCode, setPreviewCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Never gate owner route or legal pages (keeps Privacy Policy & Terms always readable)
  const isExemptRoute =
    currentPath.startsWith('/owner-vault') ||
    currentPath === '/privacy-policy' ||
    currentPath === '/terms-and-conditions';

  const shouldForceOpen = authChecked && !visitor && !isExemptRoute;
  const visible = shouldForceOpen || (authModalOpen && !visitor);

  useEffect(() => {
    setError('');
  }, [mode, visible]);

  if (!visible) return null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError(lang === 'hi' ? 'कृपया अपना पूरा नाम दर्ज करें।' : 'Please enter your full name.');
      return;
    }
    if (!/^\d{10,15}$/.test(mobileNumber.replace(/[\s\-()+]/g, ''))) {
      setError(lang === 'hi' ? 'कृपया मान्य 10 से 15 अंकों का मोबाइल नंबर दर्ज करें।' : 'Please enter a valid 10-15 digit mobile number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError(lang === 'hi' ? 'कृपया मान्य ईमेल पता दर्ज करें।' : 'Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError(lang === 'hi' ? 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।' : 'Password must be at least 8 characters.');
      return;
    }
    if (!consentAccepted) {
      setError(lang === 'hi' ? 'पंजीकरण से पहले गोपनीयता सहमति आवश्यक है।' : 'Please accept the privacy notice before continuing.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{
        ok: boolean;
        requiresVerification: boolean;
        email: string;
        sentViaSmtp: boolean;
        previewCode?: string;
      }>('/api/auth/register', {
        method: 'POST',
        body: {
          fullName: fullName.trim(),
          mobileNumber: mobileNumber.trim(),
          email: email.trim().toLowerCase(),
          password,
          consentAccepted,
          languagePref: lang,
        },
      });
      setPreviewCode(res.previewCode || '');
      setMode('verify');
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.data?.existingAccount) {
        setMode('login');
      }
      setError(apiErr.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ ok: boolean; token: string; visitor: VisitorUser }>('/api/auth/verify-email', {
        method: 'POST',
        body: { email: email.trim().toLowerCase(), code: verifyCode.trim() },
      });
      if (res.token) setVisitorBearerToken(res.token);
      setVisitor(res.visitor);
      setAuthModalOpen(false);
      pushToast('success', t('regSuccessToast'));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ ok: boolean; previewCode?: string }>('/api/auth/resend-code', {
        method: 'POST',
        body: { email: email.trim().toLowerCase() },
      });
      setPreviewCode(res.previewCode || '');
      pushToast('info', lang === 'hi' ? 'नया सत्यापन कोड भेजा गया।' : 'A new verification code has been issued.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ ok: boolean; token: string; visitor: VisitorUser }>('/api/auth/login', {
        method: 'POST',
        body: { email: email.trim().toLowerCase(), password },
      });
      if (res.token) setVisitorBearerToken(res.token);
      setVisitor(res.visitor);
      setAuthModalOpen(false);
      pushToast('success', t('loginSuccessToast'));
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.data?.requiresVerification) {
        setPreviewCode(String(apiErr.data.previewCode || ''));
        setMode('verify');
      }
      setError(apiErr.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="visitor-auth-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="my-8 w-full max-w-lg rounded-2xl border border-[#DFDCD3] dark:border-[#262630] bg-[#FFFFFF] dark:bg-[#0D0D12] text-[#111114] dark:text-[#F4F3EF] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#EAE7E0] dark:border-[#1E1E26] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">
              Aryan Dangi · Bhopal Website Studio
            </p>
            <h2 id="visitor-auth-title" className="font-display text-2xl font-semibold">
              {mode === 'verify' ? t('verifyTitle') : t('regPopupTitle')}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="h-8 px-2.5 inline-flex items-center gap-1 text-xs rounded-md border border-[#DFDCD3] dark:border-[#272730] text-[#3F4149] dark:text-[#C5C7D0]"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t('switchLanguage')}</span>
            </button>
            {!shouldForceOpen && (
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                aria-label={t('close')}
                className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-[#DFDCD3] dark:border-[#272730]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="p-6 space-y-5">
          {mode !== 'verify' && (
            <>
              <p className="text-xs sm:text-sm text-[#555760] dark:text-[#A1A3AD] leading-relaxed">
                {t('regPopupSubtitle')}
              </p>

              {/* Mode Switcher Tabs */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F1EFEA] dark:bg-[#15151C] border border-[#E2DFD7] dark:border-[#23232B]">
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                    mode === 'register'
                      ? 'bg-[#FFFFFF] dark:bg-[#22222C] text-[#111114] dark:text-[#F4F3EF]'
                      : 'text-[#555760] dark:text-[#9A9CA7]'
                  }`}
                >
                  {t('regTabRegister')}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                    mode === 'login'
                      ? 'bg-[#FFFFFF] dark:bg-[#22222C] text-[#111114] dark:text-[#F4F3EF]'
                      : 'text-[#555760] dark:text-[#9A9CA7]'
                  }`}
                >
                  {t('regTabLogin')}
                </button>
              </div>
            </>
          )}

          {error && (
            <div className="p-3 rounded-lg border border-[#E4B8BE] dark:border-[#5C262E] bg-[#FDF2F3] dark:bg-[#1D1013] text-xs text-[#7F1D2B] dark:text-[#F5C5CC]">
              {error}
            </div>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                  {t('regFullName')} *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={lang === 'hi' ? 'अपना पूरा नाम लिखें' : 'Enter your full name'}
                  className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                    {t('regMobile')} *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                    {t('regEmail')} *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                  {t('regPassword')} *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                />
              </div>

              {/* Privacy Notice & Consent */}
              <div className="p-3.5 rounded-lg border border-[#E2DFD7] dark:border-[#23232B] bg-[#F8F7F4] dark:bg-[#111116] space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#111114] dark:text-[#F4F3EF]">
                  <ShieldCheck className="w-4 h-4 text-[#8A682D] dark:text-[#D2B478] shrink-0" />
                  <span>{t('regPrivacyNoticeTitle')}</span>
                </div>
                <p className="text-xs text-[#555760] dark:text-[#9A9CA7] leading-relaxed">
                  {t('regPrivacyNoticeBody')}
                </p>
                <label className="flex items-start gap-2.5 text-xs text-[#2B2D34] dark:text-[#D0D2DA] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5 accent-[#9C7838] dark:accent-[#D2B478]"
                  />
                  <span>{t('regConsentLabel')}</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-sm font-semibold disabled:opacity-50"
              >
                {submitting ? t('loading') : t('regSubmitBtn')}
              </button>
            </form>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                  {t('regEmail')} *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                  {t('regLoginPassword')} *
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-sm font-semibold disabled:opacity-50"
              >
                {submitting ? t('loading') : t('loginSubmitBtn')}
              </button>
            </form>
          )}

          {mode === 'verify' && (
            <form onSubmit={handleVerify} className="space-y-4">
              <p className="text-sm text-[#555760] dark:text-[#A1A3AD]">
                {t('verifySubtitle')} <strong className="text-[#111114] dark:text-[#F4F3EF]">{email}</strong>
              </p>

              {previewCode && (
                <div className="p-3.5 rounded-lg border border-[#D5C39E] dark:border-[#493D26] bg-[#FAF6EC] dark:bg-[#19150E] text-xs text-[#59441D] dark:text-[#E6CEA0] flex items-center justify-between gap-3">
                  <span>{t('verifyPreviewNotice')}:</span>
                  <span className="font-mono-num text-base font-bold tracking-widest">{previewCode}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                  {t('verifyCodeLabel')} *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full h-12 px-4 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] font-mono-num text-lg tracking-[0.35em] text-center"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || verifyCode.length !== 6}
                className="w-full h-11 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-sm font-semibold disabled:opacity-50"
              >
                {submitting ? t('loading') : t('verifySubmitBtn')}
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={submitting}
                  className="text-[#8A682D] dark:text-[#D2B478] hover:underline"
                >
                  {t('verifyResendBtn')}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-[#555760] dark:text-[#9A9CA7] hover:underline"
                >
                  {t('inqPrev')}
                </button>
              </div>
            </form>
          )}

          <div className="pt-2 border-t border-[#EAE7E0] dark:border-[#1E1E26] flex items-center justify-between text-xs text-[#6B6D76] dark:text-[#8E909B]">
            <button
              type="button"
              onClick={() => navigate('/privacy-policy')}
              className="hover:underline"
            >
              {t('navPrivacy')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/terms-and-conditions')}
              className="hover:underline"
            >
              {t('navTerms')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
