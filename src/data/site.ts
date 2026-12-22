import type { Localized, AboutContent, SeoSettingsContent, SiteSettingsContent } from "./types";

export const ENABLE_PERSIAN_PREVIEW = true;

export const defaultSiteSettings: SiteSettingsContent = {
  email: "inquiries@ahmadsaeed.tv",
  url: "https://ahmadsaeid.ir",
  name: { en: "Ahmad Saeed", ar: "أحمد سعيد", fa: "احمد شفیعی" },
  role: {
    en: "Executive Producer & Format Creator",
    ar: "منتج تنفيذي ومبتكر فورمات",
    fa: "تهیه‌کننده و طراح فرمت",
  },
  years: "2014—2025",
  enablePersian: ENABLE_PERSIAN_PREVIEW,
  trailerNote: {
    en: "The full trailer and broadcast-quality screener are available on request. Screeners can be shared under NDA for commissioning and festival consideration.",
    ar: "الإعلان الكامل والنسخة عالية الجودة متاحان عند الطلب. يمكن مشاركة نسخ المشاهدة بموجب اتفاقية سرية لأغراض التكليف والمهرجانات.",
    fa: "تیزر کامل و نسخه باکیفیت پخش با هماهنگی قبلی ارائه می‌شود. نسخه بازبینی ویژه سفارش‌دهندگان و جشنواره‌ها در چارچوب توافق محرمانگی در دسترس است.",
  },
};

export const site = defaultSiteSettings;

export const defaultSeoSettings: SeoSettingsContent = {
  googleVerification: "",
  bingVerification: "",
  ogTitle: "Ahmad Saeed — Executive Producer & Format Creator",
  ogDescription:
    "The bilingual portfolio of Ahmad Saeed, executive producer and format creator working across reality formats, scripted drama and international documentaries.",
  ogImage: null,
  ogImageAlt: "Ahmad Saeed — Executive Producer & Format Creator",
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageType: "image/png",
  ogImageUpdatedAt: null,
};

