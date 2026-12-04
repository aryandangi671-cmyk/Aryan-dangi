import { db, getSetting, setSetting } from './db.ts';

export const GENERATED_IMAGES = {
  hero: '/src/assets/images/hero_architecture_backdrop_1796292097532.jpg',
  aiSystems: '/src/assets/images/ai_systems_visual_1796292097063.jpg',
  webEngineering: '/src/assets/images/web_engineering_showcase_1796292096756.jpg',
  studio: '/src/assets/images/bhopal_studio_visual_1796292097286.jpg',
  projectInterface: '/src/assets/images/project_interface_showcase_1796292099162.jpg',
  creativeGallery: '/src/assets/images/creative_direction_gallery_1796292098846.jpg',
};

export const DEFAULT_SITE_CONFIG = {
  general: {
    brandName: 'Aryan Dangi',
    websiteNameEn: 'Aryan Dangi — Official Digital Portfolio',
    websiteNameHi: 'आर्यन दांगी — आधिकारिक डिजिटल पोर्टफोलियो',
    professionalTitleEn: 'Founder | AI & Digital Technology',
    professionalTitleHi: 'संस्थापक | एआई एवं डिजिटल टेक्नोलॉजी',
    studioName: 'Bhopal Website Studio',
    studioNameHi: 'भोपाल वेबसाइट स्टूडियो',
    primaryTaglineEn: 'Building Digital Experiences. Engineering the Future.',
    primaryTaglineHi: 'डिजिटल अनुभवों का निर्माण। भविष्य की इंजीनियरिंग।',
    secondaryTaglineEn: 'Turning Ideas Into Digital Reality.',
    secondaryTaglineHi: 'विचारों को डिजिटल वास्तविकता में बदलना।',
    defaultLanguage: 'en',
    footerNoteEn: 'Aryan Dangi — Personal Technology Brand & Associated Studio Bhopal Website Studio.',
    footerNoteHi: 'आर्यन दांगी — व्यक्तिगत तकनीकी ब्रांड एवं संबद्ध स्टूडियो भोपाल वेबसाइट स्टूडियो।',
  },
  appearance: {
    defaultTheme: 'dark',
    accentColor: '#C8A96E',
    logoText: 'Aryan Dangi',
    logoImageUrl: '',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Plus Jakarta Sans',
  },
  homepage: {
    heroHeadingEn: 'Building Digital Experiences. Engineering the Future.',
    heroHeadingHi: 'डिजिटल अनुभवों का निर्माण। भविष्य की इंजीनियरिंग।',
    heroDescriptionEn:
      'Aryan Dangi — Founder in AI & Digital Technology. Crafting engineered web platforms, intelligent digital systems, and bespoke brand experiences through disciplined design and modern architecture.',
    heroDescriptionHi:
      'आर्यन दांगी — एआई और डिजिटल टेक्नोलॉजी के संस्थापक। आधुनिक आर्किटेक्चर और सुव्यवस्थित डिज़ाइन के माध्यम से उन्नत वेब प्लेटफॉर्म, बुद्धिमान डिजिटल सिस्टम और प्रीमियम अनुभवों का निर्माण।',
    primaryCtaEn: 'Start a Project',
    primaryCtaHi: 'प्रोजेक्ट शुरू करें',
    secondaryCtaEn: 'Explore Projects',
    secondaryCtaHi: 'प्रोजेक्ट्स देखें',
    heroBackgroundImage: GENERATED_IMAGES.hero,
    bannerEnabled: false,
    bannerTextEn: 'Accepting structured project consultations via the Start a Project inquiry desk.',
    bannerTextHi: 'प्रोजेक्ट शुरू करें फ़ॉर्म के माध्यम से नई परियोजना चर्चा के लिए उपलब्ध।',
    visibleSections: {
      about: true,
      services: true,
      projects: true,
      studio: true,
      creative: true,
      insights: true,
      contact: true,
    },
  },
  about: {
    fullName: 'Aryan Dangi',
    roleEn: 'Founder | AI & Digital Technology',
    roleHi: 'संस्थापक | एआई एवं डिजिटल टेक्नोलॉजी',
    locationEn: 'Bhopal, India',
    locationHi: 'भोपाल, भारत',
    profileImageUrl: '',
    bioEn:
      'Aryan Dangi is an independent technologist and founder focused on AI systems, modern web architecture, and high-craft digital experiences. This profile section is fully editable from the Owner Dashboard so real biography details and an authentic portrait can be published directly without editing source code.',
    bioHi:
      'आर्यन दांगी एआई सिस्टम, आधुनिक वेब आर्किटेक्चर और उच्च-स्तरीय डिजिटल अनुभवों पर केंद्रित एक स्वतंत्र टेक्नोलॉजिस्ट और संस्थापक हैं। यह परिचय अनुभाग ओनर डैशबोर्ड से पूरी तरह संपादन योग्य है ताकि वास्तविक विवरण और मूल फ़ोटो सीधे अपडेट किए जा सकें।',
    visionEn:
      'To unite clean engineering, practical artificial intelligence, and timeless visual restraint so organizations and individuals can turn ideas into dependable digital reality.',
    visionHi:
      'स्वच्छ इंजीनियरिंग, व्यावहारिक आर्टिफिशियल इंटेलिजेंस और परिष्कृत डिज़ाइन को एक साथ लाना ताकि विचारों को विश्वसनीय डिजिटल वास्तविकता में बदला जा सके।',
    journey: [
      {
        id: 'j1',
        periodEn: 'Phase 01 — Foundation (Editable)',
        periodHi: 'चरण 01 — आधारशिला (संपादन योग्य)',
        titleEn: 'Software Craft & Web Architecture',
        titleHi: 'सॉफ़्टवेयर शिल्प और वेब आर्किटेक्चर',
        descriptionEn:
          'Focused study and hands-on construction of responsive interfaces, full-stack web systems, and performance-conscious frontend engineering.',
        descriptionHi:
          'रिस्पॉन्सिव इंटरफ़ेस, फुल-स्टैक वेब सिस्टम और उच्च प्रदर्शन वाले फ्रंटएंड इंजीनियरिंग का गहन अभ्यास और निर्माण।',
      },
      {
        id: 'j2',
        periodEn: 'Phase 02 — Exploration (Editable)',
        periodHi: 'चरण 02 — अन्वेषण (संपादन योग्य)',
        titleEn: 'AI & Applied Digital Technology',
        titleHi: 'एआई और व्यावहारिक डिजिटल टेक्नोलॉजी',
        descriptionEn:
          'Exploring practical workflows that integrate artificial intelligence, automation, and structured data into dependable web applications.',
        descriptionHi:
          'आर्टिफिशियल इंटेलिजेंस, ऑटोमेशन और संरचित डेटा को विश्वसनीय वेब एप्लिकेशन में एकीकृत करने वाले व्यावहारिक समाधानों का विकास।',
      },
      {
        id: 'j3',
        periodEn: 'Phase 03 — Present (Editable)',
        periodHi: 'चरण 03 — वर्तमान (संपादन योग्य)',
        titleEn: 'Aryan Dangi Brand & Bhopal Website Studio',
        titleHi: 'आर्यन दांगी ब्रांड एवं भोपाल वेबसाइट स्टूडियो',
        descriptionEn:
          'Establishing a dedicated personal technology brand alongside Bhopal Website Studio to architect bespoke web platforms and digital solutions.',
        descriptionHi:
          'कस्टम वेब प्लेटफॉर्म और डिजिटल समाधान बनाने के लिए भोपाल वेबसाइट स्टूडियो के साथ एक समर्पित व्यक्तिगत तकनीकी ब्रांड की स्थापना।',
      },
    ],
    skills: [
      {
        id: 's1',
        categoryEn: 'AI & Automation',
        categoryHi: 'एआई और ऑटोमेशन',
        itemsEn: ['Applied AI Workflows', 'Intelligent Interfaces', 'API Orchestration', 'Prompt & System Design'],
        itemsHi: ['व्यावहारिक एआई वर्कफ़्लो', 'इंटेलिजेंट इंटरफ़ेस', 'एपीआई ऑर्केस्ट्रेशन', 'सिस्टम डिज़ाइन'],
      },
      {
        id: 's2',
        categoryEn: 'Frontend Engineering',
        categoryHi: 'फ्रंटएंड इंजीनियरिंग',
        itemsEn: ['React & TypeScript', 'Responsive Web Architecture', 'Design Systems', 'Accessibility & Performance'],
        itemsHi: ['रिएक्ट एवं टाइपस्क्रिप्ट', 'रिस्पॉन्सिव वेब आर्किटेक्चर', 'डिज़ाइन सिस्टम', 'एक्सेसिबिलिटी और परफॉर्मेंस'],
      },
      {
        id: 's3',
        categoryEn: 'Backend & Data',
        categoryHi: 'बैकएंड और डेटाबेस',
        itemsEn: ['Node.js & Express APIs', 'Relational Database Design', 'Authentication & Session Security', 'SEO & Technical Optimization'],
        itemsHi: ['नोड.जेएस एवं एक्सप्रेस एपीआई', 'रिलेशनल डेटाबेस डिज़ाइन', 'ऑथेंटिकेशन एवं सेशन सुरक्षा', 'एसईओ और तकनीकी अनुकूलन'],
      },
      {
        id: 's4',
        categoryEn: 'Visual & Studio Craft',
        categoryHi: 'विज़ुअल और स्टूडियो डिज़ाइन',
        itemsEn: ['Editorial UI Direction', 'Dark & Light Theme Systems', 'Brand Identity Systems', 'Interactive Prototyping'],
        itemsHi: ['एडिटोरियल यूआई निर्देशन', 'डार्क और लाइट थीम सिस्टम', 'ब्रांड पहचान प्रणाली', 'इंटरैक्टिव प्रोटोटाइपिंग'],
      },
    ],
  },
  studio: {
    headlineEn: 'Bhopal Website Studio',
    headlineHi: 'भोपाल वेबसाइट स्टूडियो',
    subtitleEn: 'Associated Digital Studio by Aryan Dangi',
    subtitleHi: 'आर्यन दांगी द्वारा संबद्ध डिजिटल स्टूडियो',
    descriptionEn:
      'Bhopal Website Studio operates as the associated digital production practice of Aryan Dangi—focused on crafting custom business websites, web applications, administrative systems, and bilingual digital experiences tailored to real project requirements.',
    descriptionHi:
      'भोपाल वेबसाइट स्टूडियो आर्यन दांगी के संबद्ध डिजिटल स्टूडियो के रूप में कार्य करता है—जो वास्तविक व्यावसायिक आवश्यकताओं के अनुरूप कस्टम वेबसाइट, वेब एप्लिकेशन, एडमिन सिस्टम और द्विभाषी डिजिटल अनुभव तैयार करता है।',
    heroImageUrl: GENERATED_IMAGES.webEngineering,
    pillars: [
      {
        titleEn: 'Custom Web Platforms',
        titleHi: 'कस्टम वेब प्लेटफॉर्म',
        bodyEn: 'Structured websites designed around clear business goals, clean typography, and reliable performance across mobile and desktop screens.',
        bodyHi: 'स्पष्ट व्यावसायिक लक्ष्यों, परिष्कृत टाइपोग्राफी और मोबाइल व डेस्कटॉप पर विश्वसनीय प्रदर्शन के लिए डिज़ाइन की गई वेबसाइटें।',
      },
      {
        titleEn: 'Full-Stack Applications',
        titleHi: 'फुल-स्टैक एप्लिकेशन',
        bodyEn: 'End-to-end engineering combining intuitive interfaces, protected API routes, database architecture, and private owner controls.',
        bodyHi: 'सहज इंटरफ़ेस, सुरक्षित एपीआई, डेटाबेस आर्किटेक्चर और निजी ओनर कंट्रोल को जोड़ने वाली संपूर्ण इंजीनियरिंग।',
      },
      {
        titleEn: 'Structured Consultation First',
        titleHi: 'व्यवस्थित परामर्श प्रक्रिया',
        bodyEn: 'Every engagement begins with a detailed requirements review before any scope, timeline, or quotation is finalized.',
        bodyHi: 'किसी भी बजट, समय-सीमा या कोटेशन को अंतिम रूप देने से पहले प्रत्येक प्रोजेक्ट की आवश्यकताओं की विस्तृत समीक्षा की जाती है।',
      },
    ],
  },
  contact: {
    whatsappNumber: '7389020530',
    mobileNumber: '7389020530',
    email: '',
    publicWhatsappEnabled: false,
    publicCallEnabled: false,
    publicEmailEnabled: false,
    locationEn: 'Bhopal, Madhya Pradesh, India',
    locationHi: 'भोपाल, मध्य प्रदेश, भारत',
    socialLinks: [] as Array<{ label: string; url: string }>,
  },
  seo: {
    siteTitle: 'Aryan Dangi — Official Digital Portfolio | AI & Digital Technology',
    metaDescription:
      'Official digital portfolio of Aryan Dangi, Founder in AI & Digital Technology, and associated studio Bhopal Website Studio. Building Digital Experiences. Engineering the Future.',
    ogImage: GENERATED_IMAGES.hero,
    canonicalBaseUrl: '',
    googleSiteVerification: process.env.GOOGLE_SITE_VERIFICATION || '',
    sitemapEnabled: true,
    robotsAllowIndexing: true,
    pageMeta: {
      home: { title: 'Aryan Dangi — Official Digital Portfolio', description: 'Building Digital Experiences. Engineering the Future. Official portfolio of Aryan Dangi and Bhopal Website Studio.' },
      about: { title: 'About Aryan Dangi — Founder | AI & Digital Technology', description: 'Learn about Aryan Dangi, personal technology philosophy, and digital engineering focus.' },
      journey: { title: 'My Journey — Aryan Dangi', description: 'Explore the evolving technology and digital engineering journey of Aryan Dangi.' },
      skills: { title: 'Technology & Skills — Aryan Dangi', description: 'Core technical disciplines across AI systems, React, TypeScript, backend security, and UI architecture.' },
      projects: { title: 'Projects — Aryan Dangi Digital Portfolio', description: 'Explore curated software architecture concepts, web platforms, and editable project showcases.' },
      services: { title: 'Services & Solutions — Aryan Dangi', description: 'Custom websites, full-stack web applications, AI workflows, and private management systems.' },
      studio: { title: 'Bhopal Website Studio — Associated Digital Studio', description: 'Bhopal Website Studio is the associated digital studio founded by Aryan Dangi.' },
      creative: { title: 'Creative Work — Aryan Dangi', description: 'Visual direction, digital graphics, posters, banners, and interface compositions.' },
      caseStudies: { title: 'Case Studies — Aryan Dangi', description: 'In-depth architecture breakdowns examining design systems, technical trade-offs, and engineering workflows.' },
      insights: { title: 'Insights & Blog — Aryan Dangi', description: 'Articles and technical notes on web architecture, AI interfaces, and digital craftsmanship.' },
      contact: { title: 'Contact — Aryan Dangi', description: 'Start a project inquiry or connect through configured contact channels.' },
      privacy: { title: 'Privacy Policy — Aryan Dangi Official Portfolio', description: 'How personal registration and project inquiry data is protected and managed.' },
      terms: { title: 'Terms & Conditions — Aryan Dangi Official Portfolio', description: 'Terms governing use of the Aryan Dangi Official Digital Portfolio and project inquiry process.' },
    },
  },
  navigation: {
    primaryLinks: [
      { id: 'home', path: '/', labelEn: 'Home', labelHi: 'होम', visible: true },
      { id: 'about', path: '/about', labelEn: 'About', labelHi: 'परिचय', visible: true },
      { id: 'projects', path: '/projects', labelEn: 'Projects', labelHi: 'प्रोजेक्ट्स', visible: true },
      { id: 'services', path: '/services', labelEn: 'Services', labelHi: 'सेवाएँ', visible: true },
      { id: 'studio', path: '/studio', labelEn: 'Studio', labelHi: 'स्टूडियो', visible: true },
      { id: 'contact', path: '/contact', labelEn: 'Contact', labelHi: 'संपर्क', visible: true },
    ],
  },
};

