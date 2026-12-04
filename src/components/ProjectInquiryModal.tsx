import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest, type ApiError } from '../lib/api';

const TECH_OPTIONS = [
  { id: 'Frontend Development', labelEn: 'Frontend Development', labelHi: 'फ्रंटएंड डेवलपमेंट' },
  { id: 'Backend Development', labelEn: 'Backend Development', labelHi: 'बैकएंड डेवलपमेंट' },
  { id: 'Database', labelEn: 'Database', labelHi: 'डेटाबेस' },
  { id: 'Owner / Admin Dashboard', labelEn: 'Owner / Admin Dashboard', labelHi: 'ओनर / एडमिन डैशबोर्ड' },
  { id: 'User Login System', labelEn: 'User Login System', labelHi: 'यूज़र लॉगिन सिस्टम' },
  { id: 'Payment Integration', labelEn: 'Payment Integration', labelHi: 'पेमेंट इंटीग्रेशन' },
  { id: 'Product or Service Management', labelEn: 'Product or Service Management', labelHi: 'उत्पाद या सेवा प्रबंधन' },
  { id: 'Customer Management', labelEn: 'Customer Management', labelHi: 'ग्राहक प्रबंधन' },
  { id: 'Custom Features', labelEn: 'Custom Features', labelHi: 'कस्टम फ़ीचर्स' },
];

const WEBSITE_TYPES = [
  'Personal Portfolio Website',
  'Business / Corporate Website',
  'E-Commerce Store / Catalog',
  'Full-Stack Web Application',
  'AI-Powered Digital Tool',
  'Custom Admin / Management Portal',
  'Landing Page / Brand Campaign',
  'Other Custom Software',
];