export const defaultAboutContent: AboutContent = {
  eyebrow: { en: "Profile", ar: "الملف", fa: "معرفی" },
  title: { en: "About", ar: "نبذة", fa: "درباره" },
  portrait: null,
  bio: [
    {
      en: "Ahmad Saeed is an executive producer and format creator working across reality formats, scripted drama and long-form documentary. His practice begins with structure: how a story is built, who carries it, and what the audience is asked to feel.",
      ar: "أحمد سعيد منتج تنفيذي ومبتكر فورمات تلفزيونية، يعمل بين فورمات الواقع والدراما والأفلام الوثائقية الطويلة. تستند ممارسته إلى البنية: كيف تُبنى الحكاية، ومن يحملها، وما الذي يُطلب من الجمهور أن يشعر به.",
      fa: "احمد شفیعی تهیه‌کننده و طراح فرمت در حوزه برنامه‌های واقع‌نما (ریلیتی‌شو)، سریال و سینمای مستند است. نقطه آغاز او در هر پروژه، معماری ساختار است؛ اینکه روایت روی چه ستونی بنا شود، بار دراماتیک بر دوش کدام شخصیت باشد و مخاطب در پایان با چه تجربه‌ای بماند.",
    },
    {
      en: "Over the past decade he has led more than 200 hours of broadcast programming — from large-scale competition formats and returning lifestyle franchises to intimate documentaries selected by international festivals. His work is held together by a simple conviction: a format is only as strong as the human truth inside it.",
      ar: "على مدى العقد الماضي، قاد أكثر من 200 ساعة من البرامج التلفزيونية، بين فورمات منافسة واسعة الانتشار وسلاسل لايف ستايل متجددة، وأفلام وثائقية حميمة اختارتها مهرجانات دولية. وتوحّد عمله قناعة بسيطة: لا يكون الفورمات قوياً إلا بقدر الحقيقة الإنسانية بداخله.",
      fa: "او در یک دهه گذشته بیش از ۲۰۰ ساعت برنامه تلویزیونی و مستند تولید کرده است؛ از مستندمسابقه‌های میدانی در مقیاس بزرگ و مجموعه‌های پرمخاطب سبک زندگی تا مستندهایی که در جشنواره‌های معتبر بین‌المللی پذیرفته شده‌اند. خط مشترک همه این آثار یک باور ساده است: هیچ فرمتی از حقیقت انسانیِ درونش قوی‌تر نیست.",
    },
  ],
  metrics: [
    {
      value: { en: "10+", ar: "+10", fa: "+۱۰" },
      label: { en: "Years", ar: "سنوات", fa: "سال سابقه" },
    },
    {
      value: { en: "200+", ar: "+200", fa: "+۲۰۰" },
      label: { en: "Broadcast Hours", ar: "ساعة بث", fa: "ساعت پخش" },
    },
    {
      value: { en: "800K+", ar: "+800 ألف", fa: "+۸۰۰ هزار" },
      label: {
        en: "Avg. Digital Views",
        ar: "متوسط المشاهدات الرقمية",
        fa: "میانگین بازدید دیجیتال",
      },
    },
    {
      value: { en: "4", ar: "4", fa: "۴" },
      label: {
        en: "Intl. Festival Selections",
        ar: "مهرجانات دولية",
        fa: "حضور جشنواره بین‌المللی",
      },
    },
  ],
  festivalsTitle: {
    en: "Festivals & Recognition",
    ar: "المهرجانات والتقدير",
    fa: "جشنواره‌ها و افتخارات",
  },
  festivals: [
    {
      name: "Visions du Réel",
      place: { en: "Nyon, Switzerland", ar: "نيون، سويسرا", fa: "نیون، سوئیس" },
      year: "2019",
    },
    {
      name: "Ischia Film Festival",
      place: { en: "Ischia, Italy", ar: "إيشيا، إيطاليا", fa: "ایشیا، ایتالیا" },
      year: "2019",
    },
    {
      name: "LOFF London",
      place: { en: "London, United Kingdom", ar: "لندن، المملكة المتحدة", fa: "لندن، بریتانیا" },
      year: "2022",
    },
    {
      name: "Écrans des Mondes",
      place: { en: "Paris, France", ar: "باريس، فرنسا", fa: "پاریس، فرانسه" },
      year: "2022",
    },
  ],
  philosophy: {
    en: "Structure first. Then let the human life fill it.",
    ar: "البنية أولاً، ثم تأتي الحياة لتملؤها.",
    fa: "نخست ساختار؛ سپس زندگی واقعی آن را جان می‌بخشد.",
  },
  contactTitle: {
    en: "Inquiries & Collaboration",
    ar: "التواصل والتعاون",
    fa: "همکاری و تماس",
  },
  contactBody: {
    en: "For format licensing, co-production, commissions and press. Briefs are welcome in English, Arabic or Persian.",
    ar: "لترخيص الفورمات والإنتاج المشترك والتكليفات والصحافة. نرحّب بالموجزات بالعربية أو الإنجليزية أو الفارسية.",
    fa: "برای دریافت مجوز فرمت، تولید مشترک، سفارش ساخت و گفت‌وگوهای رسانه‌ای می‌توانید مستقیماً ایمیل بزنید.",
  },
  inquiryLabel: { en: "Inquiry types", ar: "أنواع الاستفسارات", fa: "حوزه‌های همکاری" },
  inquiryTypes: [
    { en: "Format licensing", ar: "ترخيص الفورمات", fa: "فروش و اعطای مجوز فرمت" },
    { en: "Co-production", ar: "إنتاج مشترك", fa: "تولید مشترک" },
    { en: "Commissions", ar: "تكليفات", fa: "سفارش طراحی و تولید" },
  ],
  emailLabel: { en: "Email", ar: "البريد الإلكتروني", fa: "ایمیل" },
  response: {
    en: "Response within two business days.",
    ar: "الرد خلال يومَي عمل.",
    fa: "پاسخگویی حداکثر ظرف دو روز کاری.",
  },
};

