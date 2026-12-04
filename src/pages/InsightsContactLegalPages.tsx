import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ResilientImage } from '../components/ResilientImage';
import { apiRequest } from '../lib/api';

export const InsightsPage: React.FC = () => {
  const { blogPosts, lang, t, navigate } = useApp();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="space-y-3 max-w-2xl">
        <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{t('homeInsightsLabel')}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
          {t('insightsTitle')}
        </h1>
        <p className="text-base text-[#555760] dark:text-[#A1A3AD]">{t('insightsSubtitle')}</p>
      </div>

      {blogPosts.length === 0 ? (
        <div className="py-16 text-center rounded-xl border border-[#E2DFD7] dark:border-[#23232B]">
          <p className="text-sm text-[#555760] dark:text-[#A1A3AD]">{t('noItemsYet')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {blogPosts.map((post) => (
            <article
              key={post.id}
              onClick={() => navigate(`/insights/${post.slug}`)}
              className="group cursor-pointer rounded-xl overflow-hidden border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] hover:border-[#9C7838] dark:hover:border-[#D2B478] transition-colors flex flex-col"
            >
              <ResilientImage
                src={post.image_url}
                alt={lang === 'hi' ? post.title_hi : post.title_en}
                aspectClassName="aspect-[16/9]"
              />
              <div className="p-7 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">
                    {post.category} ·{' '}
                    {new Date(post.published_at).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#111114] dark:text-[#F4F3EF] group-hover:text-[#8A682D] dark:group-hover:text-[#D2B478] transition-colors">
                    {lang === 'hi' ? post.title_hi : post.title_en}
                  </h2>
                  <p className="text-sm text-[#555760] dark:text-[#A1A3AD] leading-relaxed">
                    {lang === 'hi' ? post.excerpt_hi : post.excerpt_en}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111114] dark:text-[#D2B478]">
                  <span>{t('readArticle')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export const InsightArticlePage: React.FC<{ slug: string }> = ({ slug }) => {
  const { blogPosts, lang, t, navigate, openInquiryModal } = useApp();
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="font-display text-3xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
          {lang === 'hi' ? 'लेख उपलब्ध नहीं है' : 'Article Not Found'}
        </h1>
        <button
          type="button"
          onClick={() => navigate('/insights')}
          className="px-5 py-2.5 rounded-md border border-[#D4D0C7] dark:border-[#2C2C35] text-sm"
        >
          {t('backToInsights')}
        </button>
      </div>
    );
  }

  const title = lang === 'hi' ? post.title_hi : post.title_en;
  const content = lang === 'hi' ? post.content_hi : post.content_en;

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <button
        type="button"
        onClick={() => navigate('/insights')}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#555760] dark:text-[#A1A3AD] hover:text-[#111114] dark:hover:text-[#F4F3EF]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{t('backToInsights')}</span>
      </button>

      <header className="space-y-4">
        <p className="text-xs text-[#8A682D] dark:text-[#D2B478]">
          {post.category} ·{' '}
          {new Date(post.published_at).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#111114] dark:text-[#F4F3EF] leading-tight">
          {title}
        </h1>
      </header>

      {post.image_url && (
        <div className="rounded-xl overflow-hidden border border-[#E2DFD7] dark:border-[#23232B]">
          <ResilientImage src={post.image_url} alt={title} aspectClassName="aspect-[16/9]" priority />
        </div>
      )}

      <div className="space-y-5 text-base text-[#35373F] dark:text-[#C0C2CC] leading-relaxed whitespace-pre-line">
        {content}
      </div>

      <div className="pt-8 border-t border-[#E2DFD7] dark:border-[#222229] flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">Aryan Dangi · Bhopal Website Studio</p>
        <button
          type="button"
          onClick={() => openInquiryModal()}
          className="h-10 px-5 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
        >
          {t('startProject')}
        </button>
      </div>
    </article>
  );
};

export const ContactPage: React.FC = () => {
  const { config, lang, t, openInquiryModal } = useApp();
  if (!config) return null;

  const cleanWhatsapp = config.contact.whatsappNumber.replace(/[^\d]/g, '');
  const cleanPhone = config.contact.mobileNumber.replace(/[^\d+]/g, '');

  const showWhatsapp = config.contact.publicWhatsappEnabled && Boolean(cleanWhatsapp);
  const showCall = config.contact.publicCallEnabled && Boolean(cleanPhone);
  const showEmail = config.contact.publicEmailEnabled && Boolean(config.contact.email);
  const anyDirectVisible = showWhatsapp || showCall || showEmail;

  const whatsappUrl = cleanWhatsapp
    ? `https://wa.me/${cleanWhatsapp.length === 10 ? `91${cleanWhatsapp}` : cleanWhatsapp}?text=${encodeURIComponent(
        lang === 'hi'
          ? 'नमस्ते आर्यन जी, मैं एक वेबसाइट/डिजिटल प्रोजेक्ट के बारे में चर्चा करना चाहता/चाहती हूँ।'
          : 'Hello Aryan, I would like to discuss a website or digital project.'
      )}`
    : '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-14">
      <div className="space-y-4 max-w-2xl">
        <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">{t('navContact')}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
          {t('contactTitle')}
        </h1>
        <p className="text-base text-[#555760] dark:text-[#A1A3AD]">{t('contactSubtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Structured Project Inquiry Card */}
        <div className="lg:col-span-7 p-8 sm:p-10 rounded-2xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#111114] dark:bg-[#101015] text-[#F4F3EF] flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <p className="text-xs font-medium text-[#D2B478]">
              {config.general.brandName} · {config.general.studioName}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold">{t('startInquiryCardTitle')}</h2>
            <p className="text-sm sm:text-base text-[#B4B6C0] leading-relaxed">{t('startInquiryCardBody')}</p>
            <p className="text-xs text-[#8E909B] leading-relaxed">{t('quotationDisclaimer')}</p>
          </div>
          <button
            type="button"
            onClick={() => openInquiryModal()}
            className="self-start h-12 px-6 inline-flex items-center gap-2 rounded-md bg-[#D2B478] text-[#0B0B0E] hover:bg-[#E1C791] text-sm font-semibold transition-colors"
          >
            <span>{t('startProject')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Direct Contact Channels (Visibility Controlled by Owner Dashboard) */}
        <div className="lg:col-span-5 p-8 rounded-2xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-6">
          <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
            {t('directChannelsHeading')}
          </h2>

          {anyDirectVisible ? (
            <div className="space-y-3">
              {showWhatsapp && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-12 px-4 flex items-center justify-between rounded-lg border border-[#E2DFD7] dark:border-[#262630] hover:border-[#9C7838] dark:hover:border-[#D2B478] transition-colors text-sm font-medium text-[#111114] dark:text-[#F4F3EF]"
                >
                  <span className="inline-flex items-center gap-3">
                    <MessageCircle className="w-4 h-4 text-[#8A682D] dark:text-[#D2B478]" />
                    <span>{t('whatsappAction')}</span>
                  </span>
                  <span className="font-mono-num text-xs text-[#6B6D76] dark:text-[#8E909B]">
                    {config.contact.whatsappNumber}
                  </span>
                </a>
              )}

              {showCall && (
                <a
                  href={`tel:${cleanPhone}`}
                  className="w-full h-12 px-4 flex items-center justify-between rounded-lg border border-[#E2DFD7] dark:border-[#262630] hover:border-[#9C7838] dark:hover:border-[#D2B478] transition-colors text-sm font-medium text-[#111114] dark:text-[#F4F3EF]"
                >
                  <span className="inline-flex items-center gap-3">
                    <Phone className="w-4 h-4 text-[#8A682D] dark:text-[#D2B478]" />
                    <span>{t('callAction')}</span>
                  </span>
                  <span className="font-mono-num text-xs text-[#6B6D76] dark:text-[#8E909B]">
                    {config.contact.mobileNumber}
                  </span>
                </a>
              )}

              {showEmail && (
                <a
                  href={`mailto:${config.contact.email}`}
                  className="w-full h-12 px-4 flex items-center justify-between rounded-lg border border-[#E2DFD7] dark:border-[#262630] hover:border-[#9C7838] dark:hover:border-[#D2B478] transition-colors text-sm font-medium text-[#111114] dark:text-[#F4F3EF]"
                >
                  <span className="inline-flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#8A682D] dark:text-[#D2B478]" />
                    <span>{t('emailAction')}</span>
                  </span>
                  <span className="text-xs text-[#6B6D76] dark:text-[#8E909B] truncate max-w-[160px]">
                    {config.contact.email}
                  </span>
                </a>
              )}
            </div>
          ) : (
            <p className="text-sm text-[#555760] dark:text-[#A1A3AD] leading-relaxed">
              {t('channelDisabledNote')}
            </p>
          )}

          <div className="pt-5 border-t border-[#EAE7E0] dark:border-[#1E1E26] space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#6B6D76] dark:text-[#8E909B]">
              <MapPin className="w-3.5 h-3.5 text-[#8A682D] dark:text-[#D2B478]" />
              <span>
                {t('locationLabel')}: {lang === 'hi' ? config.contact.locationHi : config.contact.locationEn}
              </span>
            </div>

            {config.contact.socialLinks.length > 0 && (
              <div className="pt-2 space-y-2">
                <p className="text-xs font-semibold text-[#111114] dark:text-[#F4F3EF]">{t('socialHeading')}</p>
                <div className="flex flex-wrap gap-4">
                  {config.contact.socialLinks.map((link, idx) => (
                    <a
                      key={idx}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#8A682D] dark:text-[#D2B478] hover:underline"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => {
  const { lang, t, visitor, pushToast } = useApp();
  const [email, setEmail] = useState(visitor?.email || '');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleDeletionRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/api/auth/data-deletion-request', {
        method: 'POST',
        authScope: 'visitor',
        body: { email: visitor?.email || email, reason },
      });
      pushToast('success', t('dataDeletionSuccess'));
      setReason('');
    } catch (err) {
      pushToast('error', (err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="space-y-3">
        <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">Aryan Dangi · Bhopal Website Studio</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
          {t('privacyTitle')}
        </h1>
      </div>

      <div className="space-y-6 text-sm sm:text-base text-[#3D3F47] dark:text-[#B4B6C0] leading-relaxed">
        {lang === 'hi' ? (
          <>
            <p>
              यह गोपनीयता नीति बताती है कि आर्यन दांगी — आधिकारिक डिजिटल पोर्टफोलियो (एवं संबद्ध स्टूडियो भोपाल वेबसाइट स्टूडियो) आगंतुक पंजीकरण और प्रोजेक्ट पूछताछ फ़ॉर्म के माध्यम से साझा की गई व्यक्तिगत जानकारी की सुरक्षा कैसे करता है।
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">1. एकत्र की जाने वाली जानकारी</h2>
            <p>
              पंजीकरण के समय आपका पूरा नाम, मोबाइल नंबर, और ईमेल पता केवल खाते के सत्यापन, डुप्लिकेट पंजीकरण रोकने और सुरक्षित लॉगिन के लिए एकत्र किया जाता है। प्रोजेक्ट पूछताछ फ़ॉर्म में दिया गया विवरण केवल आपकी परियोजना की आवश्यकताओं की समीक्षा करने और संपर्क करने के लिए उपयोग किया जाता है।
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">2. गोपनीयता एवं डेटा सुरक्षा</h2>
            <p>
              आगंतुकों और ग्राहकों का कोई भी संपर्क विवरण कभी सार्वजनिक रूप से प्रदर्शित नहीं किया जाता। सभी पासवर्ड क्रिप्टोग्राफ़िक हैश के रूप में सहेजे जाते हैं और निजी डेटा केवल प्रमाणित वेबसाइट ओनर के लिए सुरक्षित एपीआई द्वारा सुलभ होता है।
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">3. डेटा हटाने का अधिकार</h2>
            <p>
              आप नीचे दिए गए फ़ॉर्म के माध्यम से किसी भी समय अपने पंजीकरण विवरण को हटाने का अनुरोध कर सकते हैं।
            </p>
          </>
        ) : (
          <>
            <p>
              This Privacy Policy explains how Aryan Dangi — Official Digital Portfolio (and associated studio Bhopal Website Studio) collects, secures, and manages personal information submitted via visitor registration and client project inquiries.
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">1. Information Collected</h2>
            <p>
              During one-time visitor registration, we collect your Full Name, Mobile Number, and Email Address solely for account verification, duplicate-account prevention, and consistent session authentication. Information entered in the Start a Project form is collected exclusively to evaluate project requirements and contact you regarding your request.
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">2. Access & Storage Safeguards</h2>
            <p>
              Personal contact details are never displayed publicly or shared with other visitors. Passwords are stored using salted scrypt cryptographic hashes, sessions are validated server-side, and private records are accessible strictly to the authorized website owner.
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">3. Your Right to Data Deletion</h2>
            <p>
              You may request deletion of your stored registration data at any time using the verified request mechanism below.
            </p>
          </>
        )}
      </div>

      {/* Working Data Deletion Request Form */}
      <form
        onSubmit={handleDeletionRequest}
        className="p-7 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4"
      >
        <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
          {t('dataDeletionHeading')}
        </h2>
        <p className="text-xs sm:text-sm text-[#555760] dark:text-[#A1A3AD]">{t('dataDeletionDesc')}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
              {t('dataDeletionEmailLabel')}
            </label>
            <input
              type="email"
              required
              value={visitor?.email || email}
              onChange={(e) => setEmail(e.target.value)}
              readOnly={Boolean(visitor)}
              className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#0A0A0E] text-sm text-[#111114] dark:text-[#F4F3EF]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
              {t('dataDeletionReasonLabel')}
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#0A0A0E] text-sm text-[#111114] dark:text-[#F4F3EF]"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="h-10 px-5 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold disabled:opacity-50"
        >
          {submitting ? t('loading') : t('dataDeletionSubmit')}
        </button>
      </form>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  const { lang, t } = useApp();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      <div className="space-y-3">
        <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">Aryan Dangi · Bhopal Website Studio</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#111114] dark:text-[#F4F3EF]">
          {t('termsTitle')}
        </h1>
      </div>

      <div className="space-y-6 text-sm sm:text-base text-[#3D3F47] dark:text-[#B4B6C0] leading-relaxed">
        {lang === 'hi' ? (
          <>
            <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">1. वेबसाइट का उपयोग</h2>
            <p>
              यह वेबसाइट आर्यन दांगी के आधिकारिक डिजिटल पोर्टफोलियो और संबद्ध डिजिटल स्टूडियो भोपाल वेबसाइट स्टूडियो के बारे में जानकारी एवं प्रोजेक्ट परामर्श अनुरोध प्राप्त करने के लिए संचालित की जाती है।
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">2. प्रोजेक्ट पूछताछ एवं कोटेशन</h2>
            <p>
              प्रोजेक्ट शुरू करें फ़ॉर्म जमा करना किसी अंतिम मूल्य, डिलीवरी तिथि या अनुबंध की पुष्टि नहीं करता। सभी परियोजनाओं की समीक्षा सीधे ओनर द्वारा की जाती है और लिखित सहमति के बाद ही कार्य शुरू होता है।
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">3. बौद्धिक संपदा</h2>
            <p>
              इस वेबसाइट पर प्रकाशित सभी मूल डिज़ाइन, लेख और संरचनात्मक सामग्री संबंधित स्वामियों की संपत्ति हैं। बिना अनुमति के पुनरुत्पादन या दुरुपयोग निषिद्ध है।
            </p>
          </>
        ) : (
          <>
            <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">1. Website Usage</h2>
            <p>
              This website serves as the official digital portfolio of Aryan Dangi and associated digital studio Bhopal Website Studio. Visitors agree to provide accurate registration and inquiry information and refrain from automated abuse or unauthorized access attempts.
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">2. Project Inquiries & Quotations</h2>
            <p>
              Submitting a project inquiry through the Start a Project form initiates a requirements review only. No pricing, scope commitment, or delivery schedule is binding until personally reviewed and formally agreed upon by Aryan Dangi.
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#111114] dark:text-[#F4F3EF]">3. Intellectual Property</h2>
            <p>
              Original copy, visual assets, and architectural designs displayed on this website belong to their respective owners and may not be reproduced or redistributed without prior permission.
            </p>
          </>
        )}
      </div>
    </div>
  );
};