export const ProjectInquiryModal: React.FC = () => {
  const { inquiryModalOpen, closeInquiryModal, inquiryPrefillType, visitor, lang, t, pushToast } = useApp();

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  // Form state
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [email, setEmail] = useState('');
  const [projectName, setProjectName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [industry, setIndustry] = useState('');
  const [websiteType, setWebsiteType] = useState(WEBSITE_TYPES[1]);
  const [mainPurpose, setMainPurpose] = useState('');
  const [detailedDescription, setDetailedDescription] = useState('');
  const [techRequirements, setTechRequirements] = useState<string[]>(['Frontend Development']);
  const [customFeatures, setCustomFeatures] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('English + Hindi (Bilingual)');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [expectedTimeline, setExpectedTimeline] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [companyWebsiteTrap, setCompanyWebsiteTrap] = useState(''); // honeypot

  useEffect(() => {
    if (inquiryModalOpen) {
      setStep(0);
      setError('');
      setSubmittedRef('');
      if (visitor) {
        setFullName((prev) => prev || visitor.fullName);
        setMobileNumber((prev) => prev || visitor.mobileNumber);
        setWhatsappNumber((prev) => prev || visitor.mobileNumber);
        setEmail((prev) => prev || visitor.email);
      }
      if (inquiryPrefillType) {
        setProjectName((prev) => prev || inquiryPrefillType);
      }
    }
  }, [inquiryModalOpen, visitor, inquiryPrefillType]);

  if (!inquiryModalOpen) return null;

  const steps = [
    t('inquiryStepCustomer'),
    t('inquiryStepProject'),
    t('inquiryStepTechnical'),
    t('inquiryStepAdditional'),
    t('inquiryStepReview'),
  ];

  const toggleTech = (id: string) => {
    setTechRequirements((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const validateCurrentStep = (): boolean => {
    setError('');
    if (step === 0) {
      if (fullName.trim().length < 2) {
        setError(lang === 'hi' ? 'कृपया अपना पूरा नाम दर्ज करें।' : 'Please enter your full name.');
        return false;
      }
      if (!/^\d{10,15}$/.test(mobileNumber.replace(/[\s\-()+]/g, ''))) {
        setError(lang === 'hi' ? 'कृपया मान्य मोबाइल नंबर दर्ज करें।' : 'Please enter a valid 10-15 digit mobile number.');
        return false;
      }
      if (whatsappNumber && !/^\d{10,15}$/.test(whatsappNumber.replace(/[\s\-()+]/g, ''))) {
        setError(lang === 'hi' ? 'कृपया मान्य व्हाट्सएप नंबर दर्ज करें।' : 'Please enter a valid WhatsApp number.');
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
        setError(lang === 'hi' ? 'कृपया मान्य ईमेल पता दर्ज करें।' : 'Please enter a valid email address.');
        return false;
      }
    } else if (step === 1) {
      if (projectName.trim().length < 2) {
        setError(lang === 'hi' ? 'कृपया प्रोजेक्ट या वेबसाइट का नाम दर्ज करें।' : 'Please enter a project or website name.');
        return false;
      }
      if (!websiteType.trim()) {
        setError(lang === 'hi' ? 'कृपया वेबसाइट का प्रकार चुनें।' : 'Please select the type of website required.');
        return false;
      }
      if (mainPurpose.trim().length < 5) {
        setError(lang === 'hi' ? 'कृपया प्रोजेक्ट का मुख्य उद्देश्य लिखें।' : 'Please enter the main purpose of the project.');
        return false;
      }
      if (detailedDescription.trim().length < 15) {
        setError(
          lang === 'hi'
            ? 'कृपया प्रोजेक्ट का कम से कम 15 अक्षरों का विवरण लिखें।'
            : 'Please provide at least 15 characters describing your project.'
        );
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setStep((s) => Math.min(steps.length - 1, s + 1));
    }
  };

  const handleSubmit = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ ok: boolean; referenceId: string }>('/api/inquiries', {
        method: 'POST',
        body: {
          fullName,
          mobileNumber,
          whatsappNumber: whatsappNumber || mobileNumber,
          email,
          projectName,
          businessName,
          industry,
          websiteType,
          mainPurpose,
          detailedDescription,
          techRequirements,
          customFeatures,
          preferredLanguage,
          estimatedBudget,
          expectedTimeline,
          additionalRequirements,
          companyWebsiteTrap,
        },
      });
      setSubmittedRef(res.referenceId);
      pushToast('success', `${t('inqSuccessTitle')} (${res.referenceId})`);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="my-6 w-full max-w-3xl rounded-2xl border border-[#DFDCD3] dark:border-[#262630] bg-[#FFFFFF] dark:bg-[#0D0D12] text-[#111114] dark:text-[#F4F3EF] shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="px-6 py-5 border-b border-[#EAE7E0] dark:border-[#1E1E26] flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478]">
              Aryan Dangi · Bhopal Website Studio
            </p>
            <h2 id="inquiry-modal-title" className="font-display text-2xl sm:text-3xl font-semibold">
              {t('inquiryModalTitle')}
            </h2>
            <p className="mt-1 text-xs text-[#555760] dark:text-[#A1A3AD]">{t('inquiryModalSubtitle')}</p>
          </div>
          <button
            type="button"
            onClick={closeInquiryModal}
            aria-label={t('close')}
            className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-[#DFDCD3] dark:border-[#272730] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Confirmed Submission State */}
        {submittedRef ? (
          <div className="p-8 sm:p-10 text-center space-y-6">
            <CheckCircle2 className="w-12 h-12 mx-auto text-[#8A682D] dark:text-[#D2B478]" />
            <div className="space-y-2">
              <h3 className="font-display text-3xl font-semibold">{t('inqSuccessTitle')}</h3>
              <p className="text-sm text-[#555760] dark:text-[#A1A3AD] max-w-lg mx-auto leading-relaxed">
                {t('inqSuccessBody')}
              </p>
            </div>
            <div className="inline-block px-6 py-4 rounded-xl border border-[#DFDCD3] dark:border-[#272730] bg-[#F8F7F4] dark:bg-[#121218]">
              <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">{t('inqRefLabel')}</p>
              <p className="mt-1 font-mono-num text-2xl font-semibold text-[#8A682D] dark:text-[#D2B478] tracking-wider">
                {submittedRef}
              </p>
            </div>
            <p className="text-xs text-[#6B6D76] dark:text-[#8E909B] max-w-md mx-auto">
              {t('inqReviewDisclaimer')}
            </p>
            <div>
              <button
                type="button"
                onClick={closeInquiryModal}
                className="h-11 px-6 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-sm font-semibold"
              >
                {t('close')}
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            {/* Step Progress Indicator */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {steps.map((label, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (idx < step) setStep(idx);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                    idx === step
                      ? 'bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E]'
                      : idx < step
                      ? 'bg-[#ECEAE4] dark:bg-[#191922] text-[#111114] dark:text-[#E5E3DC]'
                      : 'text-[#7A7C86] dark:text-[#787A84]'
                  }`}
                >
                  <span className="font-mono-num mr-1.5">{idx + 1}.</span>
                  {label}
                </button>
              ))}
            </div>

            {error && (
              <div className="p-3 rounded-lg border border-[#E4B8BE] dark:border-[#5C262E] bg-[#FDF2F3] dark:bg-[#1D1013] text-xs text-[#7F1D2B] dark:text-[#F5C5CC]">
                {error}
              </div>
            )}

            {/* Honeypot hidden field */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={companyWebsiteTrap}
              onChange={(e) => setCompanyWebsiteTrap(e.target.value)}
              className="hidden"
            />

            {/* Step A: Customer Info */}
            {step === 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                    {t('inqFullName')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                    {t('inqEmail')} *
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
                    {t('inqMobile')} *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                    {t('inqWhatsapp')}
                  </label>
                  <input
                    type="tel"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                  />
                </div>
              </div>
            )}

            {/* Step B: Project Info */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                      {t('inqProjectName')} *
                    </label>
                    <input
                      type="text"
                      required
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                      {t('inqBusinessName')}
                    </label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                      {t('inqIndustry')}
                    </label>
                    <input
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                      {t('inqWebsiteType')} *
                    </label>
                    <select
                      value={websiteType}
                      onChange={(e) => setWebsiteType(e.target.value)}
                      className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                    >
                      {WEBSITE_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                    {t('inqMainPurpose')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={mainPurpose}
                    onChange={(e) => setMainPurpose(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                    {t('inqDetailedDesc')} *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={detailedDescription}
                    onChange={(e) => setDetailedDescription(e.target.value)}
                    className="w-full p-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                  />
                </div>
              </div>
            )}

            {/* Step C: Technical Requirements */}
            {step === 2 && (
              <div className="space-y-5">
                <p className="text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">{t('inqTechSelectLabel')}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {TECH_OPTIONS.map((opt) => {
                    const checked = techRequirements.includes(opt.id);
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-center gap-2.5 p-3 rounded-lg border text-xs cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#9C7838] dark:border-[#D2B478] bg-[#FAF6EC] dark:bg-[#19150E] text-[#111114] dark:text-[#F4F3EF]'
                            : 'border-[#E2DFD7] dark:border-[#23232B] bg-[#F8F7F4] dark:bg-[#0B0B0F] text-[#4D4F58] dark:text-[#A1A3AD]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTech(opt.id)}
                          className="accent-[#9C7838] dark:accent-[#D2B478]"
                        />
                        <span>{lang === 'hi' ? opt.labelHi : opt.labelEn}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                    {t('inqCustomFeatures')}
                  </label>
                  <textarea
                    rows={3}
                    value={customFeatures}
                    onChange={(e) => setCustomFeatures(e.target.value)}
                    className="w-full p-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                  />
                </div>
              </div>
            )}

            {/* Step D: Additional Info */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                      {t('inqPreferredLang')}
                    </label>
                    <select
                      value={preferredLanguage}
                      onChange={(e) => setPreferredLanguage(e.target.value)}
                      className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                    >
                      <option value="English">English</option>
                      <option value="Hindi">Hindi (हिन्दी)</option>
                      <option value="English + Hindi (Bilingual)">English + Hindi</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                      {t('inqBudget')}
                    </label>
                    <input
                      type="text"
                      value={estimatedBudget}
                      onChange={(e) => setEstimatedBudget(e.target.value)}
                      placeholder={lang === 'hi' ? 'जैसे ₹25,000 - ₹50,000' : 'e.g. Flexible / Discuss after review'}
                      className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                      {t('inqTimeline')}
                    </label>
                    <input
                      type="text"
                      value={expectedTimeline}
                      onChange={(e) => setExpectedTimeline(e.target.value)}
                      placeholder={lang === 'hi' ? 'जैसे 4-6 सप्ताह' : 'e.g. 4-6 weeks'}
                      className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">
                    {t('inqAdditionalReq')}
                  </label>
                  <textarea
                    rows={4}
                    value={additionalRequirements}
                    onChange={(e) => setAdditionalRequirements(e.target.value)}
                    className="w-full p-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#09090D] text-sm"
                  />
                </div>
              </div>
            )}

            {/* Step E: Review & Submit */}
            {step === 4 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#F8F7F4] dark:bg-[#111116] text-xs space-y-1">
                  <div>
                    <p className="text-[#6B6D76] dark:text-[#8E909B]">{t('inqFullName')}</p>
                    <p className="font-medium mt-0.5">{fullName}</p>
                  </div>
                  <div>
                    <p className="text-[#6B6D76] dark:text-[#8E909B]">{t('inqEmail')}</p>
                    <p className="font-medium mt-0.5">{email}</p>
                  </div>
                  <div>
                    <p className="text-[#6B6D76] dark:text-[#8E909B]">{t('inqMobile')} / WhatsApp</p>
                    <p className="font-mono-num font-medium mt-0.5">
                      {mobileNumber} / {whatsappNumber || mobileNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#6B6D76] dark:text-[#8E909B]">{t('inqProjectName')}</p>
                    <p className="font-medium mt-0.5">{projectName} ({websiteType})</p>
                  </div>
                  <div className="sm:col-span-2 pt-2 border-t border-[#E2DFD7] dark:border-[#22222A]">
                    <p className="text-[#6B6D76] dark:text-[#8E909B]">{t('inqMainPurpose')}</p>
                    <p className="mt-0.5">{mainPurpose}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-[#6B6D76] dark:text-[#8E909B]">{t('inqDetailedDesc')}</p>
                    <p className="mt-0.5 whitespace-pre-line">{detailedDescription}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-[#6B6D76] dark:text-[#8E909B]">{t('inquiryStepTechnical')}</p>
                    <p className="mt-0.5">{techRequirements.join(' · ') || '—'}</p>
                    {customFeatures && <p className="mt-1 text-[#555760] dark:text-[#A1A3AD]">{customFeatures}</p>}
                  </div>
                  <div>
                    <p className="text-[#6B6D76] dark:text-[#8E909B]">{t('inqBudget')} / {t('inqTimeline')}</p>
                    <p className="mt-0.5">{estimatedBudget || '—'} · {expectedTimeline || '—'}</p>
                  </div>
                  <div>
                    <p className="text-[#6B6D76] dark:text-[#8E909B]">{t('inqPreferredLang')}</p>
                    <p className="mt-0.5">{preferredLanguage}</p>
                  </div>
                </div>

                <p className="text-xs text-[#555760] dark:text-[#A1A3AD] leading-relaxed">
                  {t('inqReviewDisclaimer')}
                </p>
              </div>
            )}

            {/* Footer Controls */}
            <div className="pt-4 border-t border-[#EAE7E0] dark:border-[#1E1E26] flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => (step === 0 ? closeInquiryModal() : setStep((s) => s - 1))}
                className="h-10 px-4 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] text-xs font-medium"
              >
                {step === 0 ? t('ownerCancel') : t('inqPrev')}
              </button>

              {step < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="h-10 px-6 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
                >
                  {t('inqNext')}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="h-10 px-6 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold disabled:opacity-50"
                >
                  {submitting ? t('loading') : t('inqSubmit')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
