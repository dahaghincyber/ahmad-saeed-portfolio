import type { Localized } from "./types";

export const ENABLE_PERSIAN_PREVIEW = true;

export const site = {
  email: "inquiries@ahmadsaeed.tv",
  url: "https://ahmadsaeid.ir",
  name: { en: "Ahmad Saeed", ar: "أحمد سعيد" } as Localized,
  role: {
    en: "Executive Producer & Format Creator",
    ar: "منتج تنفيذي ومبتكر فورمات",
  } as Localized,
  years: "2014—2025",
};

export const ui = {
  theme: {
    dark: { en: "DARK", ar: "داكن", fa: "تیره" } as Localized,
    light: { en: "LIGHT", ar: "فاتح", fa: "روشن" } as Localized,
    label: { en: "Color theme", ar: "سمة الألوان", fa: "حالت رنگ" } as Localized,
  },
  nav: {
    filmography: { en: "Filmography", ar: "الأعمال" } as Localized,
    about: { en: "About", ar: "نبذة" } as Localized,
    contact: { en: "Contact", ar: "تواصل" } as Localized,
  },
  home: {
    indexLabel: { en: "Selected Works", ar: "أعمال مختارة" } as Localized,
    list: { en: "Vertical", ar: "عمودي" } as Localized,
    slider: { en: "Horizontal", ar: "أفقي" } as Localized,
    openProject: { en: "Open Project", ar: "عرض المشروع" } as Localized,
    scroll: { en: "Scroll to explore", ar: "مرِّر للاستكشاف" } as Localized,
    formats: { en: "Reality Formats & Drama", ar: "فورمات الواقع والدراما" } as Localized,
    international: {
      en: "Formats & Intl. Documentaries",
      ar: "فورمات وأفلام وثائقية دولية",
    } as Localized,
    of: { en: "of", ar: "من" } as Localized,
    view: { en: "View mode", ar: "طريقة العرض" } as Localized,
  },
  detail: {
    back: { en: "Index", ar: "الأعمال" } as Localized,
    watchTrailer: { en: "Watch Trailer", ar: "مشاهدة الإعلان" } as Localized,
    role: { en: "Role", ar: "الدور" } as Localized,
    format: { en: "Format", ar: "الفورمات" } as Localized,
    episodes: { en: "Episodes", ar: "الحلقات" } as Localized,
    duration: { en: "Duration", ar: "المدة" } as Localized,
    genre: { en: "Genre", ar: "النوع" } as Localized,
    year: { en: "Year", ar: "السنة" } as Localized,
    broadcast: { en: "Broadcast / Status", ar: "البث / الحالة" } as Localized,
    logline: { en: "Logline", ar: "الفكرة" } as Localized,
    mechanics: { en: "Format Mechanics", ar: "آليات الفورمات" } as Localized,
    approach: { en: "Approach", ar: "المعالجة" } as Localized,
    impact: { en: "Impact", ar: "الأثر" } as Localized,
    gallery: { en: "Stills", ar: "لقطات" } as Localized,
    festivals: { en: "Festivals & Recognition", ar: "المهرجانات والتقدير" } as Localized,
    next: { en: "Next Project", ar: "المشروع التالي" } as Localized,
    scrollDownNext: {
      en: "Next Project",
      ar: "المشروع التالي",
    } as Localized,
    scrollUpPrev: {
      en: "Previous Project",
      ar: "المشروع السابق",
    } as Localized,
    watch: { en: "Watch", ar: "مشاهدة" } as Localized,
    trailerTitle: { en: "Trailer", ar: "الإعلان" } as Localized,
    trailerNote: {
      en: "The full trailer and broadcast-quality screener are available on request. Screeners can be shared under NDA for commissioning and festival consideration.",
      ar: "الإعلان الكامل والنسخة عالية الجودة متاحان عند الطلب. يمكن مشاركة نسخ المشاهدة بموجب اتفاقية سرية لأغراض التكليف والمهرجانات.",
    } as Localized,
    close: { en: "Close", ar: "إغلاق" } as Localized,
    scrollProgress: { en: "Reading progress", ar: "نسبة التصفح" } as Localized,
  },
  filmography: {
    eyebrow: { en: "Complete Works", ar: "الأعمال الكاملة" } as Localized,
    title: { en: "Filmography", ar: "قائمة الأعمال" } as Localized,
    intro: {
      en: "A curated record of formats, drama and documentaries produced between 2014 and 2025. Non-political work only.",
      ar: "سجل مختار للفورمات والدراما والأفلام الوثائقية المنتجة بين 2014 و2025، بأعمال غير سياسية.",
    } as Localized,
    filters: {
      all: { en: "All", ar: "الكل" } as Localized,
      reality: { en: "Reality", ar: "الواقع" } as Localized,
      drama: { en: "Drama", ar: "الدراما" } as Localized,
      documentary: { en: "Documentary", ar: "الوثائقي" } as Localized,
    },
    columns: {
      year: { en: "Year", ar: "السنة" } as Localized,
      title: { en: "Title", ar: "العنوان" } as Localized,
      role: { en: "Role", ar: "الدور" } as Localized,
      format: { en: "Format", ar: "الفورمات" } as Localized,
      episodes: { en: "Eps", ar: "الحلقات" } as Localized,
      notes: { en: "Notes", ar: "ملاحظات" } as Localized,
    },
    count: { en: "entries", ar: "عمل" } as Localized,
    empty: { en: "No works in this category.", ar: "لا توجد أعمال في هذا التصنيف." } as Localized,
  },
  about: {
    eyebrow: { en: "Profile", ar: "الملف" } as Localized,
    title: { en: "About", ar: "نبذة" } as Localized,
    bio: [
      {
        en: "Ahmad Saeed is an executive producer and format creator working across reality formats, scripted drama and long-form documentary. His practice begins with structure: how a story is built, who carries it, and what the audience is asked to feel.",
        ar: "أحمد سعيد منتج تنفيذي ومبتكر فورمات تلفزيونية، يعمل بين فورمات الواقع والدراما والأفلام الوثائقية الطويلة. تستند ممارسته إلى البنية: كيف تُبنى الحكاية، ومن يحملها، وما الذي يُطلب من الجمهور أن يشعر به.",
      },
      {
        en: "Over the past decade he has led more than 200 hours of broadcast programming — from large-scale competition formats and returning lifestyle franchises to intimate documentaries selected by international festivals. His work is held together by a simple conviction: a format is only as strong as the human truth inside it.",
        ar: "على مدى العقد الماضي، قاد أكثر من 200 ساعة من البرامج التلفزيونية، بين فورمات منافسة واسعة الانتشار وسلاسل لايف ستايل متجددة، وأفلام وثائقية حميمة اختارتها مهرجانات دولية. وتوحّد عمله قناعة بسيطة: لا يكون الفورمات قوياً إلا بقدر الحقيقة الإنسانية بداخله.",
      },
    ],
    metrics: [
      {
        value: { en: "10+", ar: "+10" } as Localized,
        label: { en: "Years", ar: "سنوات" } as Localized,
      },
      {
        value: { en: "200+", ar: "+200" } as Localized,
        label: { en: "Broadcast Hours", ar: "ساعة بث" } as Localized,
      },
      {
        value: { en: "800K+", ar: "+800 ألف" } as Localized,
        label: { en: "Avg. Digital Views", ar: "متوسط المشاهدات الرقمية" } as Localized,
      },
      {
        value: { en: "4", ar: "4" } as Localized,
        label: { en: "Intl. Festival Selections", ar: "مهرجانات دولية" } as Localized,
      },
    ],
    festivalsTitle: { en: "Festivals & Recognition", ar: "المهرجانات والتقدير" } as Localized,
    festivals: [
      {
        name: "Visions du Réel",
        place: { en: "Nyon, Switzerland", ar: "نيون، سويسرا" } as Localized,
        year: "2019",
      },
      {
        name: "Ischia Film Festival",
        place: { en: "Ischia, Italy", ar: "إيشيا، إيطاليا" } as Localized,
        year: "2019",
      },
      {
        name: "LOFF London",
        place: { en: "London, United Kingdom", ar: "لندن، المملكة المتحدة" } as Localized,
        year: "2022",
      },
      {
        name: "Écrans des Mondes",
        place: { en: "Paris, France", ar: "باريس، فرنسا" } as Localized,
        year: "2022",
      },
    ],
    philosophy: {
      en: "Structure first. Then let the human life fill it.",
      ar: "البنية أولاً، ثم تأتي الحياة لتملؤها.",
    } as Localized,
    contactTitle: { en: "Commission a format", ar: "تطوير فورمات" } as Localized,
    contactBody: {
      en: "For commissions, co-productions, format licensing and press.",
      ar: "للتكليفات والإنتاج المشترك وترخيص الفورمات والصحافة.",
    } as Localized,
  },
  contact: {
    eyebrow: { en: "Contact", ar: "تواصل" } as Localized,
    title: { en: "Inquiries", ar: "استفسارات" } as Localized,
    body: {
      en: "For format licensing, co-production, commissions and press. Briefs are welcome in English or Arabic.",
      ar: "لترخيص الفورمات والإنتاج المشترك والتكليفات والصحافة. نرحّب بالموجزات بالعربية أو الإنجليزية.",
    } as Localized,
    inquiryLabel: { en: "Inquiry types", ar: "أنواع الاستفسارات" } as Localized,
    inquiryTypes: [
      { en: "Format licensing", ar: "ترخيص الفورمات" } as Localized,
      { en: "Co-production", ar: "إنتاج مشترك" } as Localized,
      { en: "Commissions", ar: "تكليفات" } as Localized,
    ],
    emailLabel: { en: "Email", ar: "البريد الإلكتروني" } as Localized,
    write: { en: "Write to us", ar: "راسلنا" } as Localized,
    response: {
      en: "Response within two business days.",
      ar: "الرد خلال يومَي عمل.",
    } as Localized,
  },
  notFound: {
    eyebrow: { en: "404 — Page not found", ar: "404 — الصفحة غير موجودة" } as Localized,
    title: { en: "Out of frame.", ar: "خارج الإطار." } as Localized,
    body: {
      en: "The page you are looking for does not exist. Return to the index to browse the selected works.",
      ar: "الصفحة التي تبحث عنها غير موجودة. عُد إلى الأعمال لتصفح المشاريع المختارة.",
    } as Localized,
    cta: { en: "Back to index", ar: "الأعمال" } as Localized,
  },
  footer: {
    rights: { en: "All rights reserved.", ar: "جميع الحقوق محفوظة." } as Localized,
    madeFor: {
      en: "Formats, drama and documentaries.",
      ar: "فورمات ودراما وأفلام وثائقية.",
    } as Localized,
  },
  a11y: {
    language: { en: "Language", ar: "اللغة" } as Localized,
    switchLang: { en: "Switch language to Arabic", ar: "التبديل إلى الإنجليزية" } as Localized,
    openMenu: { en: "Open navigation", ar: "فتح القائمة" } as Localized,
    closeOverlay: { en: "Close overlay", ar: "إغلاق النافذة" } as Localized,
    prev: { en: "Previous project", ar: "المشروع السابق" } as Localized,
    next: { en: "Next project", ar: "المشروع التالي" } as Localized,
    jumpTo: { en: "Jump to image", ar: "الانتقال إلى الصورة" } as Localized,
    pause: { en: "Pause", ar: "إيقاف" } as Localized,
  },
};

export type SiteUI = typeof ui;