export function seedInitialData(): void {
  const existingConfig = getSetting<Record<string, unknown> | null>('site_config', null);
  if (!existingConfig) {
    setSetting('site_config', DEFAULT_SITE_CONFIG);
  }

  const now = new Date().toISOString();

  const projectCount = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;
  if (projectCount === 0) {
    const insertProject = db.prepare(`
      INSERT INTO projects (
        slug, title_en, title_hi, category, summary_en, summary_hi,
        description_en, description_hi, challenge_en, challenge_hi,
        solution_en, solution_hi, tech_stack, image_url, gallery_urls,
        live_url, featured, published, is_case_study, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertProject.run(
      'ai-knowledge-workspace-blueprint',
      'AI Knowledge Workspace (Editable Concept)',
      'एआई नॉलेज वर्कस्पेस (संपादन योग्य कॉन्सेप्ट)',
      'AI Systems',
      'Architectural blueprint for a structured document intelligence and workflow web platform. Editable from the Owner Dashboard.',
      'संरचित दस्तावेज़ इंटेलिजेंस और वर्कफ़्लो वेब प्लेटफॉर्म के लिए आर्किटेक्चरल ब्लूप्रिंट। ओनर डैशबोर्ड से संपादन योग्य।',
      'This editable showcase demonstrates a modular web application architecture designed for organizing internal knowledge, structured search, and AI-assisted drafting without visual clutter. Replace this entry with your live project details inside the Owner Dashboard.',
      'यह संपादन योग्य शोकेस एक मॉड्यूलर वेब एप्लिकेशन आर्किटेक्चर को दर्शाता है जो संरचित खोज और एआई-सहायता प्राप्त कार्यप्रवाह के लिए बनाया गया है। आप इसे ओनर डैशबोर्ड से अपने वास्तविक प्रोजेक्ट के साथ बदल सकते हैं।',
      'Teams often struggle with scattered documents, inconsistent permissions, and noisy interfaces that obscure critical information.',
      'टीमों को अक्सर बिखरे हुए दस्तावेज़ों, असंगत अनुमतियों और जटिल इंटरफ़ेस के कारण महत्वपूर्ण जानकारी खोजने में कठिनाई होती है।',
      'Designed a calm, permission-aware interface backed by clean REST endpoints, strict input validation, and clear typographic hierarchy.',
      'स्वच्छ एपीआई, सख्त इनपुट सत्यापन और स्पष्ट टाइपोग्राफी के साथ एक शांत एवं सुरक्षित इंटरफ़ेस तैयार किया गया।',
      JSON.stringify(['React', 'TypeScript', 'Node.js', 'SQLite', 'Tailwind CSS']),
      GENERATED_IMAGES.aiSystems,
      JSON.stringify([GENERATED_IMAGES.aiSystems, GENERATED_IMAGES.projectInterface]),
      '',
      1,
      1,
      1,
      1,
      now,
      now
    );

    insertProject.run(
      'bilingual-studio-commerce-platform',
      'Bilingual Business Platform (Editable Concept)',
      'द्विभाषी बिज़नेस प्लेटफॉर्म (संपादन योग्य कॉन्सेप्ट)',
      'Web Engineering',
      'Responsive English + Hindi business website blueprint with structured inquiry routing and owner content controls.',
      'संरचित इन्क्वायरी रूटिंग और ओनर कंटेंट कंट्रोल के साथ रिस्पॉन्सिव हिंदी + अंग्रेज़ी वेबसाइट ब्लूप्रिंट।',
      'An editable showcase illustrating how regional and national businesses can operate a polished bilingual web presence with independent dark and light themes, SEO-ready pages, and private inquiry management.',
      'एक संपादन योग्य शोकेस जो दर्शाता है कि व्यवसाय कैसे डार्क और लाइट थीम, एसईओ-अनुकूल पेजों और निजी इन्क्वायरी प्रबंधन के साथ द्विभाषी वेबसाइट संचालित कर सकते हैं।',
      'Many business websites rely on static templates that cannot adapt to Hindi and English audiences or securely capture detailed project requirements.',
      'कई व्यावसायिक वेबसाइटें स्थिर टेम्पलेट पर निर्भर रहती हैं जो हिंदी और अंग्रेज़ी दर्शकों के अनुकूल नहीं होतीं और न ही सुरक्षित रूप से विवरण सहेजती हैं।',
      'Built a unified content model supporting full bilingual switching, structured multi-step intake forms, and private owner administration.',
      'पूर्ण द्विभाषी स्विचिंग, मल्टी-स्टेप फ़ॉर्म और निजी ओनर एडमिनिस्ट्रेशन का समर्थन करने वाला एकीकृत कंटेंट मॉडल बनाया गया।',
      JSON.stringify(['TypeScript', 'React', 'Express', 'SEO Schema', 'Bilingual Architecture']),
      GENERATED_IMAGES.webEngineering,
      JSON.stringify([GENERATED_IMAGES.webEngineering, GENERATED_IMAGES.hero]),
      '',
      1,
      1,
      1,
      2,
      now,
      now
    );

    insertProject.run(
      'executive-control-interface-concept',
      'Private Operations Portal (Editable Concept)',
      'प्राइवेट ऑपरेशंस पोर्टल (संपादन योग्य कॉन्सेप्ट)',
      'Digital Systems',
      'Secure administrative console architecture featuring session locking, audit logging, and real-time content updates.',
      'सेशन लॉक, ऑडिट लॉगिंग और रीयल-टाइम कंटेंट अपडेट के साथ सुरक्षित एडमिन कंसोल आर्किटेक्चर।',
      'A reference architecture for owners who need complete control over website content, customer inquiries, and security policies from a protected private workspace.',
      'उन ओनर्स के लिए एक संदर्भ आर्किटेक्चर जिन्हें सुरक्षित निजी वर्कस्पेस से वेबसाइट सामग्री, ग्राहक पूछताछ और सुरक्षा सेटिंग्स पर पूर्ण नियंत्रण चाहिए।',
      'Hardcoded websites require developer intervention for routine text, service, or project updates, slowing down business communication.',
      'हार्डकोडेड वेबसाइटों में सामान्य टेक्स्ट या प्रोजेक्ट बदलाव के लिए भी डेवलपर की आवश्यकता होती है, जिससे कार्य धीमा हो जाता है।',
      'Engineered a database-backed CMS with server-verified sessions, password re-authentication, and modular editors for every public section.',
      'सर्वर-सत्यापित सेशन, पासवर्ड री-ऑथेंटिकेशन और प्रत्येक सेक्शन के लिए मॉड्यूलर एडिटर के साथ डेटाबेस-आधारित सीएमएस तैयार किया गया।',
      JSON.stringify(['Express API', 'RBAC Security', 'TOTP 2FA', 'SQLite', 'React']),
      GENERATED_IMAGES.projectInterface,
      JSON.stringify([GENERATED_IMAGES.projectInterface, GENERATED_IMAGES.creativeGallery]),
      '',
      1,
      1,
      0,
      3,
      now,
      now
    );
  }

  const serviceCount = (db.prepare('SELECT COUNT(*) as c FROM services').get() as { c: number }).c;
  if (serviceCount === 0) {
    const insertService = db.prepare(`
      INSERT INTO services (
        title_en, title_hi, summary_en, summary_hi, details_en, details_hi,
        deliverables_en, deliverables_hi, image_url, icon, published, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertService.run(
      'Custom Website Development',
      'कस्टम वेबसाइट डेवलपमेंट',
      'Tailored personal brands, corporate platforms, and studio websites engineered for clarity, speed, and mobile responsiveness.',
      'व्यक्तिगत ब्रांड, कॉर्पोरेट प्लेटफॉर्म और स्टूडियो वेबसाइटें जो स्पष्टता, गति और मोबाइल रिस्पॉन्सिवनेस के लिए बनाई जाती हैं।',
      'Designed from the ground up with clean semantic HTML, custom dual themes, bilingual readiness, and technical SEO foundations. Scope and quotations are finalized only after reviewing your submitted project requirements.',
      'स्वच्छ सिमेंटिक एचटीएमएल, डार्क व लाइट थीम, द्विभाषी समर्थन और तकनीकी एसईओ के साथ निर्मित। प्रोजेक्ट की आवश्यकताओं की समीक्षा के बाद ही समय-सीमा और कोटेशन तय किया जाता है।',
      JSON.stringify(['Responsive Desktop & Mobile Design', 'Technical SEO & Sitemap Structure', 'Editable Content Architecture', 'Performance Optimization']),
      JSON.stringify(['रिस्पॉन्सिव डेस्कटॉप और मोबाइल डिज़ाइन', 'तकनीकी एसईओ और साइटमैप संरचना', 'संपादन योग्य कंटेंट आर्किटेक्चर', 'परफॉर्मेंस ऑप्टिमाइज़ेशन']),
      GENERATED_IMAGES.webEngineering,
      'Globe',
      1,
      1,
      now,
      now
    );

    insertService.run(
      'AI & Intelligent Digital Solutions',
      'एआई एवं इंटेलिजेंट डिजिटल समाधान',
      'Practical artificial intelligence integrations, automated inquiry workflows, and intelligent web tools tailored to real operations.',
      'व्यावहारिक आर्टिफिशियल इंटेलिजेंस एकीकरण, स्वचालित वर्कफ़्लो और वास्तविक संचालन के लिए स्मार्ट वेब टूल्स।',
      'Focused on dependable utility rather than gimmicks—integrating structured automation, smart data workflows, and clean human-in-the-loop interfaces.',
      'दिखावे के बजाय विश्वसनीय उपयोगिता पर केंद्रित—संरचित ऑटोमेशन, स्मार्ट डेटा वर्कफ़्लो और सहज इंटरफ़ेस का एकीकरण।',
      JSON.stringify(['Workflow Automation Architecture', 'API & Data Integration', 'Custom Interactive Interfaces', 'Privacy-First Data Handling']),
      JSON.stringify(['वर्कफ़्लो ऑटोमेशन आर्किटेक्चर', 'एपीआई एवं डेटा एकीकरण', 'कस्टम इंटरैक्टिव इंटरफ़ेस', 'प्राइवेसी-फर्स्ट डेटा प्रबंधन']),
      GENERATED_IMAGES.aiSystems,
      'Cpu',
      1,
      2,
      now,
      now
    );

    insertService.run(
      'Full-Stack Web Applications & Dashboards',
      'फुल-स्टैक वेब एप्लिकेशन एवं डैशबोर्ड',
      'Database-backed applications with user authentication, private owner dashboards, customer management, and protected APIs.',
      'यूज़र ऑथेंटिकेशन, प्राइवेट ओनर डैशबोर्ड, ग्राहक प्रबंधन और सुरक्षित एपीआई के साथ डेटाबेस-आधारित एप्लिकेशन।',
      'Built for businesses that need real operational control—combining secure server-side authorization, relational databases, and clean administrative interfaces.',
      'उन व्यवसायों के लिए निर्मित जिन्हें वास्तविक परिचालन नियंत्रण चाहिए—सुरक्षित सर्वर-साइड ऑथराइज़ेशन, डेटाबेस और स्वच्छ एडमिन इंटरफ़ेस के साथ।',
      JSON.stringify(['Protected Backend APIs', 'Role-Based Owner Dashboards', 'Database Modeling & Backups', 'Inquiry & Customer Workflows']),
      JSON.stringify(['सुरक्षित बैकएंड एपीआई', 'रोल-आधारित ओनर डैशबोर्ड', 'डेटाबेस मॉडलिंग एवं बैकअप', 'इन्क्वायरी और ग्राहक वर्कफ़्लो']),
      GENERATED_IMAGES.projectInterface,
      'Layers',
      1,
      3,
      now,
      now
    );

    insertService.run(
      'Digital Brand & Visual Direction',
      'डिजिटल ब्रांड एवं विज़ुअल डायरेक्शन',
      'Cohesive visual systems, editorial layouts, thumbnails, banners, and creative assets crafted for consistent brand authority.',
      'ब्रांड की सुसंगत पहचान के लिए एकीकृत विज़ुअल सिस्टम, एडिटोरियल लेआउट, बैनर और क्रिएटिव ग्राफिक्स।',
      'Delivered through Bhopal Website Studio in alignment with Aryan Dangi’s design discipline—focusing on refined typography, contrast, and calm visual hierarchy.',
      'भोपाल वेबसाइट स्टूडियो के माध्यम से परिष्कृत टाइपोग्राफी, सटीक कंट्रास्ट और संतुलित विज़ुअल पदानुक्रम पर केंद्रित डिज़ाइन।',
      JSON.stringify(['Typography & Color Systems', 'Dark & Light Mode Specifications', 'Digital Banners & Showcase Graphics', 'UI Component Libraries']),
      JSON.stringify(['टाइपोग्राफी और रंग प्रणाली', 'डार्क और लाइट मोड डिज़ाइन', 'डिजिटल बैनर एवं शोकेस ग्राफिक्स', 'यूआई कॉम्पोनेंट लाइब्रेरी']),
      GENERATED_IMAGES.creativeGallery,
      'Compass',
      1,
      4,
      now,
      now
    );
  }

  const creativeCount = (db.prepare('SELECT COUNT(*) as c FROM creative_works').get() as { c: number }).c;
  if (creativeCount === 0) {
    const insertCreative = db.prepare(`
      INSERT INTO creative_works (
        title_en, title_hi, category, description_en, description_hi, image_url, published, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertCreative.run(
      'Obsidian & Champagne Architectural Study',
      'ऑब्सीडियन एवं शैंपेन आर्किटेक्चरल स्टडी',
      'Banner',
      'Signature hero backdrop composition balancing matte obsidian planes with brushed champagne gold light lines. Editable in Creative Manager.',
      'मैट ऑब्सीडियन और शैंपेन गोल्ड लाइट लाइनों को संतुलित करती हुई प्रमुख हीरो बैकड्रॉप संरचना। क्रिएटिव मैनेजर में संपादन योग्य।',
      GENERATED_IMAGES.hero,
      1,
      1,
      now
    );

    insertCreative.run(
      'Neural Geometry — Visual Composition',
      'न्यूरल ज्योमेट्री — विज़ुअल कम्पोज़िशन',
      'Graphic',
      'Sculptural visual asset representing precision AI architecture and interconnected digital systems.',
      'सटीक एआई आर्किटेक्चर और डिजिटल सिस्टम का प्रतिनिधित्व करती हुई विज़ुअल रचना।',
      GENERATED_IMAGES.aiSystems,
      1,
      2,
      now
    );

    insertCreative.run(
      'Monolith & Silver Prism Series',
      'मोनोलिथ एवं सिल्वर प्रिज्म सीरीज़',
      'Poster',
      'Minimalist gallery study exploring stone texture, brushed silver geometry, and warm directional lighting.',
      'मिनिमलिस्ट गैलरी स्टडी जो स्टोन टेक्सचर, सिल्वर ज्योमेट्री और संतुलित प्रकाश का अन्वेषण करती है।',
      GENERATED_IMAGES.creativeGallery,
      1,
      3,
      now
    );

    insertCreative.run(
      'Interface Hardware Flat-Lay',
      'इंटरफ़ेस हार्डवेयर फ्लैट-ले',
      'Thumbnail',
      'Editorial product framing designed for project showcase headers and studio presentations.',
      'प्रोजेक्ट शोकेस और स्टूडियो प्रस्तुतियों के लिए डिज़ाइन किया गया एडिटोरियल फ्रेम।',
      GENERATED_IMAGES.projectInterface,
      1,
      4,
      now
    );
  }

  const blogCount = (db.prepare('SELECT COUNT(*) as c FROM blog_posts').get() as { c: number }).c;
  if (blogCount === 0) {
    const insertPost = db.prepare(`
      INSERT INTO blog_posts (
        slug, title_en, title_hi, excerpt_en, excerpt_hi, content_en, content_hi,
        category, image_url, seo_title, seo_description, published, published_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertPost.run(
      'engineering-calm-digital-experiences',
      'Engineering Calm Digital Experiences for Modern Businesses',
      'आधुनिक व्यवसायों के लिए शांत और प्रभावी डिजिटल अनुभवों की इंजीनियरिंग',
      'Why visual restraint, clean typography, and reliable backend engineering outperform noisy templates.',
      'क्यों संतुलित डिज़ाइन, स्पष्ट टाइपोग्राफी और विश्वसनीय बैकएंड इंजीनियरिंग शोरगुल वाले टेम्पलेट्स से बेहतर प्रदर्शन करते हैं।',
      'Modern visitors judge a digital platform within seconds. Yet many websites overload screens with competing badges, slow scripts, and inconsistent contrast.\n\nA disciplined approach starts with clear information hierarchy: readable typography, generous breathing room, responsive layouts that work gracefully on every phone and desktop screen, and server-side reliability.\n\nWhen technology fades into effortless usability, ideas turn into lasting digital reality. This article is editable or replaceable directly from the Owner Dashboard Blog Manager.',
      'आधुनिक उपयोगकर्ता कुछ ही सेकंड में किसी डिजिटल प्लेटफॉर्म की गुणवत्ता का मूल्यांकन करते हैं। फिर भी कई वेबसाइटें अनावश्यक तत्वों और धीमी स्क्रिप्ट्स से भरी रहती हैं।\n\nएक अनुशासित दृष्टिकोण स्पष्ट पदानुक्रम से शुरू होता है: पठनीय टाइपोग्राफी, संतुलित स्पेसिंग, हर मोबाइल और डेस्कटॉप पर सहज रिस्पॉन्सिव लेआउट और सुरक्षित बैकएंड।\n\nजब तकनीक सहज उपयोगिता में ढल जाती है, तो विचार वास्तविक डिजिटल प्रभाव में बदलते हैं। यह लेख ओनर डैशबोर्ड के ब्लॉग मैनेजर से सीधे संपादन योग्य है।',
      'Engineering',
      GENERATED_IMAGES.webEngineering,
      'Engineering Calm Digital Experiences — Aryan Dangi',
      'Why visual restraint, clean typography, and reliable backend engineering outperform noisy templates.',
      1,
      now,
      now,
      now
    );

    insertPost.run(
      'why-structured-requirements-matter-before-building',
      'Why Structured Requirements Matter Before Building Any Website',
      'किसी भी वेबसाइट के निर्माण से पहले संरचित आवश्यकताओं का महत्व',
      'How mapping customer goals, technical modules, and realistic timelines prevents rework and builds trust.',
      'ग्राहक के लक्ष्यों, तकनीकी मॉड्यूल और व्यावहारिक समय-सीमा को पहले स्पष्ट करने से बेहतर परिणाम कैसे मिलते हैं।',
      'Before writing code or estimating a quotation, clarity on purpose is essential. A business website, a private owner dashboard, and a customer portal each carry different architectural needs.\n\nCollecting structured information—such as target audience, required backend capabilities, language support, and custom features—allows thoughtful review before commitments are made.\n\nThis note can be edited, unpublished, or expanded with your own insights inside the Owner Dashboard.',
      'कोड लिखने या कोटेशन तैयार करने से पहले उद्देश्य की स्पष्टता आवश्यक है। एक बिज़नेस वेबसाइट, प्राइवेट ओनर डैशबोर्ड और कस्टमर पोर्टल—प्रत्येक की तकनीकी संरचना अलग होती है।\n\nसंरचित जानकारी एकत्र करने से सही समीक्षा और सटीक योजना बनाना संभव होता है।\n\nइस लेख को ओनर डैशबोर्ड से कभी भी संपादित या अपडेट किया जा सकता है।',
      'Strategy',
      GENERATED_IMAGES.aiSystems,
      'Why Structured Requirements Matter — Aryan Dangi',
      'How mapping customer goals, technical modules, and realistic timelines prevents rework.',
      1,
      now,
      now,
      now
    );
  }
}