export const ui = {
  theme: {
    dark: { en: "DARK", ar: "داكن", fa: "تیره" } as Localized,
    light: { en: "LIGHT", ar: "فاتح", fa: "روشن" } as Localized,
    label: { en: "Color theme", ar: "سمة الألوان", fa: "حالت رنگ" } as Localized,
  },
  nav: {
    filmography: { en: "Filmography", ar: "الأعمال", fa: "فیلموگرافی" } as Localized,
    about: { en: "About", ar: "نبذة", fa: "درباره" } as Localized,
  },
  home: {
    indexLabel: { en: "Selected Works", ar: "أعمال مختارة", fa: "آثار برگزیده" } as Localized,
    list: { en: "Vertical", ar: "عمودي", fa: "عمودی" } as Localized,
    slider: { en: "Horizontal", ar: "أفقي", fa: "افقی" } as Localized,
    openProject: { en: "Open Project", ar: "عرض المشروع", fa: "مشاهده پروژه" } as Localized,
    scroll: { en: "Scroll to explore", ar: "مرِّر للاستكشاف", fa: "برای مرور ورق بزنید" } as Localized,
    formats: { en: "Reality Formats & Drama", ar: "فورمات الواقع والدراما", fa: "برنامه‌های واقع‌نما و سریال" } as Localized,
    international: {
      en: "Formats & Intl. Documentaries",
      ar: "فورمات وأفلام وثائقية دولية",
      fa: "فرمت‌ها و مستندهای بین‌المللی",
    } as Localized,
    of: { en: "of", ar: "من", fa: "از" } as Localized,
    view: { en: "View mode", ar: "طريقة العرض", fa: "حالت نمایش" } as Localized,
  },
  detail: {
    back: { en: "Index", ar: "الأعمال", fa: "فهرست آثار" } as Localized,
    watchTrailer: { en: "Watch Trailer", ar: "مشاهدة الإعلان", fa: "تماشای تیزر" } as Localized,
    role: { en: "Role", ar: "الدور", fa: "سمت" } as Localized,
    format: { en: "Format", ar: "الفورمات", fa: "فرمت" } as Localized,
    episodes: { en: "Episodes", ar: "الحلقات", fa: "تعداد قسمت" } as Localized,
    duration: { en: "Duration", ar: "المدة", fa: "مدت زمان" } as Localized,
    genre: { en: "Genre", ar: "النوع", fa: "ژانر" } as Localized,
    year: { en: "Year", ar: "السنة", fa: "سال تولید" } as Localized,
    broadcast: { en: "Broadcast / Status", ar: "البث / الحالة", fa: "پخش / وضعیت" } as Localized,
    logline: { en: "Logline", ar: "الفكرة", fa: "خلاصه" } as Localized,
    mechanics: { en: "Format Mechanics", ar: "آليات الفورمات", fa: "ساختار فرمت" } as Localized,
    approach: { en: "Approach", ar: "المعالجة", fa: "رویکرد کارگردانی و تولید" } as Localized,
    impact: { en: "Key Figures", ar: "الأرقام البارزة", fa: "دستاورد و آمار" } as Localized,
    gallery: { en: "Stills", ar: "لقطات", fa: "تصاویر" } as Localized,
    festivals: { en: "Festivals & Recognition", ar: "المهرجانات والتقدير", fa: "جشنواره‌ها و افتخارات" } as Localized,
    next: { en: "Next Project", ar: "المشروع التالي", fa: "پروژه بعدی" } as Localized,
    scrollDownNext: {
      en: "Next Project",
      ar: "المشروع التالي",
      fa: "پروژه بعدی",
    } as Localized,
    scrollUpPrev: {
      en: "Previous Project",
      ar: "المشروع السابق",
      fa: "پروژه قبلی",
    } as Localized,
    watch: { en: "Watch", ar: "مشاهدة", fa: "پخش" } as Localized,
    trailerTitle: { en: "Trailer", ar: "الإعلان", fa: "تیزر" } as Localized,
    trailerNote: defaultSiteSettings.trailerNote,
    close: { en: "Close", ar: "إغلاق", fa: "بستن" } as Localized,
    scrollProgress: { en: "Reading progress", ar: "نسبة التصفح", fa: "پیشرفت مطالعه" } as Localized,
  },
  filmography: {
    eyebrow: { en: "Complete Works", ar: "الأعمال الكاملة", fa: "کارنامه کامل" } as Localized,
    title: { en: "Filmography", ar: "قائمة الأعمال", fa: "فیلموگرافی" } as Localized,
    intro: {
      en: "A curated record of formats, drama and documentaries produced between 2014 and 2025. Non-political work only.",
      ar: "سجل مختار للفورمات والدراما والأفلام الوثائقية المنتجة بين 2014 و2025، بأعمال غير سياسية.",
      fa: "گزیده‌ای از برنامه‌های واقع‌نما، سریال‌ها و آثار مستند تولیدشده میان سال‌های ۱۳۹۳ تا ۱۴۰۴.",
    } as Localized,
    filters: {
      all: { en: "All", ar: "الكل", fa: "همه" },
      reality: { en: "Reality", ar: "الواقع", fa: "واقع‌نما" },
      drama: { en: "Drama", ar: "الدراما", fa: "سریال" },
      documentary: { en: "Documentary", ar: "الوثائقي", fa: "مستند" },
    },
    columns: {
      year: { en: "Year", ar: "السنة", fa: "سال" },
      title: { en: "Title", ar: "العنوان", fa: "عنوان اثر" },
      role: { en: "Role", ar: "الدور", fa: "سمت" },
      format: { en: "Format", ar: "الفورمات", fa: "قالب" },
      episodes: { en: "Eps", ar: "الحلقات", fa: "قسمت / مدت" },
      notes: { en: "Notes", ar: "ملاحظات", fa: "توضیحات" },
    },
    count: { en: "entries", ar: "عمل", fa: "عنوان" } as Localized,
    empty: {
      en: "No works in this category.",
      ar: "لا توجد أعمال في هذا التصنيف.",
      fa: "اثری در این دسته‌بندی ثبت نشده است.",
    } as Localized,
  },
  about: defaultAboutContent,
  notFound: {
    eyebrow: { en: "404 — Page not found", ar: "404 — الصفحة غير موجودة", fa: "۴۰۴ — صفحه پیدا نشد" } as Localized,
    title: { en: "Out of frame.", ar: "خارج الإطار.", fa: "خارج از کادر." } as Localized,
    body: {
      en: "The page you are looking for does not exist. Return to the index to browse the selected works.",
      ar: "الصفحة التي تبحث عنها غير موجودة. عُد إلى الأعمال لتصفح المشاريع المختارة.",
      fa: "نشانی مورد نظر در دسترس نیست. برای مرور آثار برگزیده به صفحه اصلی برگردید.",
    } as Localized,
    cta: { en: "Back to index", ar: "الأعمال", fa: "بازگشت به خانه" } as Localized,
  },
  footer: {
    rights: { en: "All rights reserved.", ar: "جميع الحقوق محفوظة.", fa: "تمامی حقوق محفوظ است." } as Localized,
    madeFor: {
      en: "Formats, drama and documentaries.",
      ar: "فورمات ودراما وأفلام وثائقية.",
      fa: "برنامه‌های واقع‌نما، سریال و مستند.",
    } as Localized,
  },
  a11y: {
    language: { en: "Language", ar: "اللغة", fa: "انتخاب زبان" } as Localized,
    switchLang: { en: "Switch language", ar: "تغيير اللغة", fa: "تغییر زبان" } as Localized,
    openMenu: { en: "Open navigation", ar: "فتح القائمة", fa: "باز کردن منو" } as Localized,
    closeOverlay: { en: "Close overlay", ar: "إغلاق النافذة", fa: "بستن پنجره" } as Localized,
    prev: { en: "Previous project", ar: "المشروع السابق", fa: "پروژه قبلی" } as Localized,
    next: { en: "Next project", ar: "المشروع التالي", fa: "پروژه بعدی" } as Localized,
    jumpTo: { en: "Jump to image", ar: "الانتقال إلى الصورة", fa: "پرش به تصویر" } as Localized,
    pause: { en: "Pause", ar: "إيقاف", fa: "توقف" } as Localized,
  },
};

export type SiteUI = typeof ui;
